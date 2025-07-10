import {
  BigInt,
  Bytes,
  dataSource,
  DataSourceContext,
  DataSourceTemplate,
} from "@graphprotocol/graph-ts";
import {
  CultTokenCreated as CultTokenCreatedEvent,
  // Initialized as InitializedEvent,
  // OwnershipTransferred as OwnershipTransferredEvent,
  // Upgraded as UpgradedEvent,
} from "../generated/CultFactoryImpl/CultFactoryImpl";
import {
  CultToken,
  TokenBalance,
  Account,
  TokenIPFSData,
} from "../generated/schema";
import { Cult } from "../generated/templates";

export function loadOrCreateAccount(address: string): Account {
  let account = Account.load(address);
  if (!account) {
    account = new Account(address);
    account.save();
  }
  return account;
}
const POST_ID_KEY = "postID";
export function handleCultTokenCreated(event: CultTokenCreatedEvent): void {
  let tokenAddress = event.params.tokenAddress;
  let cultToken = new CultToken(tokenAddress.toHexString());

  cultToken.factoryAddress = event.params.factoryAddress;
  cultToken.protocolFeeRecipient = event.params.protocolFeeRecipient;
  cultToken.bondingCurve = event.params.bondingCurve;
  cultToken.tokenURI = event.params.tokenURI;
  cultToken.name = event.params.name;
  cultToken.symbol = event.params.symbol;
  cultToken.tokenAddress = tokenAddress; // Redundant, but good for clarity
  cultToken.poolAddress = event.params.poolAddress;
  cultToken.holderCount = new BigInt(0);
  cultToken.blockNumber = event.block.number;
  cultToken.blockTimestamp = event.block.timestamp;
  cultToken.transactionHash = event.transaction.hash;

  // Handle Token Creator (Account)
  let creatorAddress = event.params.tokenCreator;
  let creatorAccount = loadOrCreateAccount(creatorAddress.toHexString()); // Use the function

  cultToken.tokenCreator = creatorAccount.id;
  cultToken.save();

  Cult.create(tokenAddress);

  let ipfsPrefix = "ipfs://";
  let ipfsIndex = cultToken.tokenURI.indexOf(ipfsPrefix);
  if (ipfsIndex == -1) return;

  let context = new DataSourceContext();
  context.setBytes(POST_ID_KEY, Bytes.fromUTF8(cultToken.id));

  if (ipfsIndex != -1) {
    let hash = cultToken.tokenURI.substr(ipfsIndex + ipfsPrefix.length);
    DataSourceTemplate.createWithContext("IpfsContent", [hash], context);
  }
}

export function handleIPFSData(content: Bytes): void {
  // Remember DataSourceTemplate.createWithContext()? We can access
  // everything we just passed into that method here!
  // Gather the `hash` aka the ID with dataSource.stringParam()
  // Gather the `context` that has our ID encoded as Bytes as dataSource.context(),
  // then decode it.
  let hash = dataSource.stringParam();
  let context = dataSource.context();
  let id = context.getBytes(POST_ID_KEY);

  // We pass in the same ID used in the previous `PostCreated` handler here to
  // link the on-chain PostCreated ID with the off-chain PostContent id.
  let post = new TokenIPFSData(id.toString());

  post.hash = hash;
  post.content = content.toString();
  post.token = id.toString();
  post.save();
}

// export function handleInitialized(event: InitializedEvent): void {
//   let entity = new Initialized(
//     event.transaction.hash.concatI32(event.logIndex.toI32())
//   );
//   entity.version = event.params.version;

//   entity.blockNumber = event.block.number;
//   entity.blockTimestamp = event.block.timestamp;
//   entity.transactionHash = event.transaction.hash;

//   entity.save();
// }

// export function handleOwnershipTransferred(
//   event: OwnershipTransferredEvent
// ): void {
//   let entity = new OwnershipTransferred(
//     event.transaction.hash.concatI32(event.logIndex.toI32())
//   );
//   entity.previousOwner = event.params.previousOwner;
//   entity.newOwner = event.params.newOwner;

//   entity.blockNumber = event.block.number;
//   entity.blockTimestamp = event.block.timestamp;
//   entity.transactionHash = event.transaction.hash;

//   entity.save();
// }

// export function handleUpgraded(event: UpgradedEvent): void {
//   let entity = new Upgraded(
//     event.transaction.hash.concatI32(event.logIndex.toI32())
//   );
//   entity.implementation = event.params.implementation;

//   entity.blockNumber = event.block.number;
//   entity.blockTimestamp = event.block.timestamp;
//   entity.transactionHash = event.transaction.hash;

//   entity.save();
// }
