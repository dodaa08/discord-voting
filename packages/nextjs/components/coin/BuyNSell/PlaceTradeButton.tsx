import { useState } from "react";
import { formatUnits, parseEther } from "viem";
import { useBalance, useWriteContract } from "wagmi";
import { track } from "@vercel/analytics";
import ErrorMsg from "~~/components/common/ErrorMsg";
import HoverButton from "~~/components/common/HoverButton";
import { Spinner } from "~~/components/common/Spinner";
import UniswapAbi from "~~/constants/UniswapRouter.json";
import { useTransactor } from "~~/hooks/scaffold-eth";
import { TokenMetadata, TradeOptions } from "~~/types/types";
import SellWarningDialog from "./SellWarningDialog";
import { notification } from "~~/utils/scaffold-eth";

// Standard ERC20 ABI - using the exact same format as OpenZeppelin/standard implementations
// This should be recognized by all wallets as a standard token approval
const STANDARD_ERC20_ABI = [
  {
    constant: false,
    inputs: [
      { name: "_spender", type: "address" },
      { name: "_value", type: "uint256" }
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    payable: false,
    stateMutability: "nonpayable",
    type: "function"
  }
] as const;

const FEE = 10000; // 1%
const SQRT_PRICE_LIMIT_X96 = 0n;
export default function TradeButton({
  tradeType,
  amount,
  poolAddress,
  userAddress,
  refetchData,
  spenderAddress,
  tokenAddress,
  referralAddress,
  isGraduated,
  validateQuoteFreshness,
  tokenMetadata,
  onTradeStart,
  onTradeEnd,
  onTradeSuccess,
}: {
  tradeType: TradeOptions;
  amount: string;
  poolAddress: `0x${string}`;
  userAddress: `0x${string}`;
  refetchData: (() => void) | null;
  spenderAddress: `0x${string}`;
  referralAddress: `0x${string}` | null;
  tokenAddress: `0x${string}` | null;
  isGraduated: boolean;
  validateQuoteFreshness?: () => boolean;
  tokenMetadata?: TokenMetadata | null;
  onTradeStart?: () => void;
  onTradeEnd?: () => void;
  onTradeSuccess?: (transactionHash?: string) => void;
}) {
  const { writeContractAsync, isPending } = useWriteContract();
  const writeTx = useTransactor();

  const [isPendingApproval, setIsPendingApproval] = useState(false);
  const [isPendingBuy, setIsPendingBuy] = useState(false);
  const [isPendingSell, setIsPendingSell] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Balance queries for validation
  const { data: ethBalance, refetch: refetchEthBalance } = useBalance({
    address: userAddress,
    query: {
      enabled: !!userAddress,
    },
  });

  const { data: tokenBalance, refetch: refetchTokenBalance } = useBalance({
    address: userAddress,
    token: tokenAddress as `0x${string}`,
    query: {
      enabled: !!userAddress && !!tokenAddress,
    },
  });

  // Balance validation functions
  const validateBalance = async (): Promise<boolean> => {
    try {
      // Validate amount is positive and not zero
      if (!amount || Number(amount) <= 0) {
        setError("Please enter a valid amount greater than 0");
        return false;
      }

      // Refetch latest balances to ensure accuracy
      if (tradeType === TradeOptions.BUY) {
        await refetchEthBalance();
      } else {
        await refetchTokenBalance();
      }

      const requiredAmount = parseEther(amount);

      if (tradeType === TradeOptions.BUY) {
        if (!ethBalance?.value || ethBalance.value < requiredAmount) {
          const availableBalance = ethBalance?.value ? formatUnits(ethBalance.value, 18) : "0";
          setError(`Insufficient MON balance. Available: ${Number(availableBalance).toFixed(4)} MON, Required: ${amount} MON`);
          return false;
        }
      } else {
        if (!tokenBalance?.value || tokenBalance.value < requiredAmount) {
          const availableBalance = tokenBalance?.value ? formatUnits(tokenBalance.value, tokenBalance.decimals || 18) : "0";
          const tokenName = tokenMetadata?.symbol || tokenMetadata?.name || "tokens";
          setError(`Insufficient ${tokenName} balance. Available: ${Number(availableBalance).toFixed(4)} ${tokenName}, Required: ${amount} ${tokenName}`);
          return false;
        }
      }

      return true;
    } catch (error) {
      setError("Failed to validate balance. Please try again.");
      return false;
    }
  };
  const writeBuyAsyncWithParams = async () => {
    setIsPendingBuy(true);
    setError("");
    onTradeStart?.();

    // Track trade attempt
    track('trade_attempted', {
      trade_type: 'buy',
      token_name: tokenMetadata?.name || 'Unknown',
      token_symbol: tokenMetadata?.symbol || 'Unknown',
      token_address: tokenAddress,
      amount: amount,
      user_address: userAddress,
      is_graduated: isGraduated || false
    });

    try {
      // Validate balance before attempting transaction
      const hasValidBalance = await validateBalance();
      if (!hasValidBalance) {
        return; // Error already set by validateBalance
      }

      // Validate quote freshness before attempting transaction
      if (validateQuoteFreshness && !validateQuoteFreshness()) {
        return; // Error already set by validateQuoteFreshness
      }

      const txHash = await writeTx(() =>
        writeContractAsync({
          address: spenderAddress,
          abi: UniswapAbi.abi,
          functionName: "buy",
          value: parseEther(amount),
          args: [tokenAddress, userAddress, 0, SQRT_PRICE_LIMIT_X96],
        }),
      );

      // Only proceed if we have a valid transaction hash
      if (txHash) {
        // Track successful buy trade
        track('trade_completed', {
          trade_type: 'buy',
          token_name: tokenMetadata?.name || 'Unknown',
          token_symbol: tokenMetadata?.symbol || 'Unknown',
          token_address: tokenAddress,
          amount: amount,
          user_address: userAddress,
          is_graduated: isGraduated || false
        });

        refetchData?.();
        onTradeSuccess?.(txHash);
      } else {
        // Transaction was cancelled, handle as cancellation
        setError("Transaction cancelled by user");
        track('trade_cancelled', {
          trade_type: 'buy',
          token_name: tokenMetadata?.name || 'Unknown',
          token_symbol: tokenMetadata?.symbol || 'Unknown',
          token_address: tokenAddress,
          amount: amount,
          user_address: userAddress,
          reason: 'user_cancelled'
        });
      }
    } catch (e: any) {
      // Distinguish between user cancellation and actual errors
      const errorMessage = e.message || "Purchase failed";
      const isCancelled = errorMessage.includes("User rejected") || errorMessage.includes("rejected") || errorMessage.includes("cancelled");

      if (isCancelled) {
        setError("Transaction cancelled by user");
        // Track user cancellation
        track('trade_cancelled', {
          trade_type: 'buy',
          token_name: tokenMetadata?.name || 'Unknown',
          token_symbol: tokenMetadata?.symbol || 'Unknown',
          token_address: tokenAddress,
          amount: amount,
          user_address: userAddress,
          reason: 'user_cancelled'
        });
      } else {
        setError(errorMessage);
        // Track trade failure
        track('trade_failed', {
          trade_type: 'buy',
          token_name: tokenMetadata?.name || 'Unknown',
          token_symbol: tokenMetadata?.symbol || 'Unknown',
          token_address: tokenAddress,
          amount: amount,
          user_address: userAddress,
          error_message: errorMessage
        });
      }
    } finally {
      // Ensure buy state is always reset
      setIsPendingBuy(false);
      onTradeEnd?.();
    }
  };

  const writeSellAsyncWithParams = async () => {
    setIsPendingSell(true);
    setError("");
    onTradeStart?.();

    // Track trade attempt
    track('trade_attempted', {
      trade_type: 'sell',
      token_name: tokenMetadata?.name || 'Unknown',
      token_symbol: tokenMetadata?.symbol || 'Unknown',
      token_address: tokenAddress,
      amount: amount,
      user_address: userAddress,
      is_graduated: isGraduated || false
    });
    let notificationId: string | null = null;

    try {
      // Validate balance before attempting transaction
      const hasValidBalance = await validateBalance();
      if (!hasValidBalance) {
        return; // Error already set by validateBalance
      }

      // Validate quote freshness before attempting transaction
      if (validateQuoteFreshness && !validateQuoteFreshness()) {
        return; // Error already set by validateQuoteFreshness
      }

      const amountIn = parseEther(amount);

      // Step 1: Approve (without showing success notification)
      setIsPendingApproval(true);

      notificationId = notification.loading("Awaiting approval confirmation...");

      const approvalHash = await writeContractAsync({
        address: tokenAddress as `0x${string}`,
        abi: STANDARD_ERC20_ABI,
        functionName: "approve",
        args: [spenderAddress, amountIn],
      });

      // Clean up approval notification
      if (notificationId) {
        notification.remove(notificationId);
        notificationId = null;
      }

      // Wait for approval to be mined but don't show success notification
      if (approvalHash) {
        notificationId = notification.loading("Approval confirmed. Preparing sale...");

        // Small delay to ensure approval is processed
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Clean up preparation notification
        if (notificationId) {
          notification.remove(notificationId);
          notificationId = null;
        }
      }

      setIsPendingApproval(false);

      // Step 2: Call sell (this will show the success notification)
      const txHash = await writeTx(() =>
        writeContractAsync({
          address: spenderAddress,
          abi: UniswapAbi.abi,
          functionName: "sell",
          args: [tokenAddress, userAddress, amountIn, 0, SQRT_PRICE_LIMIT_X96],
        }),
      );

      // Only proceed if we have a valid transaction hash
      if (txHash) {
        // Track successful sell trade
        track('trade_completed', {
          trade_type: 'sell',
          token_name: tokenMetadata?.name || 'Unknown',
          token_symbol: tokenMetadata?.symbol || 'Unknown',
          token_address: tokenAddress,
          amount: amount,
          user_address: userAddress,
          is_graduated: isGraduated || false
        });

        refetchData?.();
        onTradeSuccess?.(txHash);
      } else {
        // Transaction was cancelled, handle as cancellation
        setError("Transaction cancelled by user");
        track('trade_cancelled', {
          trade_type: 'sell',
          token_name: tokenMetadata?.name || 'Unknown',
          token_symbol: tokenMetadata?.symbol || 'Unknown',
          token_address: tokenAddress,
          amount: amount,
          user_address: userAddress,
          reason: 'user_cancelled'
        });
      }
    } catch (e: any) {
      // Clean up any remaining notifications
      if (notificationId) {
        notification.remove(notificationId);
        notificationId = null;
      }

      // Distinguish between user cancellation and actual errors
      const errorMessage = e.message || "Sale failed";
      const isCancelled = errorMessage.includes("User rejected") || errorMessage.includes("rejected") || errorMessage.includes("cancelled");

      if (isCancelled) {
        setError("Transaction cancelled by user");
        // Track user cancellation
        track('trade_cancelled', {
          trade_type: 'sell',
          token_name: tokenMetadata?.name || 'Unknown',
          token_symbol: tokenMetadata?.symbol || 'Unknown',
          token_address: tokenAddress,
          amount: amount,
          user_address: userAddress,
          reason: 'user_cancelled'
        });
      } else {
        setError(errorMessage);
        // Track trade failure
        track('trade_failed', {
          trade_type: 'sell',
          token_name: tokenMetadata?.name || 'Unknown',
          token_symbol: tokenMetadata?.symbol || 'Unknown',
          token_address: tokenAddress,
          amount: amount,
          user_address: userAddress,
          error_message: errorMessage
        });
      }

      // Always reset approval state on any error
      setIsPendingApproval(false);
    } finally {
      // Ensure sell state is always reset
      setIsPendingSell(false);
      onTradeEnd?.();

      // Final cleanup in case any notification was missed
      if (notificationId) {
        notification.remove(notificationId);
      }
    }
  };

  const getButtonConfig = () => {
    if (tradeType === TradeOptions.SELL) {
      if (isPendingApproval) {
        return { text: "Waiting for Approval", handler: () => { }, disabled: true };
      }
      if (isPendingSell) {
        return { text: "Waiting for Confirmation", handler: () => { }, disabled: true };
      }
      return {
        text: isPending ? "Confirm Sale in Wallet" : "Sell Tokens",
        handler: writeSellAsyncWithParams,
        disabled: isPending || isPendingSell,
      };
    }

    if (isPendingBuy) {
      return { text: "Waiting for Confirmation", handler: () => { }, disabled: true };
    }
    return {
      text: isPending ? "Confirm Purchase in Wallet" : "Buy Tokens",
      handler: writeBuyAsyncWithParams,
      disabled: isPending || isPendingBuy,
    };
  };

  const buttonConfig = getButtonConfig();

  // Only show spinner when any transaction is pending
  const isLoading = isPending || isPendingBuy || isPendingSell || isPendingApproval;

  return (
    <div className="space-y-[1.6rem]">
      {tradeType === TradeOptions.SELL ? (
        <SellWarningDialog onConfirmSell={buttonConfig.handler} isLoading={isLoading}>
          <HoverButton
            className="w-full"
          // disabled={buttonConfig.disabled || !amount || Number(amount) <= 0}
          >
            <div className="flex items-center gap-[0.8rem]">
              {buttonConfig.text}
              {isLoading && <Spinner />}
            </div>
          </HoverButton>
        </SellWarningDialog>
      ) : (
        <HoverButton
          className="w-full"
          handleOnClick={buttonConfig.handler}
        // disabled={buttonConfig.disabled || !amount || Number(amount) <= 0}
        >
          <div className="flex items-center gap-[0.8rem]">
            {buttonConfig.text}
            {isLoading && <Spinner />}
          </div>
        </HoverButton>
      )}
      {error && <ErrorMsg errorType="Transaction" errorText={error} />}
    </div>
  );
}
