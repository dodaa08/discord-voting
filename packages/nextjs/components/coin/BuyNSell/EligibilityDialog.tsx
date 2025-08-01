"use client";

import React, { useMemo, useState } from "react";
import PrebuyDialog from "./PrebuyDialog";
import { usePrivy } from "@privy-io/react-auth";
import { useQuery } from "@tanstack/react-query";
import { useContractReads } from "wagmi";
import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
import { Spinner } from "~~/components/common/Spinner";
import { tokens } from "~~/constants";
import { AirdropContractABI } from "~~/constants/abis";
import { fetchAirdrop } from "~~/graphql/graphQlClient2";
import { useTokenStore } from "~~/stores/tokenStore";
import { TokenMetadata } from "~~/types/types";
import { Check } from "lucide-react";

const EligibilityDialog = ({
  tokenAddress,
  className,
}: {
  tradeType: any;
  tokenAddress: `0x${string}`;
  className: string | undefined;
  isGraduated: boolean;
  poolAddress: string;
  disabled?: boolean;
}) => {
  const { setTokenAddress, setMetadata } = useTokenStore();
  const { user, authenticated } = usePrivy();
  const [isFirstDialogOpen, setIsFirstDialogOpen] = useState(false);
  const [isSecondDialogOpen, setIsSecondDialogOpen] = useState(false);

  // Hardcoded mapping of token addresses to their airdrop contracts
  const getAirdropAddress = (tokenAddr: string): `0x${string}` => {
    switch (tokenAddr) {
      case "0xfd64EB341d7811eFEE1E2A7E1D9a40a4E1de9487": // FROST (TESTING)
        return "0x0fc3FdD1bcC3820F95C75e7Fddbe8513009e6466";
      case "0x0fba475e92cFEf19f7DBAda8eC2CCE4ad7BbC0D9": // CULT
        return "0xddd77e91C222e36d4bd5Ca8E78682a2172314197";
      case "0xfd64EB341d7811eFEE1E2A7E1D9a40a4E1de9487": // FROST
        return "0x0fc3FdD1bcC3820F95C75e7Fddbe8513009e6466";
      case "0x782adeA82aB44cF5985168967724B4AfAc607F60": // MOKAI
        return "0x81B428c6f2d357Cc7eDD7B7ad8821a9c846E7bC5";
      default:
        return "0x3C9CC2A582EF6962B08d090D00de3a12DDD1F20C"; // Default to CLAWNAD
    }
  };

  const airdropAddress = getAirdropAddress(tokenAddress);
  const userAddress = user?.wallet?.address || "";

  // Fetch airdrop data to check eligibility
  const {
    data: airdropData,
    isLoading: isFetchingProof,
    isError: proofError,
  } = useQuery({
    queryKey: ["airdrop", userAddress, tokenAddress],
    queryFn: () => fetchAirdrop(userAddress, tokenAddress),
    enabled:
      authenticated === true &&
      !!user?.wallet?.address &&
      userAddress.length > 0 &&
      !!tokenAddress &&
      tokenAddress.length > 0 &&
      isFirstDialogOpen,
  });

  const merkleProof = useMemo(() => airdropData?.merkleProof ?? [], [airdropData]);

  // Check if user can claim and if they have already claimed
  const { data: contractData } = useContractReads({
    contracts: [
      {
        address: airdropAddress,
        abi: AirdropContractABI,
        functionName: "canClaim",
        args: [userAddress, merkleProof],
      },
      {
        address: airdropAddress,
        abi: AirdropContractABI,
        functionName: "hasClaimed",
        args: [userAddress],
      },
    ],
    query: {
      enabled:
        !!airdropAddress &&
        authenticated === true &&
        !!user?.wallet?.address &&
        userAddress.length > 0 &&
        merkleProof.length > 0,
    },
  });

  const canClaim = contractData?.[0]?.result ?? false;
  const hasClaimed = contractData?.[1]?.result ?? false;
  const hasAirdropAllocation = merkleProof.length > 0;

  // Determine eligibility state
  const getEligibilityState = () => {
    if (!hasAirdropAllocation) {
      return "not-eligible"; // No airdrop allocation
    }
    if (hasClaimed) {
      return "already-claimed"; // Already pre-bought
    }
    if (canClaim) {
      return "eligible"; // Can pre-buy
    }
    return "not-eligible"; // Has allocation but can&apos;t claim (shouldn&apos;t happen normally)
  };

  const eligibilityState = getEligibilityState();

  const handleFirstDialogOpen = (open: boolean) => {
    setIsFirstDialogOpen(open);
    if (open) {
      setTokenAddress(tokenAddress);

      // Find the token in our centralized data
      const token = tokens.find(t => t.id === tokenAddress);

      // Create metadata from our centralized token data
      const metadata: TokenMetadata = {
        name: token?.name || "Unknown Token",
        description: token?.description || "",
        image: token?.imageUrl || "/diamondHands.png",
        tokenAddress,
        symbol: token?.symbol || "UNKNOWN",
      };

      setMetadata(metadata);
    }
  };

  const handlePrebuyClick = () => {
    setIsFirstDialogOpen(false);
    setIsSecondDialogOpen(true);
  };

  const isLoading = isFetchingProof && !proofError;

  return (
    <>
      {/* First Dialog - Eligibility Check */}
      <Dialog open={isFirstDialogOpen} onOpenChange={handleFirstDialogOpen}>
        <DialogTrigger asChild>
          <HoverButton className={className} size="sm" data-tour="check-eligibility">
            <div>Prebuy</div>
          </HoverButton>
        </DialogTrigger>
        <DialogContent className="bg-primary-300 border border-white/20 max-w-2xl p-8 gap-0 rounded-lg">
          <div className="text-center">
            <h3 className="font-bold leading-tight text-[1.8rem] mb-[2rem] text-white">Pre-buy Eligibility</h3>

            {isLoading && (
              <div className="flex flex-col items-center gap-4 py-8">
                <Spinner className="size-[2rem]" />
                <p className="text-[1.4rem] text-white/80">Checking eligibility...</p>
              </div>
            )}

            {!isLoading && !authenticated && (
              <div className="flex flex-col items-center justify-center py-12 px-4 space-y-6">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-accent-500/20 to-accent-600/20 rounded-2xl flex items-center justify-center border border-accent-500/30">
                  <div className="w-10 h-10 text-accent-500 text-2xl font-bold">🔗</div>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-semibold text-foreground">Connect Your Wallet</h3>
                  <p className="text-sm text-foreground/60 max-w-sm">
                    Please connect your wallet to check your diamond hands eligibility status
                  </p>
                </div>
              </div>
            )}

            {!isLoading && authenticated && eligibilityState === "not-eligible" && (
              <div className="text-center space-y-6 sm:space-y-8">
                {/* Not Eligible Icon */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-2xl flex items-center justify-center border"
                     style={{ background: 'linear-gradient(135deg, var(--card-background), rgba(255,255,255,0.05))', borderColor: 'var(--border-color)' }}>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 text-foreground/60 text-2xl font-bold">✕</div>
                </div>

                {/* Content */}
                <div className="space-y-3 sm:space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border"
                       style={{ backgroundColor: 'var(--card-background)', borderColor: 'var(--border-color)' }}>
                    <div className="w-2 h-2 bg-foreground/40 rounded-full"></div>
                    <span className="text-foreground/60 text-xs sm:text-sm font-medium uppercase tracking-wider">Not Eligible</span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-semibold text-white">Not a Diamond Hands Holder</h2>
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
            )}

            {!isLoading && authenticated && eligibilityState === "already-claimed" && (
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
            )}

            {!isLoading && authenticated && eligibilityState === "eligible" && (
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
                      <path d="M6,2L18,2L22,8L12,22L2,8L6,2M12,4.33L7.5,4.33L5.5,7.17L12,4.33M16.5,4.33L12,4.33L12,4.33L18.5,7.17L16.5,4.33M5.23,9.17L10.5,9.17L12,19.5L5.23,9.17M13.5,9.17L18.77,9.17L12,19.5L13.5,9.17M12,4.33L5.5,7.17L10.5,9.17L12,4.33M12,4.33L18.5,7.17L13.5,9.17L12,4.33Z" />
                    </svg>
                    {/* Sparkle effects */}
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping opacity-60"></div>
                    <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-white rounded-full animate-ping opacity-40" style={{ animationDelay: '0.5s' }}></div>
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

                  <h2 className="text-xl sm:text-2xl font-semibold text-white">Congratulations!</h2>
                  <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-md mx-auto px-4 sm:px-0">
                    You&apos;ve made it to the Diamond Hands list! You now have exclusive access to pre-buy new token launches before they go public.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="space-y-4">
                  <HoverButton
                    className="w-full bg-accent-500 hover:bg-accent-600 text-black font-semibold text-base sm:text-lg py-3 sm:py-4"
                    handleOnClick={handlePrebuyClick}
                  >
                    Pre-buy Now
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
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Second Dialog - Pre-buy Interface */}
      {(eligibilityState === "eligible" || eligibilityState === "already-claimed") && (
        <PrebuyDialog
          isOpen={isSecondDialogOpen}
          onOpenChange={setIsSecondDialogOpen}
          tokenSymbol={tokens.find(t => t.id === tokenAddress)?.symbol || "Unknown"}
          eligibilityState={eligibilityState}
          tokenAddress={tokenAddress}
          airdropAddress={airdropAddress}
        />
      )}
    </>
  );
};

export default EligibilityDialog;
