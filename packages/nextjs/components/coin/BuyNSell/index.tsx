"use client";

import React, { useCallback, useState } from "react";
import TradeButton from "./PlaceTradeButton";
import TradeInfoCard from "./TradeInfoCard";
import { usePrivy } from "@privy-io/react-auth";
import { formatUnits, parseEther, parseUnits } from "viem";
import { useBalance, useContractRead } from "wagmi";
import ConnectWalletButton from "~~/components/common/ConnectWalletButton";
import { CultContractABI } from "~~/constants/abis";
import { QuoterContract, WMON_ADDRESS } from "~~/contracts/deployedContracts";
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
  poolAddress?: `0x${string}`;
  referralAddress?: string;
}) {
  const { metadata, isLoading, error, refetch, tokenAddress } = useTokenStore();

  const { authenticated, user } = usePrivy();
  const [amount, setAmount] = useState("");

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
    query: {
      enabled: true,
    },
  }) as { data: bigint | undefined };

  const { data: buyQuote } = useContractRead({
    address: QuoterContract.address,
    abi: QuoterContract.abi,
    functionName: "quoteExactInputSingle",
    args: [
      {
        tokenIn: WMON_ADDRESS,
        tokenOut: tokenAddress,
        fee: 10000,
        amountIn: parseEther(amount),
        sqrtPriceLimitX96: 0n,
      },
    ],
    query: {
      enabled: isGraduated && tradeType === "buy" && amount !== "",
    },
  });

  const { data: sellQuote } = useContractRead({
    address: QuoterContract.address,
    abi: QuoterContract.abi,
    functionName: "quoteExactInputSingle",
    args: [
      {
        tokenIn: tokenAddress,
        tokenOut: WMON_ADDRESS,
        fee: 10000,
        amountIn: parseEther(amount),
        sqrtPriceLimitX96: 0n,
      },
    ],
    query: {
      enabled: isGraduated && tradeType === "sell" && amount !== "",
    },
  });

  // Fetch ETH balance for buy
  const ethBalanceQuery = useBalance({
    address: user?.wallet?.address,
    query: {
      enabled: !!user?.wallet?.address,
    },
    unit: "wei",
  });

  const tokenBalanceQuery = useBalance({
    address: user?.wallet?.address,
    token: tokenAddress as string,
    query: {
      enabled: !!user?.wallet?.address && !!tokenAddress,
    },
    unit: "wei",
  });

  const ethBalance = ethBalanceQuery.data;
  const tokenBalance = tokenBalanceQuery.data;

  const decimals = 18;

  // Refresh balances when switching between buy/sell
  React.useEffect(() => {
    if (user?.wallet?.address) {
      if (ethBalanceQuery.refetch) {
        ethBalanceQuery.refetch();
      }
      if (tokenBalanceQuery.refetch) {
        tokenBalanceQuery.refetch();
      }
    }
  }, [tradeType, user?.wallet?.address, ethBalanceQuery.refetch, tokenBalanceQuery.refetch]);

  const handlePercentageClick = (percentage: string) => {
    if (!user?.wallet?.address) return;

    const balance = tradeType === "buy" ? ethBalance?.value : tokenBalance?.value;
    const tokenDecimals = decimals || 18;

    if (balance) {
      const maxAmount = formatUnits(balance, tokenDecimals);
      const calculatedAmount = (Number(maxAmount) * Number(percentage)) / 100;
      setAmount(Number(calculatedAmount).toFixed(2).toString());
    }
  };

  const handleAmountChange = (value: string) => {
    // Remove any non-numeric characters except decimal point
    const sanitizedValue = value.replace(/[^\d.]/g, "");

    // Ensure only one decimal point
    const decimalCount = (sanitizedValue.match(/\./g) || []).length;
    if (decimalCount > 1) return;

    // Limit to 2 decimal places
    const parts = sanitizedValue.split(".");
    if (parts[1] && parts[1].length > 2) return;

    setAmount(sanitizedValue);
  };

  const getTokenPriceInETH = (): number | null => {
    if (!amount) return null;
    const tokenAmount = Number(amount);
    if (isGraduated) {
      if (tradeType === "buy" && typeof buyQuote === "bigint") {
        const tokensReceived = Number(formatUnits(buyQuote, 18));
        return tokenAmount / tokensReceived;
      } else if (tradeType === "sell" && typeof sellQuote === "bigint") {
        const ethReceived = Number(formatUnits(sellQuote, 18));
        return ethReceived / tokenAmount;
      }
    }
    return null;
  };

  const handleMaxClick = (maxAmount: string) => {
    // For sell operations, reduce the amount by 0.02% to account for volatility
    if (tradeType === "sell") {
      const reducedAmount = Number(maxAmount) * 0.9998; // 99.98% of max amount
      setAmount(reducedAmount.toFixed(2));
    } else {
      setAmount(Number(maxAmount).toFixed(2));
    }
  };

  // Combined refetch function for balances and metadata
  const handleRefetchAfterTrade = useCallback(() => {
    // Clear the amount input for better UX
    setAmount("");
    
    // Refetch token metadata if available
    if (refetch && typeof refetch === 'function') {
      refetch();
    }
    
    // Refetch user balances immediately
    if (ethBalanceQuery.refetch) {
      ethBalanceQuery.refetch();
    }
    if (tokenBalanceQuery.refetch) {
      tokenBalanceQuery.refetch();
    }
    
    // Also refetch after a short delay to ensure blockchain state is updated
    setTimeout(() => {
      if (ethBalanceQuery.refetch) {
        ethBalanceQuery.refetch();
      }
      if (tokenBalanceQuery.refetch) {
        tokenBalanceQuery.refetch();
      }
    }, 2000);
  }, [refetch, ethBalanceQuery.refetch, tokenBalanceQuery.refetch]);

  return (
    <div className="space-y-[1.2rem] sm:space-y-[2rem]">
      <div className="space-y-[0.8rem] sm:space-y-[1.2rem]">
        <TradeInfoCard
          tokenQuote={
            isGraduated
              ? tradeType === "buy"
                ? (buyQuote as bigint | undefined)
                : (sellQuote as bigint | undefined)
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
        <div className="flex gap-[0.8rem] text-[0.8rem] sm:text-[1.2rem] font-bold text-white">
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

      {user?.wallet?.address ? (
        <TradeButton
          tradeType={tradeType}
          amount={amount}
          userAddress={user?.wallet?.address as `0x${string}`}
          poolAddress={poolAddress as `0x${string}`}
          tokenAddress={tokenAddress}
          refetchData={handleRefetchAfterTrade}
          spenderAddress="0x07e12EF9b6Af788C84850E85E5CBaaB94b3D3231" // Main trading contract address
          referralAddress={user?.wallet?.address as `0x${string}`}
          isGraduated={isGraduated || false}
        />
      ) : (
        <ConnectWalletButton className="bg-accent-500 w-full text-[0.8rem] text-primary-800 hover:bg-accent-600">
          Connect wallet to buy
        </ConnectWalletButton>
      )}
    </div>
  );
}

export default Trade;
