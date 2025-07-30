"use client";

import { useMemo } from "react";
import { formatUnits, parseEther } from "viem";
import { useContractRead } from "wagmi";
import { CultContractABI } from "~~/constants/abis";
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

export const useMarketCap = (tokenAddress: string, isGraduated: boolean) => {
  // Get token total supply from contract
  const { data: totalSupplyRaw } = useContractRead({
    address: tokenAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: "totalSupply",
    query: {
      enabled: !!tokenAddress,
    },
  });


  const { data: ethBuyQuote } = useContractRead({
    address: tokenAddress as `0x${string}`,
    abi: CultContractABI,
    functionName: "getEthBuyQuote",
    args: [parseEther(STANDARD_QUOTE_AMOUNT)],
    query: {
      enabled: !isGraduated && !!tokenAddress,
    },
  }) as { data: bigint | undefined };

  // For graduated tokens (Uniswap pools) - same as your buyQuote
  const { data: buyQuote, isLoading: quoteLoading, error: quoteError } = useContractRead({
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
      enabled: isGraduated && !!tokenAddress,
      refetchInterval: 30000, // fetch evey 30secs
      retry: 3,
    },
  });

  const marketCap = useMemo(() => {


    // Return 0 if no token address or still loading
    if (!tokenAddress) {
      return 0;
    }

    if (quoteLoading) {
      return 0;
    }

    if (quoteError) {
      return 0;
    }

    // Calculate total supply
    const actualTotalSupply = totalSupplyRaw ? Number(formatUnits(totalSupplyRaw as bigint, 18)) : 10_000_000_000;

    // Get the appropriate quote based on token type (EXACT same logic as your BuyNSell)
    const relevantQuote = isGraduated ? buyQuote : ethBuyQuote;

    if (!relevantQuote) {
      return 0;
    }

    // Handle different quote formats - could be bigint or array
    let quoteBigInt: bigint;
    if (typeof relevantQuote === "bigint") {
      quoteBigInt = relevantQuote;
    } else if (Array.isArray(relevantQuote) && relevantQuote.length > 0) {
      // If it's an array, take the first element (amount out)
      quoteBigInt = BigInt(relevantQuote[0]);
    } else if (typeof relevantQuote === "object" && relevantQuote !== null) {
      // If it's an object, try to extract the value
      const quoteObj = relevantQuote as any;
      if (quoteObj.amountOut) {
        quoteBigInt = BigInt(quoteObj.amountOut);
      } else if (quoteObj[0]) {
        quoteBigInt = BigInt(quoteObj[0]);
      } else {
        return 0;
      }
    } else {
      return 0;
    }

    try {
      // EXACT same calculation as your BuyNSell component
      const monInput = Number(STANDARD_QUOTE_AMOUNT); // 1 MON
      const tokensReceived = Number(formatUnits(quoteBigInt, 18));

      if (tokensReceived <= 0) {
        return 0;
      }

      // Calculate market cap: (1 MON / tokens received) * supply * $1 per MON
      const pricePerTokenInMON = monInput / tokensReceived;
      const MON_PRICE_USD = 1; // WMON ≈ $1 as confirmed by GeckoTerminal
      const pricePerTokenUSD = pricePerTokenInMON * MON_PRICE_USD;
      // Use fixed 10 billion supply as specified by user
      const FIXED_TOTAL_SUPPLY = 10_000_000_000; // 10 billion tokens
      const calculatedMarketCapUSD = pricePerTokenUSD * FIXED_TOTAL_SUPPLY;

      // Calculate what the supply would need to be to match GeckoTerminal
      const GECKO_MARKET_CAP = 10610; // $10.61K from your screenshot
      const impliedSupplyForGecko = GECKO_MARKET_CAP / pricePerTokenUSD;
      
      

      return calculatedMarketCapUSD;
    } catch (error) {
      return 0;
    }
  }, [tokenAddress, isGraduated, buyQuote, ethBuyQuote, totalSupplyRaw, quoteLoading, quoteError]);

  return {
    marketCap,
    isLoading: quoteLoading,
    isGraduated,
  };
};