"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import CoinDistribution from "../CoinDistribution";
import CoinHeader from "../CoinHeader";
import TradeInfoDialog from "~~/components/coin/BuyNSell/TradeInfoDialog";
import HoverButton from "~~/components/common/HoverButton";
import { Progress } from "~~/components/common/ProgressBar";
import { formatWeiValues } from "~~/lib/utils";
import { CultToken, TradeOptions } from "~~/types/types";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";
import { formatDistanceToNow } from "date-fns";

const MINIMUM_MARKETCAP_USD = 100000;

interface CoinCardProps {
  token: CultToken;
  rank: number;
  setIsModalOpen: (val: boolean) => void;
}

const CoinCard: React.FC<CoinCardProps> = React.memo(({ token, setIsModalOpen }) => {
  const containerRef = useRef<HTMLElement>(null);
  const [metadata, setMetadata] = useState<ReturnType<typeof parseIPFSMetadata> | null>(null);
  useEffect(() => {
    const fetchMetadata = async () => {
      if (!token?.ipfsContent?.startsWith("ipfs://")) return;

      try {
        const ipfsHash = token.ipfsContent.replace("ipfs://", "");
        const ipfsUrl = `https://ipfs.io/ipfs/${ipfsHash}`;
        const res = await fetch(ipfsUrl);

        if (res.ok) {
          const text = await res.text();
          const parsed = parseIPFSMetadata(text);
          setMetadata(parsed);
        } else {
          console.error("Failed to fetch IPFS metadata:", res.status);
        }
      } catch (err) {
        console.error("Error loading IPFS metadata:", err);
      }
    };

    fetchMetadata();
  }, [token.ipfsContent]);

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

      <div className="p-[0.8rem] md:p-[1.6rem] space-y-[0.8rem] md:space-y-[1.2rem]">
        {/* Header */}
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

        {/* Distribution + Market Cap */}
        <div className="text-[1rem] md:text-[1.2rem] flex flex-col justify-between gap-[0.8rem] items-stretch">
          <CoinDistribution
            airdropCount={token.totalAirdropRecipientCount}
            holdersCount={token.holderCount}
            top10Share={token.topHolders}
            devPercentage={10}
            tokenAddress={token.id}
            volume={token.volume}
          />
          <div className="overflow-y-hidden">
            <Link href={`/coin/${token.id}`} className="flex flex-col gap-[0.6rem] text-accent-500 mcap">
              <div className="font-bold text-[1.2rem] md:text-[1.4rem] flex justify-between">
                <span>Market Cap</span>
                <span>${formatWeiValues(token.marketCap)}</span>
              </div>
              <Progress value={progress} className="w-full" />
            </Link>
          </div>
        </div>

        {/* Buttons */}
        <div className="gap-[0.4rem] flex justify-end">
          <HoverButton isLink size="sm" variant="outline" href={`/coin/${token.id}`}>
            View Details
          </HoverButton>
          <HoverButton onClick={() => setIsModalOpen(true)} isLink size="sm" variant="outline">
            Buy
          </HoverButton>
          <TradeInfoDialog
            ipfsContent={token.ipfsContent}
            className="w-full"
            tradeType={TradeOptions.BUY}
            tokenAddress={token.id}
            isGraduated={token.isGraduated}
            poolAddress={token.poolAddress}
          />
        </div>
      </div>
    </article>
  );
});

const LoadingCard = () => (
  <div className="w-full h-[19.4rem] rounded-sm bg-primary-500 animate-pulse border-white/10 border-[1px]" />
);

CoinCard.displayName = "CoinCard";

export default CoinCard;
