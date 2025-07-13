"use client";

import React, { useEffect } from "react";

import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";

import { useTokenStore } from "~~/stores/tokenStore";
import { TokenMetadata, TradeOptions } from "~~/types/types";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";
import AirdropSection from "../AirdropSection";
const TradeInfoDialog = ({
  tokenAddress,
  ipfsContent,
  className,

}: {
  tradeType: TradeOptions;
  tokenAddress: `0x${string}`;
  ipfsContent: string | undefined;
  className: string | undefined;
  isGraduated: boolean;
  poolAddress: string;
  disabled: boolean;
}) => {
  const { setTokenAddress, setMetadata } = useTokenStore();

  useEffect(() => {
    setTokenAddress(tokenAddress);
    const ipfsMetadata = ipfsContent ? parseIPFSMetadata(ipfsContent) : null;
    const metadata: TokenMetadata = {
      name: ipfsMetadata?.name || "",
      description: ipfsMetadata?.description || "",
      image: ipfsMetadata?.imageUrl || "",
      tokenAddress,
      socials: ipfsMetadata?.socials,
      symbol: ipfsMetadata?.symbol || "", // Add symbol to metadata for consistency
    };

    setMetadata(metadata);
  }, [setTokenAddress, tokenAddress, ipfsContent, setMetadata]);

  return (
    <Dialog>
          <DialogTrigger>
            <HoverButton className={className} size="sm">
              <div>Claim</div>
            </HoverButton>
          </DialogTrigger>
      <DialogContent className="bg-primary-300 border-white/20 pt-[2.4rem] border">
       <AirdropSection/>
      </DialogContent>
    </Dialog>
  );
};

export default TradeInfoDialog;
