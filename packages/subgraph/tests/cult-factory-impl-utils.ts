import { newMockEvent } from "matchstick-as";
import { ethereum, Address, BigInt } from "@graphprotocol/graph-ts";
import { CultTokenCreated } from "../generated/CultFactoryImpl/CultFactoryImpl";

export function createCultTokenCreatedEvent(
  factoryAddress: Address,
  tokenCreator: Address,
  protocolFeeRecipient: Address,
  bondingCurve: Address,
  tokenURI: string,
  name: string,
  symbol: string,
  tokenAddress: Address,
  poolAddress: Address
): CultTokenCreated {
  let cultTokenCreatedEvent = changetype<CultTokenCreated>(newMockEvent());

  cultTokenCreatedEvent.parameters = new Array();

  cultTokenCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "factoryAddress",
      ethereum.Value.fromAddress(factoryAddress)
    )
  );
  cultTokenCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "tokenCreator",
      ethereum.Value.fromAddress(tokenCreator)
    )
  );
  cultTokenCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "protocolFeeRecipient",
      ethereum.Value.fromAddress(protocolFeeRecipient)
    )
  );
  cultTokenCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "bondingCurve",
      ethereum.Value.fromAddress(bondingCurve)
    )
  );
  cultTokenCreatedEvent.parameters.push(
    new ethereum.EventParam("tokenURI", ethereum.Value.fromString(tokenURI))
  );
  cultTokenCreatedEvent.parameters.push(
    new ethereum.EventParam("name", ethereum.Value.fromString(name))
  );
  cultTokenCreatedEvent.parameters.push(
    new ethereum.EventParam("symbol", ethereum.Value.fromString(symbol))
  );
  cultTokenCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "tokenAddress",
      ethereum.Value.fromAddress(tokenAddress)
    )
  );
  cultTokenCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "poolAddress",
      ethereum.Value.fromAddress(poolAddress)
    )
  );

  return cultTokenCreatedEvent;
}
