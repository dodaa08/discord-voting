"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "./Dialog";
import HoverButton from "./HoverButton";
import { Spinner } from "./Spinner";
import { usePrivy } from "@privy-io/react-auth";
import { readContract } from "@wagmi/core";
import confetti from "canvas-confetti";
import { Check, X } from "lucide-react";
import { toast } from "react-hot-toast";

import { tokens } from "~~/constants";
import { AirdropContractABI } from "~~/constants/abis";
import { getMerkleProof } from "~~/hooks/api-hooks";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";

// Currently using CLAWNAD for eligibility checks
// Token: 0x83F6Ce3325e85f3A695FeE6Ec9e63c4C6111D5ba
// Airdrop: 0x3C9CC2A582EF6962B08d090D00de3a12DDD1F20C
const tokenAddress = tokens[0].id; // CLAWNAD
const airdropAddress = tokens[0].airdropContract;

const CheckEligibility = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [confettiShown, setConfettiShown] = useState(false);
  const [canClaim, setCanClaim] = useState(false);
  const [hasClaimed, setHasClaimed] = useState(false);
  const [merkleProof, setMerkleProof] = useState<string[]>([]);

  const { user } = usePrivy();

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
        toast(() => <span className="flex flex-col gap-[0.2rem]">Please connect your wallet !!!</span>, {
          duration: 1000,
        });
        return;
      }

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

      // Extract the correct results from the response
      // The canClaim function returns a boolean directly
      const canClaimResult = canClaimResp === true;
      const hasClaimedResult = hasClaimedResp === true;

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



  const renderEligibilityContent = () => {
    if (canClaim) {
      return (
        <div className="text-center space-y-6 sm:space-y-8">
          {/* Success Icon */}
          <div className="relative">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-accent-500 to-accent-600 rounded-2xl flex items-center justify-center shadow-lg shadow-accent-500/20">
              <Check className="w-10 h-10 sm:w-12 sm:h-12 text-black" />
            </div>
            <div className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 w-6 h-6 sm:w-8 sm:h-8 bg-green-500 rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
            </div>
          </div>

          {/* Content */}
          <div className="space-y-3 sm:space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent-500/10 border border-accent-500/30 rounded-full">
              <div className="w-2 h-2 bg-accent-500 rounded-full animate-pulse"></div>
              <span className="text-accent-500 text-xs sm:text-sm font-medium uppercase tracking-wider">Diamond Hands</span>
            </div>
            
            <h2 className="text-xl sm:text-2xl font-semibold text-white">Congratulations!</h2>
            <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
              You&apos;ve made it to the Diamond Hands list! You now have exclusive access to pre-buy new token launches before they go public.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-4">
            <a href="/" className="block">
              <HoverButton className="w-full bg-accent-500 hover:bg-accent-600 text-black font-semibold text-base sm:text-lg py-3 sm:py-4">
                Browse Available Tokens
              </HoverButton>
            </a>
            
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm text-white/50">
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 bg-accent-500 rounded-full"></div>
                <span>Exclusive access</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 bg-accent-500 rounded-full"></div>
                <span>Early pricing</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 bg-accent-500 rounded-full"></div>
                <span>Priority allocation</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (hasClaimed) {
      return (
        <div className="text-center space-y-6 sm:space-y-8">
          {/* Success Icon */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/20">
            <Check className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
          </div>

          {/* Content */}
          <div className="space-y-3 sm:space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/30 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-green-400 text-xs sm:text-sm font-medium uppercase tracking-wider">Pre-bought</span>
            </div>
            
            <h2 className="text-xl sm:text-2xl font-semibold text-white">Already Pre-bought</h2>
            <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
              You have already used your diamond hand status to pre-buy the current token. Keep maintaining your reputation through strategic trading to stay eligible for future launches.
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <a href="/" className="block">
              <HoverButton className="w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white text-base sm:text-lg py-3 sm:py-4">
                Browse Available Tokens
              </HoverButton>
            </a>
            <p className="text-white/50 text-xs sm:text-sm px-4 sm:px-0">
              Visit the homepage to see other pre-buy opportunities
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="text-center space-y-6 sm:space-y-8">
        {/* Not Eligible Icon */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-white/10 to-white/5 rounded-2xl flex items-center justify-center border border-white/20">
          <X className="w-10 h-10 sm:w-12 sm:h-12 text-white/60" />
        </div>

        {/* Content */}
        <div className="space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/20 rounded-full">
            <div className="w-2 h-2 bg-white/40 rounded-full"></div>
            <span className="text-white/60 text-xs sm:text-sm font-medium uppercase tracking-wider">Not Eligible</span>
          </div>
          
          <h2 className="text-xl sm:text-2xl font-semibold text-white">Not a Diamond Hands Holder Yet</h2>
          <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
            You haven&apos;t reached diamond hands status yet. Build your reputation through strategic trading to unlock exclusive pre-buy access.
          </p>
        </div>

        {/* Action Steps */}
        <div className="space-y-4 sm:space-y-6">
          <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4 sm:p-6 space-y-3 sm:space-y-4">
            <h3 className="text-white font-medium text-base sm:text-lg">How to Become a Diamond Hands Holder:</h3>
            <div className="space-y-2 sm:space-y-3 text-left">
              <div className="flex items-start gap-2 sm:gap-3">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-accent-500 text-xs font-bold">1</span>
                </div>
                <p className="text-white/70 text-xs sm:text-sm">Buy tokens launched on CULT</p>
              </div>
              <div className="flex items-start gap-2 sm:gap-3">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-accent-500 text-xs font-bold">2</span>
                </div>
                <p className="text-white/70 text-xs sm:text-sm">Hold positions for extended periods</p>
              </div>
              <div className="flex items-start gap-2 sm:gap-3">
                <div className="w-5 h-5 sm:w-6 sm:h-6 bg-accent-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-accent-500 text-xs font-bold">3</span>
                </div>
                <p className="text-white/70 text-xs sm:text-sm">Build your reputation score through consistent trading</p>
              </div>
            </div>
          </div>

          <a href="/guide" className="block">
            <HoverButton className="w-full bg-accent-500 hover:bg-accent-600 text-black font-semibold text-sm sm:text-base py-3 sm:py-4 px-4">
              Learn How to Become Diamond Hands
            </HoverButton>
          </a>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <button
          disabled={isLoading}
          data-tour="check-eligibility"
          className={`flex items-center gap-[0.6rem] sm:gap-[0.8rem] bg-accent-500/10 hover:bg-accent-500/20 border border-accent-500/30 hover:border-accent-500/50 text-accent-400 hover:text-accent-300 rounded-xl px-[1rem] sm:px-[1.4rem] py-[0.6rem] sm:py-[0.8rem] font-medium text-[0.8rem] sm:text-[1rem] transition-all duration-200 backdrop-blur-sm shadow-lg ${
            isLoading ? "opacity-70 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          <div className="flex items-center gap-[0.4rem] sm:gap-[0.6rem]">
            <span>Check Eligibility</span>
            {isLoading ? (
              <Spinner className="w-[1.2rem] h-[1.2rem] sm:w-[1.4rem] sm:h-[1.4rem]" />
            ) : (
              <Check className="w-[1.2rem] h-[1.2rem] sm:w-[1.4rem] sm:h-[1.4rem]" />
            )}
          </div>
        </button>
      </DialogTrigger>
      <DialogContent className="bg-primary-300 border border-white/20 max-w-2xl p-8 gap-0 rounded-lg">
        {renderEligibilityContent()}
      </DialogContent>
    </Dialog>
  );
};

export default CheckEligibility;
