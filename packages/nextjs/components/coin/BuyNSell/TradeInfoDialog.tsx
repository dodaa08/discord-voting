"use client";

import React from "react";
import AirdropSection from "../AirdropSection";
import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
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
      
      // Hardcoded token metadata based on token address
      let symbol = "";
      let name = "";
      
      // Set hardcoded values based on token address
      if (tokenAddress === "0x83F6Ce3325e85f3A695FeE6Ec9e63c4C6111D5ba") {
        symbol = "CLAWNAD";
        name = "CLAWNAD";
      } else if (tokenAddress === "0xfd64EB341d7811eFEE1E2A7E1D9a40a4E1de9487") {
        symbol = "FROST";
        name = "FROST";
      } else {
        // Default fallback
        symbol = "CULT";
        name = "Cult Token";
      }
      
      const metadata: TokenMetadata = {
        name: name,
        description: "",
        image: null,
        tokenAddress,
        socials: {},
        symbol: symbol,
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
      <DialogContent className="bg-primary-300 border-white/20 pt-[2.4rem] border w-auto min-w-[300px] mx-auto">
        <AirdropSection />
      </DialogContent>
    </Dialog>
  );
};

export default TradeInfoDialog;
