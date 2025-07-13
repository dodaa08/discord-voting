"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import CoinHeader from "../CoinHeader";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "~~/components/AuthProvider";
import TradeInfoDialog from "~~/components/coin/BuyNSell/TradeInfoDialog";
import HoverButton from "~~/components/common/HoverButton";
import { Progress } from "~~/components/common/ProgressBar";
import { Tooltip, TooltipContent, TooltipTrigger } from "~~/components/common/ToolTip";
import { Button } from "~~/components/common/button";
import { cn, formatWeiValues } from "~~/lib/utils";
import { TradeOptions } from "~~/types/types";

const MINIMUM_MARKETCAP_USD = 100000;

// Dummy metadata
const dummyMetadata = {
  imageUrl: "https://via.placeholder.com/150",
  socials: {
    twitter: "https://twitter.com/example",
    website: "https://example.com",
  },
};

const dummyToken = {
  id: "0x4ED2eD175D452CDC8C0812F51D153a4419546bf5",
  name: "AWS",
  symbol: "AWS",
  tokenCreator: "0x74d8dF0c2b9EDdFB23a15099BbcD0a35b80BaF90",
  ipfsContent: {
    name: "salmonad",
    symbol: "SAL",
    description: "",
    imageUrl: "ipfs://QmcyU4KWgs28bBCykUzFgGqkwH59vb7dzqCDjgC7E3Zs32",
    socials: {
      twitter: "x.com/monadverse",
    },
  },
  blockTimestamp: "2025-05-18T20:04:40Z",
  isWatchlisted: false,
  marketCap: "1144040411960004200",
  isGraduated: false,
  poolAddress: "0x0b4a90C46a2a8dF75338A4adb3f240dBF0De0a2b",
};


const CoinCard = ({ className, setIsModalOpen }: { className?: string, setIsModalOpen: (val: boolean) => void }) => {
  const containerRef = useRef<HTMLElement>(null);

  const blockTimeStamp = dummyToken.blockTimestamp
    ? formatDistanceToNow(new Date(dummyToken.blockTimestamp), { addSuffix: true })
    : "";

  const progress = Math.min((Number(dummyToken.marketCap) / MINIMUM_MARKETCAP_USD) * 100, 100);

  const { isEligible } = useAuth();

  return (
    <article
      className={cn(
        "bg-primary-400 relative z-0 rounded-sm border-white/10 border-[1px] hover:border-white group",
        className,
      )}
      ref={containerRef}
    >
      <div className="absolute h-full w-full bg-primary-radial z-[-1] rounded-sm"></div>

      <div className="p-[0.8rem] md:p-[1.6rem] space-y-[0.8rem] md:space-y-[1.2rem]">
        <div className="flex items-start gap-[0.8rem]">
          <Link className="relative overflow-hidden rounded-sm inline-block" href={`/coin/${dummyToken.id}`}>
            <Image
              width={70}
              height={70}
              src={dummyMetadata.imageUrl}
              alt="Token Logo"
              className="bg-black w-[6rem] h-[6rem] sm:w-[7rem] sm:h-[7rem] object-cover group-hover:scale-110 duration-300 transition-transform"
            />
          </Link>
          <CoinHeader
            title={dummyToken.name}
            symbol={dummyToken.symbol}
            tokenId={dummyToken.id}
            creatorId={dummyToken.tokenCreator}
            socials={dummyMetadata.socials}
            age={blockTimeStamp}
            isWatchlisted={dummyToken.isWatchlisted}
          />
        </div>

        <div className="text-[1rem] md:text-[1.2rem] flex flex-col justify-between gap-[0.8rem] items-stretch">
          <div className="overflow-y-hidden">
            <Link href={`/coin/${dummyToken.id}`} className="flex flex-col gap-[0.6rem] text-accent-500 mcap">
              <div className="font-bold text-[1.2rem] md:text-[1.4rem] flex justify-between">
                <span>Market Cap</span>
                <span>${formatWeiValues(dummyToken.marketCap)}</span>
              </div>
              <Progress value={progress} className="w-full" />
            </Link>
          </div>
        </div>

        <div className="gap-[0.8rem] flex justify-end">
          {false ? (
            <Tooltip>
              <TooltipTrigger>
                <Button variant="outline" size="sm" disabled={isEligible}>
                  Trade
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                💡 You’re not eligible to buy yet. Hold enough tokens to become a Diamond Hand and qualify for early
                contribution.
              </TooltipContent>
            </Tooltip>
          ) : (
            <HoverButton onClick={()=>setIsModalOpen(true)} size="sm" variant="outline">
              Trade
            </HoverButton>
          )}
          <TradeInfoDialog
            ipfsContent={dummyToken.ipfsContent}
            className="w-full"
            disabled={!isEligible || !dummyToken.isGraduated}
            tradeType={TradeOptions.BUY}
            tokenAddress={dummyToken.id}
            isGraduated={dummyToken.isGraduated}
            poolAddress={dummyToken.poolAddress}
          />
        </div>
      </div>
    </article>
  );
};

CoinCard.displayName = "CoinCard";

export default CoinCard;
