"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
import { Spinner } from "~~/components/common/Spinner";
import { usePrivy } from "@privy-io/react-auth";
import { useWriteContract, useContractReads } from "wagmi";
import { readContract } from "wagmi/actions";
import { parseEther } from "viem";
import { AirdropContractABI } from "~~/constants/abis";
import { useTransactor } from "~~/hooks/scaffold-eth";
import { getMerkleProof } from "~~/hooks/api-hooks";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";

interface PrebuyDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  tokenSymbol: string;
  eligibilityState: "eligible" | "already-claimed";
  tokenAddress: `0x${string}`;
  airdropAddress: `0x${string}`;
}

const PrebuyDialog = ({ isOpen, onOpenChange, tokenSymbol, eligibilityState, tokenAddress, airdropAddress }: PrebuyDialogProps) => {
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

  const { data: onchainData } = useContractReads({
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
          value: parseEther("1"), // 1 MON fee for claiming
        }),
      );

      // Close dialog on success
      onOpenChange(false);
    } catch (err) {
      console.error("Claim transaction failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-buy Interface - Can Pre-buy
  const PrebuyInterfaceCanClaim = () => (
    <div className="bg-primary-400 rounded-sm p-6 border border-white/10">
      <h3 className="font-bold leading-tight text-[1.8rem] mb-[1rem] text-white">Pre-buy Tokens</h3>

      <div className="text-[1rem] md:text-[1.6rem] mb-[0.8rem] md:mb-[1.6rem] w-auto">
        <p className="flex flex-col">
          <span className="font-mono leading-none mb-[0.4rem] space-x-[0.4rem] inline-flex items-baseline">
            <span className="tracking-wider text-[2.4rem] md:text-[3rem] font-semibold text-accent-500">1,250.00</span>
            <span className="uppercase text-white">{tokenSymbol}</span>
          </span>
          <span className="text-[1.2rem] text-white/80">( Your diamond hands allocation )</span>
        </p>
      </div>

      <div className="space-y-3">
        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
          <div className="flex justify-between items-center mb-3">
            <span className="text-white/70 text-sm">Pre-buy Cost:</span>
            <span className="text-accent-500 font-bold text-lg">1 MON</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-white/70 text-sm">You&apos;ll Receive:</span>
            <span className="text-white font-semibold">1,250.00 {tokenSymbol}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-white/70 text-sm">Status:</span>
            <span className="text-green-400 font-medium">Diamond Hands List</span>
          </div>
        </div>

        <HoverButton 
          className="w-full bg-accent-500 hover:bg-accent-600 text-black font-bold py-3"
          handleOnClick={handleClaim}
          disabled={isLoading || !canClaim}
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <span>Pre-buying...</span>
              <Spinner className="w-4 h-4" />
            </div>
          ) : (
            "PRE-BUY FOR 1 MON"
          )}
        </HoverButton>
      </div>
    </div>
  );

  // Pre-buy Interface - Already Pre-bought
  const PrebuyInterfaceAlreadyClaimed = () => (
    <div className="bg-primary-400 rounded-sm p-6 border border-white/10">
      <h3 className="font-bold leading-tight text-[1.8rem] mb-[1rem] text-white">Pre-buy Tokens</h3>

      <div className="text-[1rem] md:text-[1.6rem] mb-[0.8rem] md:mb-[1.6rem] w-auto">
        <div className="space-y-[0.4rem]">
          <p className="flex flex-col">
            <span className="font-mono leading-none mb-[0.4rem] space-x-[0.4rem] text-white/40 inline-flex items-baseline">
              <span className="tracking-wider text-[2.4rem] md:text-[3rem] font-semibold relative">
                <span>1,250.00</span>
                <span className="inline-block h-[4px] absolute w-full top-1/2 -translate-y-1/2 bg-white right-0"></span>
              </span>
              <span className="uppercase">{tokenSymbol}</span>
            </span>
            <span className="text-[0.8rem] md:text-[1.2rem] text-white/80">( You have already pre-bought )</span>
          </p>

          <div className="bg-white/5 border border-white/10 rounded-lg p-4 mt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-white/70 text-sm">Amount Paid:</span>
              <span className="text-accent-500 font-semibold">1 MON</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-white/70 text-sm">Tokens Received:</span>
              <span className="text-white/60">1,250.00 {tokenSymbol}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/70 text-sm">Status:</span>
              <span className="text-green-400 font-medium">Pre-buy Complete</span>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-white/70 text-sm mb-4">
              Keep maintaining your diamond hands status for future pre-buy opportunities. <span className="text-accent-500 cursor-pointer hover:underline">Learn more</span>
            </p>
            
            <HoverButton className="w-full bg-white/10 hover:bg-white/20 text-white/60 font-medium py-3 cursor-not-allowed" disabled>
              ALREADY PRE-BOUGHT
            </HoverButton>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-primary-300 border border-white/20 max-w-2xl p-8 gap-0 rounded-lg">
        {eligibilityState === "eligible" ? <PrebuyInterfaceCanClaim /> : <PrebuyInterfaceAlreadyClaimed />}
      </DialogContent>
    </Dialog>
  );
};

export default PrebuyDialog; 