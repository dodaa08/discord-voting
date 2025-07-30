"use client";

import { useEffect, useState } from "react";
import { formatUnits, parseEther } from "viem";
import { useContractRead } from "wagmi";
import { QuoterContract, WMON_ADDRESS } from "~~/contracts/deployedContracts";

// Standard ERC20 ABI for totalSupply
const ERC20_ABI = [
  {
    constant: true,
    inputs: [],
    name: "totalSupply",
    outputs: [{ name: "", type: "uint256" }],
    type: "function"
  }
] as const;

const STANDARD_QUOTE_AMOUNT = "1"; // 1 MON for price discovery

export const useMarketCap = (tokenAddress: string, isLive: boolean) => {
  const [marketCap, setMarketCap] = useState<number>(0);
  
  // Get token total supply from contract
  const { data: totalSupplyRaw } = useContractRead({
    address: tokenAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: "totalSupply",
    query: {
      enabled: isLive && !!tokenAddress,
    },
  });
  
  // Calculate actual total supply
  const actualTotalSupply = totalSupplyRaw ? Number(formatUnits(totalSupplyRaw as bigint, 18)) : 10_000_000_000;

  // Get token price quote: 1 MON → X tokens (EXACT same as your buy/sell)
  const { data: buyQuote, isLoading: quoteLoading, error: quoteError } = useContractRead({
    address: QuoterContract.address,
    abi: QuoterContract.abi,
    functionName: "quoteExactInputSingle",
    args: [
      {
        tokenIn: WMON_ADDRESS,
        tokenOut: tokenAddress,
        fee: 10000,
        amountIn: parseEther(STANDARD_QUOTE_AMOUNT), // 1 MON
        sqrtPriceLimitX96: 0n,
      },
    ],
    query: {
      enabled: isLive && !!tokenAddress,
      refetchInterval: 30000, // Refresh every 30 seconds
      retry: 3,
    },
  });
  
  useEffect(() => {
    if (!isLive) {
      setMarketCap(0);
      return;
    }

    if (quoteLoading) {
      return;
    }

    if (quoteError) {
      console.error('❌ Quote error:', quoteError.message);
      setMarketCap(0);
      return;
    }

    if (buyQuote && typeof buyQuote === "bigint") {
      try {
        // Same calculation as your buy/sell component
        const monInput = 1; // 1 MON
        const tokensReceived = Number(formatUnits(buyQuote, 18));
        
        if (tokensReceived > 0) {
          // Price per token in MON
          const pricePerTokenInMON = monInput / tokensReceived;
          
          // On Monad testnet, treat MON as $1 (like USDT)
          const pricePerTokenUSD = pricePerTokenInMON * 1; // 1 MON = $1
          
          // Market Cap = Price per token × Total Supply
          const calculatedMarketCapUSD = pricePerTokenUSD * actualTotalSupply;
          
          console.log('💰 Market Cap Calculation:', {
            quote: `1 MON → ${tokensReceived.toLocaleString()} tokens`,
            pricePerToken: `$${pricePerTokenUSD.toFixed(8)}`,
            totalSupply: actualTotalSupply.toLocaleString(),
            marketCap: `$${calculatedMarketCapUSD.toLocaleString()}`
          });
          
          setMarketCap(calculatedMarketCapUSD);
        } else {
          setMarketCap(0);
        }
      } catch (error) {
        console.error('❌ Market cap calculation error:', error);
        setMarketCap(0);
      }
    }
  }, [buyQuote, isLive, tokenAddress, quoteLoading, quoteError, actualTotalSupply]);

  return {
    marketCap,
    isLoading: quoteLoading,
    isLive,
  };
};