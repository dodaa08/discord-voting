"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import CoinHeader from "../CoinHeader";
import TradeInfo from "~~/components/coin/BuyNSell";
import EligibilityDialog from "~~/components/coin/BuyNSell/EligibilityDialog";
import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
import HoverButton from "~~/components/common/HoverButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~~/components/common/Tabs";
import { Button } from "~~/components/common/button";
import { cn, formatWeiValues } from "~~/lib/utils";
import { useTokenStore } from "~~/stores/tokenStore";
import { CultToken, TokenMetadata, TradeOptions } from "~~/types/types";
import { useAuth } from "~~/components/AuthProvider";
import { useMarketCap } from "~~/hooks/useMarketCap";
import { Twitter, Globe } from "lucide-react";
const MINIMUM_MARKETCAP_USD = 100000;

const CoinCard = ({ className, stage, token }: { className?: string; stage: "Prebuy" | "Live"; token: CultToken }) => {
  const containerRef = useRef<HTMLElement>(null);
  const { setTokenAddress, setMetadata } = useTokenStore();

  const isPreBuyPhase = stage === "Prebuy";
  const isLivePhase = stage === "Live";

  // Dynamic market cap calculation
  const { marketCap, isLoading: marketCapLoading } = useMarketCap(token.id, isLivePhase);

  // TIMER SETTINGS - 28 hours countdown
  const TOTAL_PREBUY_HOURS = 28; // Total duration of pre-buy phase

  // Initialize timer with persistent storage
  const initializeTimer = () => {
    const storageKey = `timer-${token.id}`;
    const stored = localStorage.getItem(storageKey);
    
    if (stored) {
      const { startTime } = JSON.parse(stored);
      const now = Date.now();
      const elapsedSeconds = Math.floor((now - startTime) / 1000);
      const totalSeconds = TOTAL_PREBUY_HOURS * 3600;
      const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
      
      const hours = Math.floor(remainingSeconds / 3600);
      const minutes = Math.floor((remainingSeconds % 3600) / 60);
      const seconds = remainingSeconds % 60;
      
      return {
        hours,
        minutes,
        seconds,
        totalSeconds: remainingSeconds,
      };
    } else {
      // First time - store start time
      const startTime = Date.now();
      localStorage.setItem(storageKey, JSON.stringify({ startTime }));
      
      return {
        hours: TOTAL_PREBUY_HOURS,
        minutes: 0,
        seconds: 0,
        totalSeconds: TOTAL_PREBUY_HOURS * 3600,
      };
    }
  };

  // Timer state for pre-buy phase countdown
  const [timeRemaining, setTimeRemaining] = useState(initializeTimer);
  const { isValidchain } = useAuth();
  useEffect(() => {
    if (!isPreBuyPhase) return;

    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev.totalSeconds <= 0) {
          clearInterval(interval);
          return prev;
        }

        const newTotalSeconds = prev.totalSeconds - 1;
        const hours = Math.floor(newTotalSeconds / 3600);
        const minutes = Math.floor((newTotalSeconds % 3600) / 60);
        const seconds = newTotalSeconds % 60;

        return {
          hours,
          minutes,
          seconds,
          totalSeconds: newTotalSeconds,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPreBuyPhase]);

  // Calculate progress percentage (0-100)
  const totalPrebuySeconds = TOTAL_PREBUY_HOURS * 3600;
  const elapsedSeconds = totalPrebuySeconds - timeRemaining.totalSeconds;
  const progressPercentage = isPreBuyPhase
    ? Math.max(0, Math.min(100, (elapsedSeconds / totalPrebuySeconds) * 100))
    : 100;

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

  // Function to handle phase badge click
  const handlePhaseBadgeClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click events
    // Could show a modal or tooltip with phase information
  };

  return (
    <article
      className={cn(
        "bg-primary-400 w-full relative z-0 rounded-sm border-white/10 border-[1px] hover:border-white group",
        className,
      )}
      ref={containerRef}
      data-tour="token-card"
      data-stage={stage}
    >
      <div className="absolute h-full w-full bg-primary-radial z-[-1] rounded-sm"></div>

      <div className="p-[1.2rem] flex flex-col h-full">
        <div className="flex flex-col items-start gap-[0.8rem]">
          <div className="relative w-full">
            <div className="relative w-full aspect-square overflow-hidden rounded-sm bg-black">
              <Image
                src={token.imageUrl || "/diamondHands.png"}
                alt={`${token.name} Logo`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover duration-300 transition-transform"
                priority={false}
              />
              <div className="absolute inset-0 bg-black/10 rounded-sm" />
            </div>
            <button
              onClick={handlePhaseBadgeClick}
              className={cn(
                "group absolute top-[0.8rem] right-[0.8rem] rounded-full uppercase leading-none sm:text-[1.4rem] px-[0.8rem] border py-[0.4rem] font-semibold font-mono tracking-wider text-sm flex items-center gap-2 transition-all duration-200 cursor-pointer shadow-lg backdrop-blur-sm",
                "hover:scale-105 hover:shadow-xl active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent",
                isPreBuyPhase &&
                "bg-gradient-to-br from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 text-black border-yellow-300 shadow-yellow-500/30 hover:shadow-yellow-400/50 focus:ring-yellow-400",
                isLivePhase &&
                "bg-gradient-to-br from-green-800 to-green-900 hover:from-green-700 hover:to-green-800 text-green-300 border-green-400 shadow-green-500/30 hover:shadow-green-400/50 focus:ring-green-400",
              )}
              title={isPreBuyPhase ? "Pre-buy Phase - Diamond Hands Only" : "Live Trading - Open to Everyone"}
              aria-label={`Token is in ${isPreBuyPhase ? "pre-buy" : "live trading"} phase`}
            >
              {/* Background texture overlay */}
              <div
                className={cn(
                  "absolute inset-0 rounded-full opacity-20",
                  isPreBuyPhase && "bg-gradient-to-br from-white/30 to-transparent",
                  isLivePhase && "bg-gradient-to-br from-white/20 to-transparent",
                )}
              ></div>

              {/* Subtle dot pattern texture */}
              <div
                className={cn(
                  "absolute inset-0 rounded-full opacity-10",
                  "bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.3)_1px,transparent_0)]",
                  "bg-[length:8px_8px]",
                )}
              ></div>

              {/* Content */}
              <div className="relative flex items-center gap-2">
                {isLivePhase && (
                  <div className="relative">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-sm"></div>
                    <div className="absolute inset-0 w-2 h-2 bg-green-400/50 rounded-full animate-ping"></div>
                  </div>
                )}
                <span className="relative font-semibold">{isPreBuyPhase ? "Pre-buy" : "Live"}</span>
              </div>

              {/* Subtle inner shadow for depth */}
              <div className="absolute inset-0 rounded-full shadow-inner opacity-30"></div>

              {/* Hover glow effect */}
              <div
                className={cn(
                  "absolute inset-0 rounded-full opacity-0 transition-opacity duration-200 group-hover:opacity-100",
                  isPreBuyPhase && "shadow-[0_0_20px_rgba(255,235,59,0.4)]",
                  isLivePhase && "shadow-[0_0_20px_rgba(76,175,80,0.4)]",
                )}
              ></div>
            </button>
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

        {/* Content Section - Flexible to fill available space */}
        <div className="flex-1 flex flex-col justify-between text-[1rem] md:text-[1.2rem] mt-[0.8rem]">
          {/* Top Content Section */}
          <div className="space-y-[0.8rem]">
            {/* Market Cap Section - Only show for Live tokens */}
            {isLivePhase ? (
              <div className="overflow-y-hidden">
                {/* Market Cap */}
                <div className="font-bold text-[1.2rem] md:text-[1.4rem] flex justify-between text-white">
                  <span>Market Cap</span>
                  <span className="text-accent-500">
                    {marketCapLoading ? (
                      <span className="animate-pulse">Loading...</span>
                    ) : marketCap > 0 ? (
                      `$${formatWeiValues(BigInt(Math.floor(marketCap * 1e18)))}`
                    ) : (
                      "$0"
                    )}
                  </span>
                </div>
              </div>
            ) : (
              <div className="overflow-y-hidden">
                <div
                  className="space-y-[0.2rem] cursor-help"
                  title="Pre-buy Phase - Exclusive early access for diamond hands holders. Market cap and public trading will be available once the token graduates to live phase."
                >
                  <div className="text-[0.8rem] text-white/60 flex justify-between">
                    <span>Access</span>
                    <span className="text-accent-500 font-medium">Diamond Hands Only</span>
                  </div>
                  <div className="text-[0.8rem] text-white/60 flex justify-between">
                    <span>Market Cap</span>
                    <span className="text-white/50">TBD at Launch</span>
                  </div>
                </div>
              </div>
            )}

            {/* Social Links Section */}
            {(token.socials?.twitter || token.socials?.website) && (
              <div className="flex items-center gap-2 pt-[0.2rem] mb-[1.6rem]">
                <span className="text-[0.8rem] text-white/60 font-medium">Links:</span>
                <div className="flex items-center gap-2">
                  {token.socials?.twitter && (
                    <Link
                      href={token.socials.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-7 h-7 bg-white/5 hover:bg-blue-500/20 border border-white/10 hover:border-blue-500/30 rounded-lg transition-all duration-200 group"
                      title="Twitter"
                    >
                      <Twitter className="w-3.5 h-3.5 text-white/60 group-hover:text-blue-400 transition-colors" />
                    </Link>
                  )}
                  {token.socials?.website && (
                    <Link
                      href={token.socials.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-7 h-7 bg-white/5 hover:bg-green-500/20 border border-white/10 hover:border-green-500/30 rounded-lg transition-all duration-200 group"
                      title="Website"
                    >
                      <Globe className="w-3.5 h-3.5 text-white/60 group-hover:text-green-400 transition-colors" />
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Section - Token Phase Progress Indicator */}
          <div className="mt-auto">
            <div className="flex flex-col gap-[0.9rem] pt-[2rem] border-t border-white/10" data-tour="phase-indicator">
              {/* Goes Live In timer - bigger and more prominent */}
              {isPreBuyPhase && timeRemaining.totalSeconds > 0 && (
                <div className="flex justify-end">
                  <div className="flex items-center gap-2 text-[0.85rem] text-green-400 font-mono bg-green-400/10 px-3 py-1.5 rounded-full border border-green-400/20 shadow-lg">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-sm shadow-green-400/50"></div>
                    <span className="font-semibold">
                      Goes Live In {timeRemaining.hours}h {timeRemaining.minutes}m
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-[0.8rem]">
                {/* Pre-buy Phase */}
                <div
                  className="flex items-center gap-[0.4rem] cursor-help"
                  title="Early Access Phase - Exclusive to diamond hands holders"
                >
                  <div
                    className={cn(
                      "w-3 h-3 rounded-full border-2 transition-all duration-300",
                      isPreBuyPhase
                        ? "bg-yellow-500 border-yellow-400 animate-pulse shadow-sm shadow-yellow-400/50"
                        : "bg-yellow-500 border-yellow-400",
                    )}
                  ></div>
                  <span
                    className={cn(
                      "text-[0.8rem] font-medium transition-colors duration-300",
                      isPreBuyPhase ? "text-yellow-400" : "text-white/50",
                    )}
                  >
                    Pre-buy
                  </span>
                </div>

                {/* Progress Bar Container */}
                <div className="flex-1 mx-2 relative">
                  {/* Background track */}
                  <div className="h-[3px] bg-white/10 rounded-full overflow-hidden">
                    {/* Progress fill */}
                    <div
                      className={cn(
                        "h-full transition-all duration-1000 ease-out rounded-full",
                        isLivePhase
                          ? "bg-gradient-to-r from-yellow-400 via-green-400 to-green-500"
                          : "bg-gradient-to-r from-yellow-400 to-yellow-500",
                      )}
                      style={{ width: `${progressPercentage}%` }}
                    />
                    {/* Animated shimmer effect for active progress */}
                    {isPreBuyPhase && (
                      <div
                        className="absolute top-0 h-full w-8 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"
                        style={{
                          left: `${Math.max(0, progressPercentage - 15)}%`,
                          opacity: progressPercentage > 10 ? 1 : 0,
                        }}
                      />
                    )}
                  </div>
                </div>

                {/* Live Trading Phase - aligned with Pre-buy */}
                <div
                  className="flex items-center gap-[0.4rem] cursor-help"
                  title="Public Trading Phase - Open to everyone"
                >
                  <div
                    className={cn(
                      "w-3 h-3 rounded-full border-2 transition-all duration-300",
                      isLivePhase
                        ? "bg-green-400 border-green-300 animate-pulse shadow-sm shadow-green-400/50"
                        : "bg-transparent border-white/30",
                    )}
                  ></div>
                  <span
                    className={cn(
                      "text-[0.8rem] font-medium transition-colors duration-300",
                      isLivePhase ? "text-green-400" : "text-white/50",
                    )}
                  >
                    Live Trading
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons - Always at bottom */}
        <div className="gap-[0.8rem] grid grid-cols-[repeat(3,auto)] justify-end mt-[0.8rem]" data-tour="card-buttons">
          {/* Chart Button - Always visible, disabled in pre-buy stage */}
          {isPreBuyPhase ? (
            <Button
              variant="outline"
              size="sm"
              disabled
              className="cursor-help"
              title="Chart Unavailable - Charts become available when the token enters Live Trading phase"
            >
              Chart
            </Button>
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

          {/* BUY Button - Always visible, disabled in pre-buy stage */}
          {isPreBuyPhase ? (
            <Button
              variant="outline"
              size="sm"
              disabled
              className="cursor-help"
              title="Buy Locked - Currently in pre-buy phase for diamond hands holders only"
            >
              BUY
            </Button>
          ) : (
            <Dialog onOpenChange={open => open && handleTradeDialogOpen()}>
              <DialogTrigger asChild>
                <HoverButton size="sm" className="bg-accent-500 hover:bg-accent-600 text-black font-bold">
                  BUY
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
          {isPreBuyPhase ? (
            <EligibilityDialog
              tradeType={TradeOptions.BUY}
              tokenAddress={token.id}
              className="w-full"
              isGraduated={token.isGraduated}
              poolAddress={token.poolAddress}
            />
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled
              className="cursor-help"
              title="Pre-buy Ended - This token has graduated to live trading"
            >
              Prebuy
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};

CoinCard.displayName = "CoinCard";

export default CoinCard;
