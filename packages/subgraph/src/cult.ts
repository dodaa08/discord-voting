import {
  CultToken,
  TokenTrade,
  TokenBalance,
  Account,
} from "../generated/schema";
import {
  CultTokenBuy as CultTokenBuyEvent,
  CultTokenSell as CultTokenSellEvent,
  CultTokenTransfer as CultTokenTransferEvent,
} from "../generated/templates/Cult/Cult";
import { BigDecimal, BigInt } from "@graphprotocol/graph-ts";
import { loadOrCreateAccount } from "./cult-factory-impl";

export function handleCultTokenBuy(event: CultTokenBuyEvent): void {
  let token = CultToken.load(event.address.toHexString());

  if (token) {
    let trade = new TokenTrade(
      event.transaction.hash.concatI32(event.logIndex.toI32())
    );
    trade.token = token.id;
    trade.tradeType = "BUY";

    let traderAccount = loadOrCreateAccount(event.params.buyer.toHexString());
    trade.trader = traderAccount.id;

    let recipientAccount = loadOrCreateAccount(
      event.params.recipient.toHexString()
    );
    trade.recipient = recipientAccount.id;

    let orderReferrerAccount = loadOrCreateAccount(
      event.params.orderReferrer.toHexString()
    );
    trade.orderReferrer = orderReferrerAccount.id;

    trade.totalEth = event.params.totalEth;
    trade.ethFee = event.params.ethFee;
    trade.ethAmount = event.params.ethSold;
    trade.tokenAmount = event.params.tokensBought;
    trade.traderTokenBalance = event.params.buyerTokenBalance;
    trade.totalSupply = event.params.totalSupply;

    // Use the reusable function
    // trade.marketType = event.params.marketType;
    trade.marketType = BigInt.fromI32(event.params.marketType);

    trade.timestamp = event.block.timestamp;
    trade.transactionHash = event.transaction.hash;

    trade.save();

    updateTokenBalance(token, traderAccount.id, event.params.buyerTokenBalance);
  }
}
const zeroAddress = "0x0000000000000000000000000000000000000000";
export function handleCultTokenSell(event: CultTokenSellEvent): void {
  let token = CultToken.load(event.address.toHexString());

  if (token) {
    let trade = new TokenTrade(
      event.transaction.hash.concatI32(event.logIndex.toI32())
    );
    trade.token = token.id;
    trade.tradeType = "SELL";

    let traderAccount = loadOrCreateAccount(event.params.seller.toHexString());
    trade.trader = traderAccount.id;

    let recipientAccount = loadOrCreateAccount(
      event.params.recipient.toHexString()
    );
    trade.recipient = recipientAccount.id;

    let orderReferrerAccount = loadOrCreateAccount(
      event.params.orderReferrer.toHexString()
    );
    trade.orderReferrer = orderReferrerAccount.id;

    trade.totalEth = event.params.totalEth;
    trade.ethFee = event.params.ethFee;
    trade.ethAmount = event.params.ethBought;
    trade.tokenAmount = event.params.tokensSold;
    trade.traderTokenBalance = event.params.sellerTokenBalance;
    trade.totalSupply = event.params.totalSupply;
    trade.marketType = BigInt.fromI32(event.params.marketType);
    trade.timestamp = event.block.timestamp;
    trade.transactionHash = event.transaction.hash;
    trade.save();

    updateTokenBalance(
      token,
      traderAccount.id,
      event.params.sellerTokenBalance
    );
  }
}

export function handleTokenTransfer(event: CultTokenTransferEvent): void {
  let token = CultToken.load(event.address.toHexString());
  if (!token) {
    return;
  }

  let from = event.params.from.toHexString();
  let to = event.params.to.toHexString();

  let fromAccount = loadOrCreateAccount(from);
  let toAccount = loadOrCreateAccount(to);

  if (!fromAccount || !toAccount) {
    return;
  }

  if (fromAccount.id != zeroAddress) {
    updateTokenBalance(token, fromAccount.id, event.params.fromTokenBalance);
  }

  updateTokenBalance(token, toAccount.id, event.params.toTokenBalance);
}

function updateTokenBalance(
  token: CultToken,
  accountId: string,
  newValue: BigInt
): void {
  // Load the existing balance (if any)
  let tokenBalance = TokenBalance.load(token.id + "-" + accountId);

  // Track the old balance so we know if it was zero or > 0
  let oldValue = BigInt.zero();
  if (!tokenBalance) {
    // If no entity yet, create one
    tokenBalance = new TokenBalance(token.id + "-" + accountId);
    tokenBalance.token = token.id;
    tokenBalance.account = accountId;
  } else {
    oldValue = tokenBalance.value;
  }

  // Update the balance
  tokenBalance.value = newValue;
  tokenBalance.save();

  // If your token entity was already loaded as the "token" argument,
  // you don't need to re-load it. But if you want to be safe, you
  // can do: let updatedToken = CultToken.load(token.id)!
  let updatedToken = token;

  // Make sure holderCount is never undefined
  if (!updatedToken.holderCount) {
    updatedToken.holderCount = BigInt.zero();
  }

  // oldValue = 0, newValue > 0 => new holder
  if (oldValue.equals(BigInt.zero()) && newValue.gt(BigInt.zero())) {
    updatedToken.holderCount = updatedToken.holderCount.plus(BigInt.fromI32(1));
  }
  // oldValue > 0, newValue = 0 => holder lost all tokens
  else if (oldValue.gt(BigInt.zero()) && newValue.equals(BigInt.zero())) {
    updatedToken.holderCount = updatedToken.holderCount.minus(
      BigInt.fromI32(1)
    );
  }

  updatedToken.save();
}
