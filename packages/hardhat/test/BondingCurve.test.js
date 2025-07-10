const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BondingCurve", function () {
    let bondingCurve;
    const PRIMARY_MARKET_SUPPLY = ethers.parseEther("1000000000"); // 1 billion tokens

    beforeEach(async function () {
        const BondingCurve = await ethers.getContractFactory("BondingCurve");
        bondingCurve = await BondingCurve.deploy();
        await bondingCurve.waitForDeployment();
    });

    it("should calculate token amounts for different ETH inputs", async function () {
        // Test 1 ETH input
        const tokensFor1Eth = await bondingCurve.getEthBuyQuote(0, ethers.parseEther("1"));
        console.log("Tokens for 1 ETH:", ethers.formatEther(tokensFor1Eth));

        // Test 5 ETH input
        const tokensFor5Eth = await bondingCurve.getEthBuyQuote(0, ethers.parseEther("5"));
        console.log("Tokens for 5 ETH:", ethers.formatEther(tokensFor5Eth));

        // Log the ratio to help adjust B parameter
        const ratio = tokensFor5Eth / 5n;
        console.log("Ratio of tokens per ETH (5 ETH):", ethers.formatEther(ratio));

        // Log percentage of target
        const percentageOfTarget = (Number(ethers.formatEther(tokensFor5Eth)) / 1000000000) * 100;
        console.log("Percentage of target (500M tokens):", percentageOfTarget.toFixed(2) + "%");
    });

    it("should calculate token amounts for 100 ETH input", async function () {
        // Test 100 ETH input
        const tokensFor100Eth = await bondingCurve.getEthBuyQuote(0, ethers.parseEther("100"));
        console.log("\nTokens for 100 ETH:", ethers.formatEther(tokensFor100Eth));

        // Log percentage of 5B target
        const percentageOf5BTarget = (Number(ethers.formatEther(tokensFor100Eth)) / 5000000000) * 100;
        console.log("Percentage of 5B target:", percentageOf5BTarget.toFixed(2) + "%");

        // Log tokens per ETH ratio
        const ratio = tokensFor100Eth / ethers.parseEther("100");
        console.log("Ratio of tokens per ETH (100 ETH):", ethers.formatEther(ratio));
    });
}); 