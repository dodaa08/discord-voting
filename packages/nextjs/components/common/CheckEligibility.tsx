"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./Dialog";
import HoverButton from "./HoverButton";
import { Spinner } from "./Spinner";
import { usePrivy } from "@privy-io/react-auth";
import { readContract } from "@wagmi/core";
import confetti from "canvas-confetti";
import { Check, X } from "lucide-react";
import { useWriteContract } from "wagmi";
import { AirdropContractABI } from "~~/constants/abis";
import { getMerkleProof } from "~~/hooks/api-hooks";
import { useTransactor } from "~~/hooks/scaffold-eth";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";
import { tokens } from "~~/constants";
import { toast } from "react-hot-toast";
const tokenAddress = tokens[0].id;
const airdropAddress = tokens[0].airdropContract;

const CheckEligibility = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confettiShown, setConfettiShown] = useState(false);
  const [canClaim, setCanClaim] = useState(false);
  const [hasClaimed, setHasClaimed] = useState(false);
  const [merkleProof, setMerkleProof] = useState<string[]>([]);

  const { user } = usePrivy();
  const writeTx = useTransactor();
  const { writeContractAsync } = useWriteContract();

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
    setConfettiShown(true);
  };

  const handleOpen = async (open: boolean) => {
    if (!open) {
      setIsOpen(false);
      setConfettiShown(false);
      return;
    }

    try {
      setIsLoading(true);

      const address = user?.wallet?.address;

      if (!address) {
        toast(() => (
          <span className="flex flex-col gap-[0.2rem]">
            Please connect your wallet !!!
          </span>
        ), {
          duration: 1000
        });
        return;
      };

      const res = await getMerkleProof(address, tokenAddress);
      const proof = res?.merkle_proof || [];
      setMerkleProof(proof);

      const [canClaimResp, hasClaimedResp] = await Promise.all([
        readContract(wagmiConfig, {
          address: airdropAddress,
          abi: AirdropContractABI,
          functionName: "canClaim",
          args: [address, proof],
        }),
        readContract(wagmiConfig, {
          address: airdropAddress,
          abi: AirdropContractABI,
          functionName: "hasClaimed",
          args: [address],
        }),
      ]);

      const canClaimResult = canClaimResp?.[1]?.result ?? false;
      const hasClaimedResult = hasClaimedResp?.result ?? false;

      setCanClaim(canClaimResult);
      setHasClaimed(hasClaimedResult);

      if (canClaimResult && !confettiShown) {
        triggerConfetti();
      }

      setIsOpen(true);
    } catch (error) {
      console.error("Eligibility check failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!airdropAddress || !user?.wallet?.address) return;

    try {
      setIsLoading(true);
      await writeTx(() =>
        writeContractAsync({
          address: airdropAddress,
          abi: AirdropContractABI,
          functionName: "claim",
          args: [merkleProof],
        }),
      );
      setCanClaim(false);
      setHasClaimed(true);
    } catch (err) {
      console.error("Claim transaction failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const renderEligibilityContent = () => {
    if (canClaim) {
      return (
        <>
          <div className="border border-accent-500 rounded-full mx-auto grid place-content-center size-[8rem]">
            <Check className="size-[4rem] mt-[0.4rem] text-accent-500" />
          </div>
          <div className="flex flex-col items-center gap-[0.4rem]">
            <DialogTitle className="text-[2rem]">You&apos;re a Diamond Hand holder! 🎉</DialogTitle>
            <DialogDescription className="md:text-[1.4rem] leading-[150%] text-center font-semibold text-white/60">
              You qualify for the early contribution phase. You can now buy before graduation.
            </DialogDescription>
          </div>
          <HoverButton className="w-full group" handleOnClick={handleClaim}>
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
        </>
      );
    }

    if (hasClaimed) {
      return (
        <>
          <div className="border border-accent-500 rounded-full mx-auto grid place-content-center size-[8rem]">
            <Check className="size-[4rem] mt-[0.4rem] text-accent-500" />
          </div>
          <div className="flex flex-col items-center gap-[0.4rem]">
            <DialogTitle className="text-[2rem]">🎉 Airdrop already claimed!</DialogTitle>
            <DialogDescription className="md:text-[1.4rem] leading-[150%] text-center font-semibold text-white/60">
              You have already claimed your tokens. Thank you for participating!
            </DialogDescription>
          </div>
        </>
      );
    }

    return (
      <>
        <div className="border border-accent-500 rounded-full mx-auto grid place-content-center size-[8rem]">
          <X className="size-[4rem] mt-[0.4rem] text-accent-500" />
        </div>
        <div className="flex flex-col items-center gap-[0.4rem]">
          <DialogTitle className="text-[2rem]">You&apos;re not eligible yet! 🚫</DialogTitle>
          <DialogDescription className="md:text-[1.4rem] leading-[150%] text-center font-semibold text-white/60">
            To qualify for early access, buy and hold more tokens. You&apos;ll be able to join the next round once you
            meet the holding requirement.
          </DialogDescription>
        </div>
        <HoverButton disabled={true} className="md:text-[1.6rem] md:py-[1.4rem] w-full mx-auto">
          Not Eligible to Claim
        </HoverButton>
      </>
    );
  };

  return (
    <Dialog onOpenChange={handleOpen} open={isOpen}>
      <DialogTrigger asChild>
        <HoverButton disabled={isLoading}>
          <div className="flex items-center gap-[0.4rem]">
            <span>Check Eligibility</span>
            {isLoading ? <Spinner /> : <Check className="h-[2rem]" />}
          </div>
        </HoverButton>
      </DialogTrigger>
      <DialogContent className="bg-primary-800 border border-white/20 max-w-xl p-[2.4rem] gap-0 sm:rounded-sm space-y-[1.6rem]">
        {renderEligibilityContent()}
      </DialogContent>
    </Dialog>
  );
};

export default CheckEligibility;
