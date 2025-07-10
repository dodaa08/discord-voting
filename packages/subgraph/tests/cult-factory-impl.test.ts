import {
  assert,
  describe,
  test,
  clearStore,
  beforeAll,
  afterAll
} from "matchstick-as/assembly/index"
import { Address, BigInt } from "@graphprotocol/graph-ts"
import { CultTokenCreated } from "../generated/schema"
import { CultTokenCreated as CultTokenCreatedEvent } from "../generated/CultFactoryImpl/CultFactoryImpl"
import { handleCultTokenCreated } from "../src/cult-factory-impl"
import { createCultTokenCreatedEvent } from "./cult-factory-impl-utils"

// Tests structure (matchstick-as >=0.5.0)
// https://thegraph.com/docs/en/developer/matchstick/#tests-structure-0-5-0

describe("Describe entity assertions", () => {
  beforeAll(() => {
    let factoryAddress = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let tokenCreator = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let protocolFeeRecipient = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let bondingCurve = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let tokenURI = "Example string value"
    let name = "Example string value"
    let symbol = "Example string value"
    let tokenAddress = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let poolAddress = Address.fromString(
      "0x0000000000000000000000000000000000000001"
    )
    let newCultTokenCreatedEvent = createCultTokenCreatedEvent(
      factoryAddress,
      tokenCreator,
      protocolFeeRecipient,
      bondingCurve,
      tokenURI,
      name,
      symbol,
      tokenAddress,
      poolAddress
    )
    handleCultTokenCreated(newCultTokenCreatedEvent)
  })

  afterAll(() => {
    clearStore()
  })

  // For more test scenarios, see:
  // https://thegraph.com/docs/en/developer/matchstick/#write-a-unit-test

  test("CultTokenCreated created and stored", () => {
    assert.entityCount("CultTokenCreated", 1)

    // 0xa16081f360e3847006db660bae1c6d1b2e17ec2a is the default address used in newMockEvent() function
    assert.fieldEquals(
      "CultTokenCreated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "factoryAddress",
      "0x0000000000000000000000000000000000000001"
    )
    assert.fieldEquals(
      "CultTokenCreated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "tokenCreator",
      "0x0000000000000000000000000000000000000001"
    )
    assert.fieldEquals(
      "CultTokenCreated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "protocolFeeRecipient",
      "0x0000000000000000000000000000000000000001"
    )
    assert.fieldEquals(
      "CultTokenCreated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "bondingCurve",
      "0x0000000000000000000000000000000000000001"
    )
    assert.fieldEquals(
      "CultTokenCreated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "tokenURI",
      "Example string value"
    )
    assert.fieldEquals(
      "CultTokenCreated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "name",
      "Example string value"
    )
    assert.fieldEquals(
      "CultTokenCreated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "symbol",
      "Example string value"
    )
    assert.fieldEquals(
      "CultTokenCreated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "tokenAddress",
      "0x0000000000000000000000000000000000000001"
    )
    assert.fieldEquals(
      "CultTokenCreated",
      "0xa16081f360e3847006db660bae1c6d1b2e17ec2a-1",
      "poolAddress",
      "0x0000000000000000000000000000000000000001"
    )

    // More assert options:
    // https://thegraph.com/docs/en/developer/matchstick/#asserts
  })
})
