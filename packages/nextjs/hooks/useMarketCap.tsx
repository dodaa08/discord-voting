"use client";

import { useEffect, useState } from "react";
import { formatUnits, parseEther } from "viem";
import { useReadContract } from "wagmi";
import { QuoterContract, WMON_ADDRESS } from "~~/contracts/deployedContracts";

const TOTAL_SUPPLY = 10_000_000_000; // 10 billion tokens
const STANDARD_QUOTE_AMOUNT = "1"; // 1 MON for price discovery

export const useMarketCap = (tokenAddress: string, isLive: boolean) => {
  const [marketCap, setMarketCap] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);

  // Get quote for 1 MON worth of tokens to calculate price
  const { data: buyQuote, isLoading: quoteLoading } = useReadContract({
    address: QuoterContract.address,
    abi: QuoterContract.abi,
    functionName: "quoteExactInputSingle",
    args: [
      {
        tokenIn: WMON_ADDRESS,
        tokenOut: tokenAddress as `0x${string}`,
        fee: 10000,
        amountIn: parseEther(STANDARD_QUOTE_AMOUNT),
        sqrtPriceLimitX96: 0n,
      },
    ],
    query: {
      enabled: isLive && !!tokenAddress,
      refetchInterval: 30000, // Refetch every 30 seconds
    },
  });

  useEffect(() => {
    if (!isLive) {
      setMarketCap(0);
      setIsLoading(false);
      return;
    }

    setIsLoading(quoteLoading);

    if (buyQuote && typeof buyQuote === "bigint") {
      try {
        // Calculate price per token
        const monInput = Number(STANDARD_QUOTE_AMOUNT); // 1 MON
        const tokensReceived = Number(formatUnits(buyQuote, 18));
        
        if (tokensReceived > 0) {
          const pricePerToken = monInput / tokensReceived;
          const calculatedMarketCap = pricePerToken * TOTAL_SUPPLY;
          setMarketCap(calculatedMarketCap);
        } else {
          setMarketCap(0);
        }
      } catch (error) {
        setMarketCap(0);
      }
    }
  }, [buyQuote, isLive, quoteLoading]);

  return {
    marketCap,
    isLoading,
    isLive,
  };
};