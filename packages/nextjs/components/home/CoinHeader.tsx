import React from "react";
import Link from "next/link";
// import WatchlistButton from "../coin/WatchlistButton";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
import { cn } from "~~/lib/utils";

interface CoinHeaderProps {
  title: string;
  tokenId: string;
  creatorId: string;
  symbol: string;
  isWatchlisted: boolean;
  age: string;
  className?: string;
}

const CoinHeader: React.FC<CoinHeaderProps> = ({
  title,
  creatorId,
  tokenId,
  symbol,
  // isWatchlisted,
  age,
  className,
}) => {
  return (
    <div className={cn("flex flex-col gap-[0.2rem] md:gap-[0.4rem] w-full flex-grow", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[0.4rem]">
          <h3 className="text-accent-500 font-bold">{title}</h3>
          <span className="text-[1rem] uppercase text-white/60">({symbol})</span>
        </div>
        <div className="text-[1rem] text-white/60">{age && <p>{age}</p>}</div>
      </div>
      {/* <WatchlistButton tokenId={tokenId} accountId={user?.wallet?.address} isWatchlisted={isWatchlisted} /> */}
      <div className="text-[0.8rem] md:text-[1.2rem] space-y-[0.4rem] text-white/60 ">
        <div className=" md:text-[1.2rem] flex sm:flex-row flex-col-reverse items-start sm:items-center justify-between gap-[0.4rem]">
          <div className="flex items-center gap-[4px]">
            <span className="font-medium text-white/60 ">Created by:</span>
            <CopyAddressToClipboard address={creatorId} />
          </div>
        </div>
        <div className="flex items-center gap-[4px]">
          <span className="font-medium">Contract:</span>
          <CopyAddressToClipboard address={tokenId} />
        </div>
      </div>
    </div>
  );
};

export default CoinHeader;
