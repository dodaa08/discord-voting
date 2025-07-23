"use client";

import React, { useRef } from "react";
import Image from "next/image";
import CoinHeader from "../CoinHeader";
import TradeInfo from "~~/components/coin/BuyNSell";
import EligibilityDialog from "~~/components/coin/BuyNSell/EligibilityDialog";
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
  stage: "Prebuy" | "Live";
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
      data-tour="token-card"
      data-stage={stage}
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
            <div
              className={cn(
                "absolute top-[0.8rem] right-[0.8rem] rounded-full uppercase leading-none sm:text-[1.4rem] px-[0.8rem] border py-[0.4rem] font-semibold font-mono tracking-wider text-sm flex items-center gap-2",
                stage === "Prebuy" && "bg-yellow-500 text-black border-yellow-400",
                stage === "Live" && "bg-green-900 text-green-300 border-green-500",
              )}
            >
              {stage === "Live" && (
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              )}
              <span>{stage === "Prebuy" ? "Pre-buy" : "Live"}</span>
            </div>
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

        <div className="text-[1rem] md:text-[1.2rem] flex flex-col justify-between gap-[1.2rem] items-stretch">
          {/* Market Cap Section */}
          <div className="overflow-y-hidden">
            <div className="font-bold text-[1.2rem] md:text-[1.4rem] flex justify-between text-white">
              <span>Market Cap</span>
              <span className="text-accent-500">${formatWeiValues(token.marketCap)}</span>
            </div>
          </div>

          {/* Token Phase Progress Indicator */}
          <div className="flex flex-col gap-[0.4rem] pt-[0.4rem] border-t border-white/10" data-tour="phase-indicator">
            <div className="text-[0.9rem] text-white/70 font-medium">Token Phase</div>
            <div className="flex items-center gap-[0.8rem]">
              {/* Pre-buy Phase */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-[0.4rem] cursor-help">
                    <div className={cn(
                      "w-3 h-3 rounded-full border-2",
                      stage === "Prebuy"
                        ? "bg-yellow-500 border-yellow-400 animate-pulse"
                        : "bg-yellow-500 border-yellow-400"
                    )}></div>
                    <span className={cn(
                      "text-[0.8rem] font-medium",
                      stage === "Prebuy" ? "text-yellow-400" : "text-white/50"
                    )}>Pre-buy</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="max-w-[200px]">
                    <p className="font-semibold mb-1">Early Access Phase</p>
                    <p className="text-sm">Exclusive to diamond hands holders. Build your reputation by trading to gain access to future pre-buys.</p>
                  </div>
                </TooltipContent>
              </Tooltip>

              <div className={cn(
                "flex-1 h-[2px] mx-2",
                stage === "Live" ? "bg-green-400" : "bg-white/20"
              )}></div>

              {/* Live Trading Phase */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-[0.4rem] cursor-help">
                    <div className={cn(
                      "w-3 h-3 rounded-full border-2",
                      stage === "Live"
                        ? "bg-green-400 border-green-300 animate-pulse"
                        : "bg-transparent border-white/30"
                    )}></div>
                    <span className={cn(
                      "text-[0.8rem] font-medium",
                      stage === "Live" ? "text-green-400" : "text-white/50"
                    )}>Live Trading</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="max-w-[200px]">
                    <p className="font-semibold mb-1">Public Trading Phase</p>
                    <p className="text-sm">Open to everyone! Trade freely and earn reputation points to qualify for future pre-buy opportunities.</p>
                  </div>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        <div className="gap-[0.8rem] grid grid-cols-[repeat(3,auto)] justify-end" data-tour="card-buttons">
          {/* Chart Button - Always visible, disabled in pre-buy stage */}
          {stage === "Prebuy" ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="inline-block">
                  <Button variant="secondary" size="sm" disabled className="cursor-help pointer-events-none">
                    Chart
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top">
                <div className="max-w-[220px]">
                  <p className="font-semibold mb-1">Chart Unavailable</p>
                  <p className="text-sm">Charts become available when the token enters Live Trading phase after pre-buy completion.</p>
                </div>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Dialog>
              <DialogTrigger asChild>
                <HoverButton size="sm" className="bg-accent-500 hover:bg-accent-600 text-black font-bold">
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
          )}

          {/* Trade Button - Always visible, disabled in pre-buy stage */}
          {stage === "Prebuy" ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="inline-block">
                  <Button variant="outline" size="sm" disabled className="cursor-help pointer-events-none">
                    Trade
                  </Button>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top">
                <div className="max-w-[220px]">
                  <p className="font-semibold mb-1">Trading Locked</p>
                  <p className="text-sm mb-2">Currently in pre-buy phase for diamond hands holders only.</p>
                  <p className="text-xs text-white/70">Public trading opens when token graduates to Live phase.</p>
                </div>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Dialog onOpenChange={open => open && handleTradeDialogOpen()}>
              <DialogTrigger asChild>
                <HoverButton size="sm" className="bg-accent-500 hover:bg-accent-600 text-black font-bold">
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

          {/* Pre-buy Button - Always visible, only enabled in pre-buy stage */}
          {stage === "Prebuy" ? (
            <EligibilityDialog
              tradeType={TradeOptions.BUY}
              tokenAddress={token.id}
              className="w-full"
              isGraduated={token.isGraduated}
              poolAddress={token.poolAddress}
            />
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm" disabled className="cursor-help">
                  Prebuy
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">
                <div className="max-w-[220px]">
                  <p className="font-semibold mb-1">Pre-buy Ended</p>
                  <p className="text-sm mb-2">This token has graduated to live trading.</p>
                  <p className="text-xs text-white/70">Keep trading to build reputation for future pre-buy opportunities.</p>
                </div>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </article>
  );
};

CoinCard.displayName = "CoinCard";

export default CoinCard;
