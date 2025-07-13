import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { parseEther } from "viem";
import { useContractRead, useWriteContract } from "wagmi";
import ErrorMsg from "~~/components/common/ErrorMsg";
import HoverButton from "~~/components/common/HoverButton";
import { Spinner } from "~~/components/common/Spinner";
import { CultContractABI } from "~~/constants/abis";
import { useTransactor } from "~~/hooks/scaffold-eth";
import { useWalletConnection } from "~~/hooks/useWalletConnection";
import { TradeOptions } from "~~/types/types";
import SwapRouterabi from "~~/constants/swapRouterV3.json";
const FEE = 10000; // 1%
const SQRT_PRICE_LIMIT_X96 = 0n;
export default function TradeButton({
  tradeType,
  amount,
  poolAddress,
  userAddress,
  refetchData,
  spenderAddress,
  tokenInAddress,
  tokenOutAddress,
  referralAddress,
  isGraduated,
}: {
  tradeType: TradeOptions;
  amount: string;
  poolAddress: `0x${string}`;
  userAddress: `0x${string}`;
  refetchData: (() => void) | null;
  spenderAddress: `0x${string}`;
  referralAddress: `0x${string}` | null;
  tokenInAddress: `0x${string}` | null;
  tokenOutAddress: `0x${string}` | null;
  isGraduated: boolean;
}) {
  const { writeContractAsync, isPending } = useWriteContract();
  const writeTx = useTransactor();
  const { requireWalletConnection } = useWalletConnection();

  const [isPendingApproval, setIsPendingApproval] = useState(false);
  const [isPendingBuy, setIsPendingBuy] = useState(false);
  const [isPendingSell, setIsPendingSell] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const writeBuyAsyncWithParams = async () => {
    await requireWalletConnection(async () => {
      setIsPendingBuy(true);
      try {
        const amountIn = parseEther(amount);
        const deadline = Math.floor(Date.now() / 1000) + 60 * 20;
  
        const params = {
          tokenIn: tokenInAddress,
          tokenOut: tokenOutAddress,
          fee: FEE, 
          recipient: userAddress,
          deadline,
          amountIn,
          amountOutMinimum: 0, 
          sqrtPriceLimitX96: SQRT_PRICE_LIMIT_X96,
        };
  
        await writeTx(() =>
          writeContractAsync({
            address: poolAddress,
            abi: SwapRouterabi, 
            functionName: "exactInputSingle",
            args: [params],
            value: amountIn, 
          })
        );
  
        refetchData?.();
      } catch (e: any) {
        setError(e.message || "Swap failed");
      }
      setIsPendingBuy(false);
    });
  };
  

  const writeSellAsyncWithParams = async () => {
    await requireWalletConnection(async () => {
      setIsPendingSell(true);
      try {
        await writeTx(() =>
          writeContractAsync({
            address: tokenAddress,
            abi: CultContractABI,
            functionName: "sell",
            args: [
              parseEther(amount),
              userAddress,
              userAddress,
              "",
              isGraduated ? 1 : 0,
              0,
              parseEther("0"),
              parseEther("0"),
            ],
          }),
        );
        refetchData?.();
      } catch (e: any) {
        setError(e.message || "Sale failed");
      }
      setIsPendingSell(false);
    });
  };

  const writeApproveAsyncWithParams = async () => {
    await requireWalletConnection(async () => {
      setIsPendingApproval(true);
      try {
        await writeTx(() =>
          writeContractAsync({
            address: tokenAddress,
            abi: CultContractABI,
            functionName: "approve",
            args: [spenderAddress, parseEther(amount)],
          }),
        );
        refetchData?.();
      } catch (e: any) {
        setError(e.message || "Approval failed");
      }
      setIsPendingApproval(false);
    });
  };

  const getButtonConfig = () => {
    if (tradeType === TradeOptions.SELL) {
      if (isPendingApproval) {
        return { text: "Waiting for Approval", handler: () => {}, disabled: true };
      }
      if (isPendingSell) {
        return { text: "Waiting for Confirmation", handler: () => {}, disabled: true };
      }
      return {
        text: isPending ? "Confirm Sale in Wallet" : "Sell Tokens",
        handler: writeSellAsyncWithParams,
        disabled: isPending || isPendingSell,
      };
    }

    if (isPendingBuy) {
      return { text: "Waiting for Confirmation", handler: () => {}, disabled: true };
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
      <HoverButton
        className="w-full"
        handleOnClick={buttonConfig.handler}
        disabled={buttonConfig.disabled || !amount || Number(amount) <= 0}
      >
        <div className="flex items-center gap-[0.8rem] ">
          {buttonConfig.text}
          {isLoading && <Spinner />}
        </div>
      </HoverButton>
      {error && <ErrorMsg errorType="Transaction" errorText={error} />}
    </div>
  );
}
