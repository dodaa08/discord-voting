"use client";

import { useEffect, useState } from "react";
import ConnectWalletButton from "../common/ConnectWalletButton";
import HoverButton from "../common/HoverButton";
import { Spinner } from "../common/Spinner";
import { usePrivy } from "@privy-io/react-auth";
import { readContract } from "@wagmi/core";
import { useContractReads, useWriteContract } from "wagmi";
import { parseEther } from "viem";
import { AirdropContractABI } from "~~/constants/abis";
import { getMerkleProof } from "~~/hooks/api-hooks";
import { useTransactor } from "~~/hooks/scaffold-eth/useTransactor";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";

interface AirdropButtonProps {
  airdropAddress: `0x${string}`;
  tokenAddress: `0x${string}`;
  onSuccess?: () => void;
}

export default function AirdropButton({ airdropAddress, tokenAddress, onSuccess }: AirdropButtonProps) {
  const { authenticated, user } = usePrivy();
  const [isLoading, setIsLoading] = useState(false);
  const [merkleProof, setMerkleProof] = useState<string[]>([]);
  const [hasClaimed, setHasClaimed] = useState<boolean>(false);

  const writeTx = useTransactor();
  const { writeContractAsync } = useWriteContract();

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.wallet?.address || !tokenAddress || !airdropAddress) return;

      try {
        const proofRes = await getMerkleProof(user?.wallet?.address, tokenAddress);
        setMerkleProof(proofRes?.merkle_proof || []);

        const claimedStatus = await readContract(wagmiConfig, {
          address: airdropAddress,
          abi: AirdropContractABI,
          functionName: "hasClaimed",
          args: [user?.wallet?.address],
        });

        setHasClaimed(!!claimedStatus);
      } catch (err) {
        console.error("Error fetching merkle or claim status", err);
      }
    };

    fetchData();
  }, [user?.wallet?.address, tokenAddress, airdropAddress]);

  const { data: onchainData, isLoading: onchainLoading } = useContractReads({
    contracts: [
      {
        address: airdropAddress,
        abi: AirdropContractABI,
        functionName: "canClaim",
        args: [user?.wallet?.address, merkleProof],
      },
    ],
    query: {
      enabled: !!airdropAddress && !!user?.wallet?.address && merkleProof.length > 0,
    },
  });

  const canClaim = onchainData?.[0]?.result ?? false;

  const handleClaim = async () => {
    if (!airdropAddress || !user?.wallet?.address) return;

    try {
      setIsLoading(true);

      const freshCanClaim = await readContract(wagmiConfig, {
        address: airdropAddress,
        abi: AirdropContractABI,
        functionName: "canClaim",
        args: [user?.wallet?.address, merkleProof],
      });

      if (!freshCanClaim) {
        alert("You are not eligible to claim.");
        return;
      }

      await writeTx(() =>
        writeContractAsync({
          address: airdropAddress,
          abi: AirdropContractABI,
          functionName: "claim",
          args: [merkleProof],
          value: parseEther("1"), // 1 MON = 1 ether in wei
        }),
      );

      onSuccess?.();
    } catch (err) {
      console.error("Claim transaction failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user?.wallet?.address) {
    return (
      <ConnectWalletButton className="w-full bg-accent-500 text-primary-800 hover:bg-accent-600">
        Connect wallet to claim{" "}
      </ConnectWalletButton>
    );
  }

  // Determine the button label based on conditions
  let buttonLabel = "Claim Airdrop";
  let isButtonDisabled = false;

  if (!canClaim && hasClaimed) {
    buttonLabel = "You have already claimed";
    isButtonDisabled = true;
  } else if (!canClaim && !hasClaimed) {
    buttonLabel = "You are not eligible";
    isButtonDisabled = true;
  }

  return (
    <HoverButton className="w-full group" handleOnClick={handleClaim} disabled={isButtonDisabled || isLoading}>
      <div className="flex gap-[0.8rem] items-center justify-center">
        {isLoading ? (
          <>
            <span>Claiming…</span>
            <Spinner />
          </>
        ) : (
          buttonLabel
        )}
      </div>
    </HoverButton>
  );
}
