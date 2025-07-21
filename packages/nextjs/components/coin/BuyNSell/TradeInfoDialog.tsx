"use client";

import React from "react";
import AirdropSection from "../AirdropSection";
import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
import { tokens } from "~~/constants";
import { useTokenStore } from "~~/stores/tokenStore";
import { TokenMetadata, TradeOptions } from "~~/types/types";

const TradeInfoDialog = ({
  tokenAddress,
  className,
}: {
  tradeType: TradeOptions;
  tokenAddress: `0x${string}`;
  className: string | undefined;
  isGraduated: boolean;
  poolAddress: string;
  disabled?: boolean;
}) => {
  const { setTokenAddress, setMetadata } = useTokenStore();

  const handleDialogOpen = (open: boolean) => {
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

  return (
    <Dialog onOpenChange={handleDialogOpen}>
      <DialogTrigger asChild>
        <HoverButton className={className} size="sm">
          <div>Prebuy</div>
        </HoverButton>
      </DialogTrigger>
      <DialogContent className="bg-primary-300 rounded-sm border-white/20 pt-[2.4rem] border w-[90vw] sm:w-auto min-w-[300px] mx-auto">
        <AirdropSection />
      </DialogContent>
    </Dialog>
  );
};

export default TradeInfoDialog;
