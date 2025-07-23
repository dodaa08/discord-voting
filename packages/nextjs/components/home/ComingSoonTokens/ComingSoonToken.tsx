import React from "react";
import Image from "next/image";
import Link from "next/link";
import CoinHeader from "../CoinHeader";
import CoinStatistics from "../CoinStatistics";
import { formatDistanceToNow } from "date-fns";
import EligibilityDialog from "~~/components/coin/BuyNSell/EligibilityDialog";
import HoverButton from "~~/components/common/HoverButton";
import { XIcon } from "~~/icons/socials";
import { cn, snakeToCamel } from "~~/lib/utils";
import { CultToken, TradeOptions } from "~~/types/types";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";

const ComingSoonToken = ({
  isLoading,
  className,
  token,
}: {
  isLoading: boolean;
  className?: string;
  token: CultToken;
}) => {
  const metadata = token.ipfsContent ? parseIPFSMetadata(token.ipfsContent) : null;
  const timestamp = token?.blockTimestamp
    ? formatDistanceToNow(new Date(token.blockTimestamp), { addSuffix: true })
    : "";

  return (
    <article
      className={cn(
        "relative bg-primary-400 z-0 w-[24rem] md:w-[32rem] rounded-lg p-[1.2rem] py-[1.2rem] pb-[1.6rem] border-white/10 border-[1px] hover:-translate-y-[0.8rem] transition-all duration-300 ease-[var(--ease-in-quad)] hover:border-white/40 overflow-hidden",
        isLoading && "animate-pulse h-[46rem]",
        className,
      )}
    >
      {!isLoading && (
        <>
          <div className="absolute rounded-lg inset-0 bg-primary-radial opacity-80 z-[-1]"></div>

          <span className="bg-black w-full h-[22.4rem] rounded-lg mb-[1.2rem] block relative overflow-hidden">
            <p className="bg-white text-primary-800 rounded-full absolute top-[1.2rem] right-[1.2rem] px-[1.2rem] py-[0.4rem] font-medium">
              Coming Soon
            </p>
            <Image
              src={(metadata?.imageUrl as string) || ""}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw"
              className="object-cover h-full w-full"
              alt={token.name}
            />
          </span>
          <div className="pl-[0.8rem] flex flex-col gap-[1.2rem]">
            <CoinHeader
              title={token.name}
              creatorId={token.tokenCreator}
              tokenId={token.id}
              symbol={token.symbol}
              socials={metadata?.socials}
              age={timestamp}
              isWatchlisted={false}
            />
          </div>
        </>
      )}
      <Link href="/" className="rounded-full bg-black w-fit px-[1.2rem] py-[0.4rem] ml-auto block">
        <XIcon className="w-6 h-6" />
      </Link>
    </article>
  );
};

export default ComingSoonToken;
