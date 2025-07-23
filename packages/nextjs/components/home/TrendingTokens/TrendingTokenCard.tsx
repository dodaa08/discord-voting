import React from "react";
import Image from "next/image";
import Link from "next/link";
import CoinHeader from "../CoinHeader";
import CoinStatistics from "../CoinStatistics";
import { formatDistanceToNow } from "date-fns";
import EligibilityDialog from "~~/components/coin/BuyNSell/EligibilityDialog";
import HoverButton from "~~/components/common/HoverButton";
import { cn } from "~~/lib/utils";
import { CultToken, TradeOptions } from "~~/types/types";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";

const TrendingTokenCard = ({
  isLoading,
  className,
  token,
}: {
  isLoading: boolean;
  className?: string;
  token: CultToken;
}) => {
  const metadata = token.ipfsContent ? parseIPFSMetadata(token.ipfsContent) : null;
  const blockTimeStamp = token?.blockTimestamp
    ? formatDistanceToNow(new Date(token.blockTimestamp), { addSuffix: true })
    : "";

  return (
    <article
      className={cn(
        "relative bg-primary-400 z-0 w-[24rem] md:w-[32rem] rounded-lg p-[0.8rem] md:p-[1.2rem] py-[0.8rem] md:py-[1.2rem] pb-[1.6rem] border-white/10 border-[1px] transition-transform hover:scale-105 ",
        isLoading && "animate-pulse h-[46rem]",
        className,
      )}
    >
      {!isLoading && (
        <>
          <div className="absolute rounded-lg inset-0 bg-primary-radial opacity-80 z-[-1]"></div>

          <Link
            className="h-[22rem] inline-block relative w-full rounded-lg overflow-hidden mb-[0.8rem]"
            href={`/coin/${token.id}`}
          >
            <Image
              src={(metadata?.imageUrl as string) || "https://picsum.photos/200"}
              alt={token.name}
              width={300}
              height={300}
              className="absolute w-full h-full inset-0 object-cover"
            />
            {/* <span className="bg-black w-full h-[22.4rem] rounded-lg mb-[1.2rem] block"></span> */}
          </Link>
          <div className="pl-[0.4rem] md:pl-[0.8rem] flex flex-col gap-[1.2rem]">
            <CoinHeader
              title={token.name}
              creatorId={token.tokenCreator}
              tokenId={token.id}
              symbol={token.symbol}
              // socials prop removed
              age={blockTimeStamp}
              isWatchlisted={token.isWatchlisted}
            />
            <CoinStatistics
              className="flex flex-col gap-[0.4rem]"
              mcap={token.marketCap}
              vol={token.volume}
              tx={{ buys: token.buyTxCount24h, sells: token.sellTxCount24h }}
              tokenAddress={token.id}
            />

            <div className="flex items-center justify-between font-semibold text-accent-500 text-[1.4rem] md:text-[2.4rem]">
              <p>{token.bondingCurvePercentage}%</p>
              <div className="space-x-[0.4rem]">
                <EligibilityDialog 
                  tradeType={TradeOptions.BUY} 
                  tokenAddress={token.id} 
                  isGraduated={token.isGraduated}
                  poolAddress={token.poolAddress}
                  className="w-auto"
                />
                <HoverButton isLink size="sm" variant="outline" href={`/coin/${token.id}`}>
                  View Details
                </HoverButton>
              </div>
            </div>
          </div>
        </>
      )}
    </article>
  );
};

export default TrendingTokenCard;
