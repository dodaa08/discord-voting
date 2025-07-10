"use client";

import { useMemo, useState } from "react";
import ConnectWalletButton from "../common/ConnectWalletButton";
import HoverButton from "../common/HoverButton";
import { Spinner } from "../common/Spinner";
import { usePrivy } from "@privy-io/react-auth";
import { useQuery } from "@tanstack/react-query";
import { formatEther } from "viem";
import { useContractReads, useWriteContract } from "wagmi";
import { AirdropContractABI } from "~~/constants/abis";
import { fetchAirdrop, fetchTokenPageData } from "~~/graphql/graphQlClient2";
import { useTransactor } from "~~/hooks/scaffold-eth/useTransactor";
import { AirdropIcon } from "~~/icons/symbols";

interface AirdropButtonProps {
  tokenAddress: `0x${string}`;
  onSuccess?: () => void; // <-- added optional onSuccess callback
}

export default function AirdropButton({ tokenAddress, onSuccess }: AirdropButtonProps) {
  const { authenticated, user } = usePrivy();
  const walletAddress = user?.wallet?.address ?? "";
  const [isLoading, setIsLoading] = useState(false);

  const writeTx = useTransactor();
  const { writeContractAsync } = useWriteContract();

  const { data: tokenPageData } = useQuery({
    queryKey: ["tokenPageData", tokenAddress],
    queryFn: () => fetchTokenPageData(tokenAddress),
  });

  const { airdropContract } = tokenPageData || {};

  const { data: airdropData } = useQuery({
    queryKey: ["airdropProof", walletAddress, tokenAddress],
    queryFn: () => fetchAirdrop(walletAddress, tokenAddress),
    enabled: authenticated && walletAddress.length > 0,
  });

  const merkleProof = useMemo(() => airdropData?.merkleProof ?? [], [airdropData]);

  const { data: onchainData, isLoading: onchainLoading } = useContractReads({
    contracts: [
      {
        address: airdropContract,
        abi: AirdropContractABI,
        functionName: "totalAirdropAmount",
      },
      {
        address: airdropContract,
        abi: AirdropContractABI,
        functionName: "canClaim",
        args: [walletAddress, merkleProof],
      },
    ],
    query: {
      enabled: !!airdropContract && authenticated === true && walletAddress.length > 0 && merkleProof.length > 0,
    },
  });

  const canClaim = onchainData?.[1].result ?? false;

  const handleClaim = async () => {
    if (!airdropContract) return;
    try {
      setIsLoading(true);
      await writeTx(() =>
        writeContractAsync({
          address: airdropContract,
          abi: AirdropContractABI,
          functionName: "claim",
          args: [merkleProof],
        }),
      );
      if (onSuccess) {
        onSuccess();
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  if (!authenticated) {
    return (
      <ConnectWalletButton className="w-full bg-accent-500 text-primary-800 hover:bg-accent-600">
        Connect wallet to claim your airdrops
      </ConnectWalletButton>
    );
  }

  return (
    <HoverButton
      className="w-full group"
      handleOnClick={handleClaim}
      disabled={onchainLoading || isLoading || !canClaim}
    >
      <div className="flex gap-[0.8rem] items-center">
        {isLoading ? (
          <div className="flex items-center">
            <span>Claiming…</span>
            <Spinner />
          </div>
        ) : (
          "Claim Airdrop"
        )}
      </div>
    </HoverButton>
  );
}
