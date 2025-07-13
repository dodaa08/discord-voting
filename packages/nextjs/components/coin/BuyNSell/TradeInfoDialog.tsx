"use client";

import React, { useEffect } from "react";
import TradeInfo from "~~/components/coin/BuyNSell";
import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
import { Tooltip, TooltipContent, TooltipTrigger } from "~~/components/common/ToolTip";
import { useTokenStore } from "~~/stores/tokenStore";
import { TokenMetadata, TradeOptions } from "~~/types/types";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";

const TradeInfoDialog = ({
  tradeType,
  tokenAddress,
  ipfsContent,
  className,
  isGraduated,
  poolAddress,
  disabled,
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
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger>
            <HoverButton disabled={disabled} className={className} size="sm">
              <div>{tradeType === TradeOptions.BUY ? "Buy" : "Sell"}</div>
            </HoverButton>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>
          💡 Trading is locked until this token graduates. Check back once the graduation timer ends to enable trading.
        </TooltipContent>
      </Tooltip>
      <DialogContent className="bg-primary-300 border-white/20 pt-[2.4rem] border">
        <TradeInfo tradeType={tradeType} isGraduated={isGraduated} poolAddress={poolAddress} />
      </DialogContent>
    </Dialog>
  );
};

export default TradeInfoDialog;
