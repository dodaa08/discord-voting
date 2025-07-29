"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
import { Spinner } from "~~/components/common/Spinner";
import { usePrivy } from "@privy-io/react-auth";
import { useWriteContract, useContractReads } from "wagmi";
import { readContract } from "wagmi/actions";
import { parseEther, formatEther } from "viem";
import { AirdropContractABI } from "~~/constants/abis";
import { useTransactor } from "~~/hooks/scaffold-eth";
import { fetchAirdrop } from "~~/graphql/graphQlClient2";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";
import { toast } from "react-hot-toast";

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
  const [tokenAmount, setTokenAmount] = useState<string>("0");
  const [isSuccess, setIsSuccess] = useState(false);

  const router = useRouter();
  const writeTx = useTransactor();
  const { writeContractAsync } = useWriteContract();

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.wallet?.address || !tokenAddress || !airdropAddress) return;

      try {
        const proofRes = await fetchAirdrop(user?.wallet?.address, tokenAddress);
        setMerkleProof(proofRes?.merkleProof || []);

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
        functionName: "totalAirdropAmount",
      },
      {
        address: airdropAddress,
        abi: AirdropContractABI,
        functionName: "totalAirdropRecipientCount",
      },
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

  // Calculate individual claim amount: totalAirdropAmount / totalAirdropRecipientCount
  const rawClaimAmount =
    onchainData?.[0]?.result && onchainData?.[1]?.result
      ? Number(formatEther(BigInt(onchainData[0].result.toString()))) / Number(onchainData[1].result.toString())
      : 0;

  // Format number with commas for thousands and fixed 2 decimal places
  const calculatedTokenAmount = rawClaimAmount
    ? new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(rawClaimAmount)
    : "0.00";

  const canClaim = onchainData?.[2]?.result ?? false;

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
        toast.error("You are not eligible to claim.");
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

      // Show success state
      setIsSuccess(true);
      
      // Show success toast
      toast.success(`Successfully pre-bought ${calculatedTokenAmount} ${tokenSymbol}!`);
      
      // Redirect to homepage after a short delay
      setTimeout(() => {
        onOpenChange(false);
        router.push("/");
      }, 2000);

    } catch (err) {
      console.error("Claim transaction failed:", err);
      toast.error("Pre-buy transaction failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-buy Interface - Can Pre-buy
  const PrebuyInterfaceCanClaim = () => {
    const formattedAmount = calculatedTokenAmount;

    // Show success state after successful pre-buy
    if (isSuccess) {
      return (
        <div className="text-center space-y-6 sm:space-y-8">
          {/* Success Icon */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/20">
            <svg className="w-10 h-10 sm:w-12 sm:h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          {/* Content */}
          <div className="space-y-3 sm:space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/30 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-400 text-xs sm:text-sm font-medium uppercase tracking-wider">Success</span>
            </div>
            
            <h2 className="text-xl sm:text-2xl font-semibold text-white">Pre-buy Successful!</h2>
            <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
              You have successfully pre-bought {formattedAmount} {tokenSymbol}. Redirecting you to the homepage...
            </p>
            
            <div className="flex items-center justify-center gap-2 text-white/60">
              <Spinner className="w-4 h-4" />
              <span className="text-sm">Redirecting...</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="text-center space-y-6 sm:space-y-8">
        {/* Success Icon - Improved Diamond Design */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-accent-500 to-accent-600 rounded-2xl flex items-center justify-center shadow-lg shadow-accent-500/20 relative overflow-hidden">
          {/* Diamond Shape */}
          <div className="relative">
            <svg 
              className="w-10 h-10 sm:w-12 sm:h-12 text-black" 
              viewBox="0 0 24 24" 
              fill="currentColor"
            >
              <path d="M6,2L18,2L22,8L12,22L2,8L6,2M12,4.33L7.5,4.33L5.5,7.17L12,4.33M16.5,4.33L12,4.33L12,4.33L18.5,7.17L16.5,4.33M5.23,9.17L10.5,9.17L12,19.5L5.23,9.17M13.5,9.17L18.77,9.17L12,19.5L13.5,9.17M12,4.33L5.5,7.17L10.5,9.17L12,4.33M12,4.33L18.5,7.17L13.5,9.17L12,4.33Z"/>
            </svg>
            {/* Sparkle effects */}
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping opacity-60"></div>
            <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-white rounded-full animate-ping opacity-40" style={{animationDelay: '0.5s'}}></div>
          </div>
          
          {/* Shine effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-full group-hover:translate-x-[-200%] transition-transform duration-1000"></div>
        </div>

        {/* Content */}
        <div className="space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent-500/10 border border-accent-500/30 rounded-full">
            <div className="w-2 h-2 bg-accent-500 rounded-full animate-pulse"></div>
            <span className="text-accent-500 text-xs sm:text-sm font-medium uppercase tracking-wider">Diamond Hands</span>
          </div>
          
          <h2 className="text-xl sm:text-2xl font-semibold text-white">Pre-buy Tokens</h2>
          
          {/* Token Amount Display */}
          <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4 sm:p-6 space-y-3">
            <div className="text-center">
              <div className="font-mono text-2xl sm:text-3xl font-bold text-accent-500 mb-1">
                {formattedAmount}
              </div>
              <div className="text-white/80 text-sm uppercase tracking-wider">
                {tokenSymbol}
              </div>
              <div className="text-white/60 text-xs mt-1">
                ( Your diamond hands allocation )
              </div>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-white/70">Pre-buy Cost:</span>
                <span className="text-accent-500 font-bold">1 MON</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">You'll Receive:</span>
                <span className="text-white font-semibold">{formattedAmount} {tokenSymbol}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">Status:</span>
                <span className="text-green-400 font-medium">Diamond Hands List</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="space-y-4">
          <HoverButton 
            className="w-full bg-accent-500 hover:bg-accent-600 text-black font-bold text-base sm:text-lg py-3 sm:py-4"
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
  };

  // Pre-buy Interface - Already Pre-bought
  const PrebuyInterfaceAlreadyClaimed = () => {
    const formattedAmount = calculatedTokenAmount;

    return (
      <div className="text-center space-y-6 sm:space-y-8">
        {/* Success Icon */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/20">
          <div className="w-10 h-10 sm:w-12 sm:h-12 text-white text-2xl font-bold">✓</div>
        </div>

        {/* Content */}
        <div className="space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/30 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-green-400 text-xs sm:text-sm font-medium uppercase tracking-wider">Pre-bought</span>
          </div>
          
          <h2 className="text-xl sm:text-2xl font-semibold text-white">Already Pre-bought</h2>
          
          {/* Token Amount Display */}
          <div className="bg-white/[0.02] border border-white/10 rounded-lg p-4 sm:p-6 space-y-3">
            <div className="text-center">
              <div className="font-mono text-2xl sm:text-3xl font-bold text-white/60 mb-1 relative">
                <span>{formattedAmount}</span>
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="w-full h-0.5 bg-white/40"></span>
                </span>
              </div>
              <div className="text-white/60 text-sm uppercase tracking-wider">
                {tokenSymbol}
              </div>
              <div className="text-white/50 text-xs mt-1">
                ( You have already pre-bought )
              </div>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-white/70">Amount Paid:</span>
                <span className="text-accent-500 font-semibold">1 MON</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">Tokens Received:</span>
                <span className="text-white/60">{formattedAmount} {tokenSymbol}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">Status:</span>
                <span className="text-green-400 font-medium">Pre-buy Complete</span>
              </div>
            </div>
          </div>
          
          <p className="text-white/70 text-sm leading-relaxed max-w-md mx-auto px-4 sm:px-0">
            You have already used your diamond hand status to pre-buy this token. Keep maintaining your reputation through strategic trading to stay eligible for future launches.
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
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-primary-300 border border-white/20 max-w-2xl p-8 gap-0 rounded-lg">
        <div className="text-center">
          <h3 className="font-bold leading-tight text-[1.8rem] mb-[2rem] text-white">Pre-buy Eligibility</h3>
          {eligibilityState === "eligible" ? <PrebuyInterfaceCanClaim /> : <PrebuyInterfaceAlreadyClaimed />}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PrebuyDialog; 