"use client";

import { useEffect, useMemo, useState } from "react";
import ConnectWalletButton from "../common/ConnectWalletButton";
import HoverButton from "../common/HoverButton";
import { Spinner } from "../common/Spinner";
import { useUser } from "@account-kit/react";
import { useQuery } from "@tanstack/react-query";
import { useContractReads, useWriteContract } from "wagmi";
import { readContract } from '@wagmi/core';
import { wagmiConfig } from "~~/services/web3/wagmiConfig";
import { AirdropContractABI } from "~~/constants/abis";
import { fetchAirdrop, fetchTokenPageData } from "~~/graphql/graphQlClient2";
import { useTransactor } from "~~/hooks/scaffold-eth/useTransactor";
import { getMerkleProof } from "~~/hooks/api-hooks";
interface AirdropButtonProps {
  airdropAddress: `0x${string}`;
  tokenAddress: `0x${string}`;
  onSuccess?: () => void; // <-- added optional onSuccess callback
}

export default function AirdropButton({ airdropAddress,tokenAddress, onSuccess }: AirdropButtonProps) {
  const user = useUser();
  const walletAddress = user?.address ?? "";
  const [isLoading, setIsLoading] = useState(false);


  const [merkleProof, setMerkleProof] = useState<string[]>([]);

  useEffect(() => {
    const fetchMerkle = async () => {
      if (!user?.address || !tokenAddress) return;
      try {
        const res = await getMerkleProof(user.address, tokenAddress);
        console.log(res,"res");
        setMerkleProof(res?.merkle_proof || []);
      } catch (err: any) {
        console.error("Merkle Proof Error", err);
        setMerkleProof([]); // fallback
      }
    };
    fetchMerkle();
  }, [user?.address, tokenAddress]);

  const writeTx = useTransactor();
  const { writeContractAsync } = useWriteContract();

  const { data: tokenPageData } = useQuery({
    queryKey: ["tokenPageData", tokenAddress],
    queryFn: () => fetchTokenPageData(tokenAddress),
  });

  const { airdropContract } = tokenPageData || {};

  // const { data: airdropData } = useQuery({
  //   queryKey: ["airdropProof", walletAddress, tokenAddress],
  //   queryFn: () => fetchAirdrop(walletAddress, tokenAddress),
  //   enabled: user?.address && walletAddress.length > 0,
  // });



  // const merkleProof = useMemo(() => airdropData?.merkleProof ?? [], [airdropData]);




  const {
    data: onchainData,
    isLoading: onchainLoading,
    error: onchainError,
  } = useContractReads({
    contracts: [
      {
        address: airdropAddress,
        abi: AirdropContractABI,
        functionName: "totalAirdropAmount",
      },
      {
        address: airdropAddress,
        abi: AirdropContractABI,
        functionName: "canClaim",
        args: [user?.address, merkleProof],
      },
    ],
    query: {
      enabled: !!airdropAddress && !!user?.address && merkleProof.length > 0,
    },
  });

  const canClaim = onchainData?.[1].result ?? false;
  const handleClaim = async () => {
    if (!airdropAddress || !user?.address) return;
  
    try {
      setIsLoading(true);
      const res = await getMerkleProof(user.address, tokenAddress);
      setMerkleProof(res?.merkle_proof || []);
      const freshCanClaim = await readContract(wagmiConfig,{
        address: airdropAddress,
        abi: AirdropContractABI,
        functionName: "canClaim",
        args: [user.address, merkleProof],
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
        })
      );
  
      onSuccess?.();
    } catch (err) {
      console.error("Claim transaction failed:", err);
    } finally {
      setIsLoading(false);
    }
  };
  

  if (!user?.address) {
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
      disabled={!canClaim}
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
        <button onClick={handleClaim}>Can claim</button>
      </div>
    </HoverButton>
  );
}
