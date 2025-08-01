"use client";

import React, { useCallback, useState } from "react";
import TradeButton from "./PlaceTradeButton";
import TradeInfoCard from "./TradeInfoCard";
import TradeSuccessState from "./TradeSuccessState";
import { usePrivy } from "@privy-io/react-auth";
import { formatUnits, parseEther, parseUnits } from "viem";
import { useBalance, useContractRead } from "wagmi";
import { track } from "@vercel/analytics";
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
  onTradeStart,
  onTradeEnd,
  onTradeSuccess,
}: {
  tradeType: TradeOptions;
  isGraduated?: boolean;
  poolAddress?: `0x${string}`;
  referralAddress?: string;
  onTradeStart?: () => void;
  onTradeEnd?: () => void;
  onTradeSuccess?: () => void;
}) {
  const { metadata, isLoading, error, refetch, tokenAddress } = useTokenStore();

  const { authenticated, user } = usePrivy();
  const [amount, setAmount] = useState("");
  
  // Success state management
  const [showSuccessState, setShowSuccessState] = useState(false);
  const [successData, setSuccessData] = useState<{
    tradeType: "buy" | "sell";
    amount: string;
    tokensReceived?: string;
    transactionHash?: string;
  } | null>(null);
  
  // Quote freshness tracking
  const [lastQuoteTime, setLastQuoteTime] = useState<number>(0);
  const [quoteWarning, setQuoteWarning] = useState<string | null>(null);
  
  // Quote freshness validation
  const isQuoteStale = () => {
    return Date.now() - lastQuoteTime > 30000; // 30 seconds
  };
  
  const updateQuoteTime = () => {
    setLastQuoteTime(Date.now());
    setQuoteWarning(null);
  };

  const { data: ethBuyQuote } = useContractRead({
    address: tokenAddress,
    abi: CultContractABI,
    functionName: "getEthBuyQuote",
    args: [parseEther(amount)],
    query: {
      enabled: !isGraduated && tradeType === "buy" && amount !== "",
      refetchInterval: 10000, // Refetch every 10 seconds
      onSuccess: updateQuoteTime,
    },
  }) as { data: bigint | undefined };

  const { data: tokenSellQuote } = useContractRead({
    address: tokenAddress,
    abi: CultContractABI,
    functionName: "getTokenSellQuote",
    args: [parseEther(amount)],
    query: {
      enabled: !isGraduated && tradeType === "sell" && amount !== "",
      refetchInterval: 10000, // Refetch every 10 seconds
      onSuccess: updateQuoteTime,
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
      refetchInterval: 10000, // Refetch every 10 seconds
      onSuccess: updateQuoteTime,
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
      refetchInterval: 10000, // Refetch every 10 seconds
      onSuccess: updateQuoteTime,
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
      let calculatedAmount = (Number(maxAmount) * Number(percentage)) / 100;
      
      // Apply the same 0.02% buffer for 100% sell operations as the MAX button
      if (percentage === "100" && tradeType === "sell") {
        calculatedAmount = calculatedAmount * 0.9998; // 99.98% of max amount
      }
      
      // Format with appropriate decimal places: Buy = 4, Sell = 2
      const decimalPlaces = tradeType === "buy" ? 4 : 2;
      setAmount(Number(calculatedAmount).toFixed(decimalPlaces).toString());

      // Track percentage button usage
      track('trade_percentage_used', {
        trade_type: tradeType,
        percentage: percentage,
        token_name: metadata?.name || 'Unknown',
        token_address: tokenAddress,
        user_address: user?.wallet?.address
      });
    }
  };

  const handleAmountChange = (value: string) => {
    // Remove any non-numeric characters except decimal point
    const sanitizedValue = value.replace(/[^\d.]/g, "");

    // Ensure only one decimal point
    const decimalCount = (sanitizedValue.match(/\./g) || []).length;
    if (decimalCount > 1) return;

    // Set decimal precision based on trade type
    // Buy: 4 decimal places, Sell: 2 decimal places
    const maxDecimals = tradeType === "buy" ? 4 : 2;
    const parts = sanitizedValue.split(".");
    if (parts[1] && parts[1].length > maxDecimals) return;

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
    // Format with appropriate decimal places: Buy = 4, Sell = 2
    const decimalPlaces = tradeType === "buy" ? 4 : 2;
    
    // For sell operations, reduce the amount by 0.02% to account for volatility
    if (tradeType === "sell") {
      const reducedAmount = Number(maxAmount) * 0.9998; // 99.98% of max amount
      setAmount(reducedAmount.toFixed(decimalPlaces));
    } else {
      setAmount(Number(maxAmount).toFixed(decimalPlaces));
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

  // Handle successful trade with success state
  const handleTradeSuccess = useCallback((transactionHash?: string) => {
    // Calculate tokens received based on current quote
    let tokensReceived = "";
    
    if (tradeType === "buy") {
      const currentQuote = isGraduated ? buyQuote : ethBuyQuote;
      if (currentQuote) {
        // Handle different quote formats
        let quoteValue: bigint;
        
        if (Array.isArray(currentQuote)) {
          // For graduated tokens using Uniswap quoter, quote is an array
          quoteValue = currentQuote[0] as bigint;
        } else {
          // For non-graduated tokens, quote is direct bigint
          quoteValue = currentQuote as bigint;
        }
        
        const tokensAmount = formatUnits(quoteValue, 18);
        const tokensNumber = Number(tokensAmount);
        
        // Only set if we have a valid number
        if (!isNaN(tokensNumber) && tokensNumber > 0) {
          tokensReceived = tokensNumber.toFixed(2);
        }
      }
    }
    
    // Set success state data
    setSuccessData({
      tradeType: tradeType,
      amount: amount,
      tokensReceived: tokensReceived || "0",
      transactionHash: transactionHash
    });
    
    // Show success state
    setShowSuccessState(true);
    
    // Call the existing refetch logic
    handleRefetchAfterTrade();
    
    // Call parent success handler if provided
    onTradeSuccess?.();
  }, [tradeType, amount, isGraduated, buyQuote, ethBuyQuote, handleRefetchAfterTrade, onTradeSuccess]);

  // Handle closing success state
  const handleCloseSuccess = useCallback(() => {
    setShowSuccessState(false);
    setSuccessData(null);
  }, []);

  // Check for stale quotes and show warning
  React.useEffect(() => {
    if (lastQuoteTime > 0 && isQuoteStale()) {
      setQuoteWarning("Price quote may be outdated. Current market price may differ.");
    }
  }, [lastQuoteTime, amount]);

  // Validate quote freshness before trading
  const validateQuoteFreshness = (): boolean => {
    if (lastQuoteTime > 0 && isQuoteStale()) {
      setQuoteWarning("Quote is stale. Please wait for price refresh before trading.");
      return false;
    }
    return true;
  };

  // Show success state if trade was successful
  if (showSuccessState && successData && metadata) {
    return (
      <TradeSuccessState
        tradeType={successData.tradeType}
        tokenName={metadata.name}
        tokenSymbol={metadata.symbol}
        amount={successData.amount}
        tokensReceived={successData.tokensReceived}
        transactionHash={successData.transactionHash}
        onClose={handleCloseSuccess}
      />
    );
  }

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
        {/* Quote staleness warning */}
        {quoteWarning && (
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-md p-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-400 rounded-full animate-pulse"></div>
              <p className="text-orange-300 text-sm font-medium">{quoteWarning}</p>
            </div>
          </div>
        )}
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
          validateQuoteFreshness={validateQuoteFreshness}
          onTradeStart={onTradeStart}
          onTradeEnd={onTradeEnd}
          onTradeSuccess={handleTradeSuccess}
          tokenMetadata={metadata}
        />
      ) : (
        <div className="flex flex-col items-center justify-center py-8 px-4 space-y-4">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-foreground">Connect Your Wallet</h3>
            <p className="text-sm text-foreground/60 max-w-sm">
              Connect your wallet to start trading and access all platform features
            </p>
          </div>
          <ConnectWalletButton className="bg-accent-500 text-primary-800 hover:bg-accent-600 font-semibold px-8 py-3 text-base rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 min-w-[200px] justify-center">
            Connect Wallet
          </ConnectWalletButton>
        </div>
      )}
    </div>
  );
}

export default Trade;
