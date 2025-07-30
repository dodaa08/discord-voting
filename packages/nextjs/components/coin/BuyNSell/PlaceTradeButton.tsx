import { useState } from "react";
import { parseEther } from "viem";
import { useContractRead, useWriteContract } from "wagmi";
import ErrorMsg from "~~/components/common/ErrorMsg";
import HoverButton from "~~/components/common/HoverButton";
import { Spinner } from "~~/components/common/Spinner";
import UniswapAbi from "~~/constants/UniswapRouter.json";
import { CUSTOM_TOKEN_ABI } from "~~/constants/abis";
import { useTransactor } from "~~/hooks/scaffold-eth";
import { TradeOptions } from "~~/types/types";
import SellWarningDialog from "./SellWarningDialog";
import { notification } from "~~/utils/scaffold-eth";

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
}) {
  const { writeContractAsync, isPending } = useWriteContract();
  const writeTx = useTransactor();

  const [isPendingApproval, setIsPendingApproval] = useState(false);
  const [isPendingBuy, setIsPendingBuy] = useState(false);
  const [isPendingSell, setIsPendingSell] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const writeBuyAsyncWithParams = async () => {
    setIsPendingBuy(true);
    try {
      await writeTx(() =>
        writeContractAsync({
          address: "0x07e12EF9b6Af788C84850E85E5CBaaB94b3D3231",
          abi: UniswapAbi.abi,
          functionName: "buy",
          value: parseEther(amount),
          args: [tokenAddress, userAddress, 0, SQRT_PRICE_LIMIT_X96],
        }),
      );
      refetchData?.();
    } catch (e: any) {
      setError(e.message || "Purchase failed");
    }
    setIsPendingBuy(false);
  };

  const writeSellAsyncWithParams = async () => {
    setIsPendingSell(true);
    setError("");

    try {
      const amountIn = parseEther(amount);
      const spenderAddress = "0x07e12EF9b6Af788C84850E85E5CBaaB94b3D3231";

      // Step 1: Approve (without showing success notification)
      setIsPendingApproval(true);
      
      let notificationId = notification.loading("Awaiting approval confirmation...");
      
      const approvalHash = await writeContractAsync({
        address: tokenAddress as `0x${string}`,
        abi: CUSTOM_TOKEN_ABI,
        functionName: "approve",
        args: [spenderAddress, amountIn],
      });

      // Wait for approval to be mined but don't show success notification
      if (approvalHash) {
        notification.remove(notificationId);
        notificationId = notification.loading("Approval confirmed. Preparing sale...");
        
        // Small delay to ensure approval is processed
        await new Promise(resolve => setTimeout(resolve, 1500));
        notification.remove(notificationId);
      }
      
      setIsPendingApproval(false);

      // Step 2: Call sell (this will show the success notification)
      await writeTx(() =>
        writeContractAsync({
          address: spenderAddress,
          abi: UniswapAbi.abi,
          functionName: "sell",
          args: [tokenAddress, userAddress, amountIn, 0, SQRT_PRICE_LIMIT_X96],
        }),
      );

      refetchData?.();
    } catch (e: any) {
      setError(e.message || "Sale failed");
      setIsPendingApproval(false);
    }

    setIsPendingSell(false);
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
