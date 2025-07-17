import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { parseEther } from "viem";
import { useContractRead, useWriteContract } from "wagmi";
import { CUSTOM_TOKEN_ABI } from "~~/constants/abis";
import ErrorMsg from "~~/components/common/ErrorMsg";
import HoverButton from "~~/components/common/HoverButton";
import { Spinner } from "~~/components/common/Spinner";
import { CultContractABI } from "~~/constants/abis";
import { useTransactor } from "~~/hooks/scaffold-eth";
import { useWalletConnection } from "~~/hooks/useWalletConnection";
import { TradeOptions } from "~~/types/types";
import UniswapAbi from "~~/constants/UniswapRouter.json";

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
    console.log([
      tokenAddress,
      userAddress,
      0,
      SQRT_PRICE_LIMIT_X96
    ]);
    setIsPendingBuy(true);
    try {
      await writeTx(() =>
        writeContractAsync({
          address: "0x07e12EF9b6Af788C84850E85E5CBaaB94b3D3231",
          abi: UniswapAbi.abi,
          functionName: "buy",
          value: parseEther(amount),
          args: [
            tokenAddress,
            userAddress,
            0,
            SQRT_PRICE_LIMIT_X96
          ],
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

      await writeTx(() =>
        writeContractAsync({
          address: tokenAddress as `0x${string}`,
          abi: CUSTOM_TOKEN_ABI,
          functionName: "approve",
          args: [spenderAddress, amountIn],
        })
      );

      // Step 2: Call sell
      await writeTx(() =>
        writeContractAsync({
          address: spenderAddress,
          abi: UniswapAbi.abi,
          functionName: "sell",
          args: [tokenAddress,
            userAddress,
            amountIn,
            0,
            SQRT_PRICE_LIMIT_X96],
        })
      );

      refetchData?.();
    } catch (e: any) {
      setError(e.message || "Sale failed");
    }

    setIsPendingSell(false);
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
      <HoverButton
        className="w-full"
        handleOnClick={buttonConfig.handler}
      // disabled={buttonConfig.disabled || !amount || Number(amount) <= 0}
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
