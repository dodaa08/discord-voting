"use client";

import React, { useRef } from "react";
import Image from "next/image";
import CoinHeader from "../CoinHeader";
import TradeInfo from "~~/components/coin/BuyNSell";
import TradeInfoDialog from "~~/components/coin/BuyNSell/TradeInfoDialog";
import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
import { Progress } from "~~/components/common/ProgressBar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~~/components/common/Tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "~~/components/common/ToolTip";
import { Button } from "~~/components/common/button";
import { cn, formatWeiValues } from "~~/lib/utils";
import { useTokenStore } from "~~/stores/tokenStore";
import { CultToken, TokenMetadata, TradeOptions } from "~~/types/types";

const MINIMUM_MARKETCAP_USD = 100000;

const CoinCard = ({
  className,
  stage,
  token,
}: {
  className?: string;
  stage: "Upcoming" | "Prebuy" | "Graduated";
  token: CultToken;
}) => {
  const containerRef = useRef<HTMLElement>(null);
  const { setTokenAddress, setMetadata } = useTokenStore();

  const progress = Math.min((Number(token.marketCap) / MINIMUM_MARKETCAP_USD) * 100, 100);

  // Function to set token data when opening trade dialog
  const handleTradeDialogOpen = () => {
    setTokenAddress(token.id as `0x${string}`);

    // Create metadata from our centralized token data
    const metadata: TokenMetadata = {
      name: token.name,
      description: token.description || "",
      image: token.imageUrl || "/diamondHands.png", // Use the direct image URL
      tokenAddress: token.id,
      symbol: token.symbol,
    };

    setMetadata(metadata);
  };

  return (
    <article
      className={cn(
        "bg-primary-400 w-fit sm:w-full  relative z-0 rounded-sm border-white/10 border-[1px] hover:border-white group",
        className,
      )}
      ref={containerRef}
    >
      <div className="absolute h-full w-full bg-primary-radial z-[-1] rounded-sm"></div>

      <div className="p-[1.2rem] space-y-[0.8rem] md:space-y-[0.8rem]">
        <div className="flex flex-col items-start gap-[0.8rem]">
          <div className="relative">
            <Image
              width={280}
              height={280}
              src={token.imageUrl || "/diamondHands.png"}
              alt={`${token.name} Logo`}
              className="bg-black w-full aspect-square object-cover duration-300 transition-transform rounded-sm"
            />
            <div className="absolute h-full w-full bg-black/10 top-0 rounded-sm" />
            <p
              className={cn(
                "absolute top-[0.8rem] right-[0.8rem] rounded-full uppercase leading-none sm:text-[1.4rem] px-[0.8rem] border py-[0.4rem] font-semibold font-mono tracking-wider text-sm",
                stage === "Upcoming" && "bg-blue-900 text-blue-300 border-blue-500",
                stage === "Prebuy" && "bg-yellow-900 text-yellow-300 border-yellow-500",
                stage === "Graduated" && "bg-green-900 text-green-300 border-green-500",
              )}
            >
              {stage}
            </p>
          </div>
          <CoinHeader
            title={token.name}
            symbol={token.symbol}
            tokenId={token.id}
            creatorId={token.tokenCreator}
            age={token.blockTimestamp}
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
            <DialogContent className="border-white/20 max-w-[1400px] sm:max-h-[800px] w-[90vw] h-[60vh] sm:w-[60vw] sm:h-[60vw] p-0 overflow-hidden rounded-sm">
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
            <Dialog onOpenChange={open => open && handleTradeDialogOpen()}>
              <DialogTrigger asChild>
                <HoverButton size="sm" variant="outline">
                  Trade
                </HoverButton>
              </DialogTrigger>
              <DialogContent className="bg-primary-300 w-[90vw] rounded-sm sm:w-full sm:max-w-2xl border-white/20 border">
                <h3 className="text-[1.8rem] font-bold">Buy & Sell</h3>
                <Tabs defaultValue="buy">
                  <TabsList className="bg-primary-800 w-full text-center mb-[2rem]">
                    <TabsTrigger value="buy">Buy</TabsTrigger>
                    <TabsTrigger value="sell">Sell</TabsTrigger>
                  </TabsList>
                  <TabsContent value="buy">
                    <TradeInfo
                      tradeType={TradeOptions.BUY}
                      isGraduated={token.isGraduated}
                      poolAddress={token.poolAddress as `0x${string}`}
                    />
                  </TabsContent>
                  <TabsContent value="sell">
                    <TradeInfo
                      tradeType={TradeOptions.SELL}
                      isGraduated={token.isGraduated}
                      poolAddress={token.poolAddress as `0x${string}`}
                    />
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          )}
          <TradeInfoDialog
            tradeType={TradeOptions.BUY}
            tokenAddress={token.id}
            className="w-full"
            isGraduated={token.isGraduated}
            poolAddress={token.poolAddress}
          />
        </div>
      </div>
    </article>
  );
};

CoinCard.displayName = "CoinCard";

export default CoinCard;
