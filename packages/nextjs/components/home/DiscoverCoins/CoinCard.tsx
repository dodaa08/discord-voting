"use client";

import React, { useRef } from "react";
import Image from "next/image";
import CoinHeader from "../CoinHeader";
import { formatDistanceToNow } from "date-fns";
import TradeInfo from "~~/components/coin/BuyNSell";
import TradeInfoDialog from "~~/components/coin/BuyNSell/TradeInfoDialog";
import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
import { Progress } from "~~/components/common/ProgressBar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~~/components/common/Tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "~~/components/common/ToolTip";
import { Button } from "~~/components/common/button";
import { cn, formatWeiValues } from "~~/lib/utils";
import { TradeOptions } from "~~/types/types";

const MINIMUM_MARKETCAP_USD = 100000;
const dummyMetadata = {
  imageUrl: "/diamondHands.png",
  socials: {
    twitter: "https://twitter.com/example",
    website: "https://example.com",
  },
};

const CoinCard = ({ className, token }: { className?: string }) => {
  const containerRef = useRef<HTMLElement>(null);

  const blockTimeStamp = token.blockTimestamp
    ? formatDistanceToNow(new Date(token.blockTimestamp), { addSuffix: true })
    : "";

  const progress = Math.min((Number(token.marketCap) / MINIMUM_MARKETCAP_USD) * 100, 100);

  return (
    <article
      className={cn(
        "bg-primary-400 relative z-0 rounded-sm border-white/10 border-[1px] hover:border-white group",
        className,
      )}
      ref={containerRef}
    >
      <div className="absolute h-full w-full bg-primary-radial z-[-1] rounded-sm"></div>

      <div className="p-[1.2rem] space-y-[0.8rem] md:space-y-[0.8rem]">
        <div className="flex flex-col items-start gap-[0.8rem]">
          <Image
            width={280}
            height={280}
            src={dummyMetadata.imageUrl}
            alt="Token Logo"
            className="bg-black w-full object-contain  duration-300 transition-transform rounded-sm"
          />
          <CoinHeader
            title={token.name}
            symbol={token.symbol}
            tokenId={token.id}
            creatorId={token.tokenCreator}
            socials={dummyMetadata.socials}
            age={blockTimeStamp}
            isWatchlisted={token.isWatchlisted}
          />
        </div>

        <div className="text-[1rem] md:text-[1.2rem] flex flex-col justify-between gap-[0.8rem] items-stretch">
          <div className="overflow-y-hidden">
            <div className="flex flex-col gap-[0.6rem] text-accent-500 mcap">
              <div className="font-bold text-[1.2rem] md:text-[1.4rem] flex justify-between">
                <span>Market Cap</span>
                <span>${formatWeiValues(token.marketCap)}</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          </div>
        </div>

        <div className="gap-[0.8rem] grid grid-cols-[repeat(3,auto)] justify-end">
          <Dialog>
            <DialogTrigger asChild>
              <HoverButton size="sm" variant="secondary">
                Chart
              </HoverButton>
            </DialogTrigger>
            <DialogContent className="border-white/20 max-w-[1400px] max-h-[800px] w-[60vw] h-[60vw] p-0 overflow-hidden">
              <iframe
                height="100%"
                width="100%"
                id="geckoterminal-embed"
                title="GeckoTerminal Embed"
                src="https://www.geckoterminal.com/solana/pools/4PoAsh3VoSGDBps6Nxpfs3XNscqf7kLaYQb1dxK4f8SA?embed=1&info=1&swaps=0&grayscale=0&light_chart=0&chart_type=price&resolution=15m"
                allow="clipboard-write"
              ></iframe>
            </DialogContent>
          </Dialog>
          {!token.isGraduated ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm">
                  Trade
                </Button>
              </TooltipTrigger>
              <TooltipContent>💡 Token is not graduated yet !!!</TooltipContent>
            </Tooltip>
          ) : (
            <Dialog>
              <DialogTrigger asChild>
                <HoverButton size="sm" variant="outline">
                  Trade
                </HoverButton>
              </DialogTrigger>
              <DialogContent className="bg-primary-300 max-w-2xl border-white/20 border">
                <h3 className="text-[1.8rem] font-bold">Buy & Sell</h3>
                <Tabs defaultValue="buy">
                  <TabsList className="bg-primary-800 w-full text-center mb-[2rem]">
                    <TabsTrigger value="buy">Buy</TabsTrigger>
                    <TabsTrigger value="sell">Sell</TabsTrigger>
                  </TabsList>
                  <TabsContent value="buy">
                    <TradeInfo
                      tradeType={TradeOptions.BUY}
                      isGraduated={token?.isGraduated}
                      poolAddress={token?.poolAddress as `0x${string}`}
                    />
                  </TabsContent>
                  <TabsContent value="sell">
                    <TradeInfo
                      tradeType={TradeOptions.SELL}
                      isGraduated={token?.isGraduated}
                      poolAddress={token?.poolAddress as `0x${string}`}
                    />
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          )}
          <TradeInfoDialog
            className="w-full"
          />
        </div>
      </div>
    </article>
  );
};

CoinCard.displayName = "CoinCard";

export default CoinCard;
