"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
// import ProgressBar from "../../common/ProgressBar";
import CoinDistribution from "../CoinDistribution";
import CoinHeader from "../CoinHeader";
import CoinStatistics from "../CoinStatistics";
import { formatDistanceToNow } from "date-fns";
import gsap from "gsap";
import TradeInfoDialog from "~~/components/coin/BuyNSell/TradeInfoDialog";
import HoverButton from "~~/components/common/HoverButton";
import { Progress } from "~~/components/common/ProgressBar";
import { formatWeiValues } from "~~/lib/utils";

import { CultToken, TradeOptions } from "~~/types/types";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";

const MINIMUM_MARKETCAP_USD = 100000;

interface CoinCardProps {
  token: CultToken;
  rank: number;
  setIsModalOpen: (val: boolean) => void;
}

const CoinCard: React.FC<CoinCardProps> = React.memo(({ token, setIsModalOpen }) => {
  const containerRef = useRef<HTMLElement>(null);
  const metadata = token.ipfsContent ? parseIPFSMetadata(token.ipfsContent) : null;
  console.log(metadata,"metadata")
  const blockTimeStamp = token?.blockTimestamp
    ? formatDistanceToNow(new Date(token.blockTimestamp), { addSuffix: true })
    : "";

  if (!metadata) {
    return <LoadingCard />;
  }

  const progress = Math.min((Number(token.marketCap) / MINIMUM_MARKETCAP_USD) * 100, 100);
  const formattedCurrentMarketCap = Number(token.marketCap).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return (
    <article
      className="bg-primary-400 relative z-0 rounded-sm border-white/10 border-[1px] hover:border-white group"
      ref={containerRef}
    >
      {/* Radial Background */}
      <div className="absolute h-full w-full bg-primary-radial z-[-1] rounded-sm"></div>

      {/* Coin Header */}
      <div className="p-[0.8rem] md:p-[1.6rem] space-y-[0.8rem] md:space-y-[1.2rem]">
        <div className="flex items-start gap-[0.8rem] ">
          <Link className="relative overflow-hidden rounded-sm inline-block" href={`/coin/${token.id}`}>
            <Image
              width={70}
              height={70}
              src={(metadata.imageUrl as string) || ""}
              alt=""
              className="bg-black w-[6rem] h-[6rem] sm:w-[7rem] sm:h-[7rem] object-cover group-hover:scale-110 duration-300 transition-transform"
            />
          </Link>
          <CoinHeader
            title={token.name}
            symbol={token.symbol}
            tokenId={token.id}
            creatorId={token.tokenCreator}
            socials={metadata.socials}
            age={blockTimeStamp}
            isWatchlisted={token.isWatchlisted}
          />
        </div>

        {/* Coin Distribution */}
        <div className="text-[1rem] md:text-[1.2rem] flex flex-col justify-between gap-[0.8rem] items-stretch">
          {/* <CoinDistribution
            airdropCount={token.totalAirdropRecipientCount}
            holdersCount={token.holderCount}
            top10Share={token.topHolders}
            devPercentage={10}
            tokenAddress={token.id}
            volume={token.volume}
          /> */}
          {/* Market cap */}
          <div className="overflow-y-hidden">
            <Link href={`/coin/${token.id}`} className="flex flex-col gap-[0.6rem] text-accent-500 mcap">
              <div className="font-bold text-[1.2rem] md:text-[1.4rem] flex justify-between">
                <span>Market Cap</span>
                <span>${formatWeiValues(token.marketCap)}</span>
              </div>
              <Progress value={50} className="w-full" />
            </Link>
          </div>
        </div>
        {/* Buy Button */}
        <div className="gap-[0.4rem] flex justify-end">
          <HoverButton isLink size="sm" variant="outline">
            View Details
          </HoverButton>
          <HoverButton isLink size="sm" variant="outline">
            Claim
          </HoverButton>
          <HoverButton onClick={() => setIsModalOpen(true)} isLink size="sm" variant="outline">
            Buy
          </HoverButton>
          {/* <TradeInfoDialog
            ipfsContent={token.ipfsContent}
            className="w-full"
            tradeType={TradeOptions.BUY}
            tokenAddress={token.id}
            isGraduated={token.isGraduated}
            poolAddress={token.poolAddress}
          /> */}
        </div>
      </div>
    </article>
  );
});

const LoadingCard = () => (
  <div className="w-full h-[19.4rem] rounded-sm bg-primary-500 animate-pulse border-white/10 border-[1px]" />
);

const ErrorCard = ({ error, tokenAddress }: { error: string; tokenAddress: string }) => (
  <div className="rounded-xl bg-[#1F1D2B] border border-[#2A293580] overflow-hidden h-64">
    <div className="h-full flex flex-col items-center justify-center gap-4 p-5">
      <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-red-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <p className="text-red-500 font-medium text-center">Error: {error}</p>
      <p className="text-[#787689] text-xs text-center">{tokenAddress}</p>
    </div>
  </div>
);

CoinCard.displayName = "CoinCard";

export default CoinCard;