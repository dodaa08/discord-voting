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

export default function TradeButton({
  tradeType,
  amount,
  tokenAddress,
  userAddress,
  refetchData,
  spenderAddress,
  referralAddress,
  isGraduated,
}: {
  tradeType: TradeOptions;
  amount: string;
  tokenAddress: `0x${string}`;
  userAddress: `0x${string}`;
  refetchData: (() => void) | null;
  spenderAddress: `0x${string}`;
  referralAddress: `0x${string}` | null;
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
        await writeTx(() =>
          writeContractAsync({
            address: tokenAddress,
            abi: CultContractABI,
            functionName: "buy",
            value: parseEther(amount),
            args: [
              userAddress,
              userAddress,
              referralAddress ? referralAddress : userAddress,
              "",
              isGraduated ? 1 : 0,
              0,
              parseEther("0"),
            ],
          }),
        );
        refetchData?.();
      } catch (e: any) {
        setError(e.message || "Purchase failed");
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
