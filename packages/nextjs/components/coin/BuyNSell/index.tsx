"use client";

import React, { useState } from "react";
import TradeButton from "./PlaceTradeButton";
import TradeInfoCard from "./TradeInfoCard";
import { usePrivy } from "@privy-io/react-auth";
import IUniswapV3PoolABI from "@uniswap/v3-core/artifacts/contracts/interfaces/IUniswapV3Pool.sol/IUniswapV3Pool.json";
import { FeeAmount } from "@uniswap/v3-sdk";
import { formatUnits, parseEther, parseUnits } from "viem";
import { useBalance, useContractRead } from "wagmi";
import ConnectWalletButton from "~~/components/common/ConnectWalletButton";
import { CultContractABI } from "~~/constants/abis";
import { QuoterContract, WMON_ADDRESS } from "~~/contracts/deployedContracts";
import { formatWeiValues } from "~~/lib/utils";
import { useTokenStore } from "~~/stores/tokenStore";
import { TradeOptions } from "~~/types/types";

const STEPPER_PERCENTAGES = ["25", "50", "75", "100"];

function Trade({
  tradeType,
  isGraduated,
  poolAddress,
  referralAddress,
}: {
  tradeType: TradeOptions;
  isGraduated?: boolean;
  poolAddress?: string;
  referralAddress?: string;
}) {
  const { tokenAddress, metadata, isLoading, error, refetch } = useTokenStore();
  const { authenticated, user } = usePrivy();
  const [amount, setAmount] = useState("");

  //const { address: userAddress } = useAccount();

  const { data: ethBuyQuote } = useContractRead({
    address: tokenAddress,
    abi: CultContractABI,
    functionName: "getEthBuyQuote",
    args: [parseEther(amount)],
    query: {
      enabled: !isGraduated && tradeType === "buy" && amount !== "",
    },
  }) as { data: bigint | undefined };

  const { data: tokenSellQuote } = useContractRead({
    address: tokenAddress,
    abi: CultContractABI,
    functionName: "getTokenSellQuote",
    args: [parseEther(amount)],
    // query: {
    //   enabled: !isGraduated && tradeType === "sell" && amount !== "",
    // },
  }) as { data: bigint | undefined };

  // const { data: uniswapBuyQuote } = useContractRead({
  //   address: QuoterContract.address,
  //   abi: QuoterContract.abi,
  //   functionName: "quoteExactInputSingle",
  //   args: [
  //     WMON_ADDRESS,
  //     tokenAddress,
  //     FeeAmount.HIGH,
  //     parseEther(amount),
  //     0n
  //   ],
  //   // query: {
  //   //   enabled: isGraduated && tradeType === "buy" && amount !== "",
  //   // },
  // }) as { data: bigint | undefined };

  // const { data: uniswapSellQuote } = useContractRead({
  //   address: QuoterContract.address,
  //   abi: QuoterContract.abi,
  //   functionName: "quoteExactInputSingle",
  //   args: [
  //     tokenAddress,
  //     WMON_ADDRESS,
  //     FeeAmount.HIGH,
  //     parseEther(amount),
  //     0n
  //   ],
  //   query: {
  //     enabled: isGraduated && tradeType === "sell" && amount !== "",
  //   },
  // }) as { data: bigint | undefined };

  // Fetch ETH balance for buy
  const { data: ethBalance } = useBalance({
    address: user?.wallet?.address,
    query: {
      enabled: tradeType === "buy" && !!user?.wallet?.address,
    },
    unit: "wei",
  });

  const { data: tokenBalance } = useBalance({
    address: user?.wallet?.address,
    token: tokenAddress as string,
    query: {
      enabled: tradeType === "sell" && !!user?.wallet?.address && !!tokenAddress,
    },
    unit: "wei",
  });

  const decimals = 18;
  console.log("isGraduated", isGraduated);
  console.log("poolAddress", poolAddress);

  const handlePercentageClick = (percentage: string) => {
    if (!user?.wallet?.address) return;

    const balance = tradeType === "buy" ? ethBalance?.value : tokenBalance?.value;
    const tokenDecimals = decimals || 18;

    if (balance) {
      const maxAmount = formatUnits(balance, tokenDecimals);
      const calculatedAmount = (Number(maxAmount) * Number(percentage)) / 100;
      setAmount(calculatedAmount.toString());
    }
  };

  const handleAmountChange = (value: string) => {
    // Remove any non-numeric characters except decimal point
    const sanitizedValue = value.replace(/[^\d.]/g, "");

    // Ensure only one decimal point
    const decimalCount = (sanitizedValue.match(/\./g) || []).length;
    if (decimalCount > 1) return;

    // Prevent more than 18 decimal places
    const parts = sanitizedValue.split(".");
    if (parts[1] && parts[1].length > 18) return;

    setAmount(sanitizedValue);
  };

  const handleMaxClick = (maxAmount: string) => {
    setAmount(maxAmount);
  };

  return (
    <div className="space-y-[1.2rem] md:space-y-[2rem]">
      <div className="space-y-[0.8rem] md:space-y-[1.2rem]">
        <TradeInfoCard
          tokenQuote={
            isGraduated
              ? BigInt(0) //(tradeType === "buy" ? uniswapBuyQuote : uniswapSellQuote)
              : tradeType === "buy"
                ? ethBuyQuote
                : tokenSellQuote
          }
          amount={amount}
          ethBalance={ethBalance?.value}
          tokenBalance={tokenBalance?.value}
          mode={tradeType}
          decimals={tokenBalance?.decimals}
          metadata={metadata}
          onAmountChange={handleAmountChange}
          onMaxClick={handleMaxClick}
        />
        <div className="flex gap-[0.4rem] md:gap-[0.8rem] text-[0.8rem] md:text-[1.2rem] font-bold text-white">
          {STEPPER_PERCENTAGES.map((step, idx) => (
            <button
              key={idx}
              onClick={() => handlePercentageClick(step)}
              className="bg-white/5 py-[0.4rem] px-[0.8rem] rounded-full transition-colors cursor-pointer"
            >
              {step}%
            </button>
          ))}
        </div>
      </div>

      {authenticated ? (
        <TradeButton
          tradeType={tradeType}
          amount={amount}
          userAddress={user?.wallet?.address as `0x${string}`}
          tokenAddress={tokenAddress}
          refetchData={refetch}
          spenderAddress={"0xYourSwapRouterOrMainContractAddressHere"}
          referralAddress={user?.wallet?.address as `0x${string}`} //TODO: change to referralAddress
          isGraduated={isGraduated || false}
        />
      ) : (
        <ConnectWalletButton className="bg-accent-500 w-full text-primary-800 hover:bg-accent-600">
          Connect wallet to trade
        </ConnectWalletButton>
      )}
    </div>
  );
}

export default Trade;
