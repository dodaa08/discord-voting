"use client";

import { useMemo } from "react";
import { formatUnits, parseEther } from "viem";
import { useContractRead } from "wagmi";
import { CultContractABI } from "~~/constants/abis";
import { QuoterContract, WMON_ADDRESS } from "~~/contracts/deployedContracts";

// Standard ERC20 ABI for totalSupply (used as circulating supply)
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
  // Get token circulating supply from contract (using totalSupply as proxy)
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

    // Calculate circulating supply from contract
    const circulatingSupply = totalSupplyRaw ? Number(formatUnits(totalSupplyRaw as bigint, 18)) : 0;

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

      // Calculate market cap with correct WMON to USDT conversion
      // Given: 1 USDT = 0.33 WMON, therefore 1 WMON = 1/0.33 = 3.030303 USDT
      const pricePerTokenInMON = monInput / tokensReceived;
      const WMON_PRICE_USDT = 1 / 0.33; // 1 WMON = 3.030303 USDT
      const pricePerTokenUSDT = pricePerTokenInMON * WMON_PRICE_USDT;
      
      // Use actual circulating supply from contract for market cap calculation
      if (circulatingSupply <= 0) {
        return 0; // Cannot calculate market cap without valid circulating supply
      }
      
      const calculatedMarketCapUSDT = pricePerTokenUSDT * circulatingSupply;

      // Optional: Log for debugging (remove in production)
      // console.log(`Market Cap Calculation:
      //   - Price per token: ${pricePerTokenUSDT.toFixed(8)} USDT
      //   - Circulating Supply: ${circulatingSupply.toLocaleString()}
      //   - Market Cap: $${calculatedMarketCapUSDT.toLocaleString()}`);
      
      

      return calculatedMarketCapUSDT;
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