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
import { useMarketCap } from "~~/hooks/useMarketCap";
import { Globe } from "lucide-react";
import { XIcon } from "~~/icons/socials";

const CoinCard = ({ className, stage, token }: { className?: string; stage: "Prebuy" | "Live"; token: CultToken }) => {
  const containerRef = useRef<HTMLElement>(null);
  const { setTokenAndMetadata } = useTokenStore();
  const [isTrading, setIsTrading] = useState(false);
  const [isTradeDialogOpen, setIsTradeDialogOpen] = useState(false);
  const dialogTriggerRef = useRef<HTMLButtonElement>(null);

  const isPreBuyPhase = stage === "Prebuy";
  const isLivePhase = stage === "Live";

  // Dynamic market cap calculation
  const { marketCap, isLoading: marketCapLoading } = useMarketCap(token.id, token.isGraduated);
  

  


  // FIXED LAUNCH TIME - Set to July 30th, 11:00 AM EST (4:00 PM UTC)
  const LAUNCH_TIME = new Date('2025-07-31T02:00:00Z').getTime()
 // July 30th, 11:00 AM EST

  // Calculate initial time remaining
  const calculateTimeRemaining = () => {
    const now = Date.now();
    const timeDiff = LAUNCH_TIME - now;

    if (timeDiff <= 0) {
      return { hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 };
    }

    const totalSeconds = Math.floor(timeDiff / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { hours, minutes, seconds, totalSeconds };
  };

  // Timer state for pre-buy phase countdown
  const [timeRemaining, setTimeRemaining] = useState(calculateTimeRemaining);

  useEffect(() => {
    if (!isPreBuyPhase) return;

    const interval = setInterval(() => {
      const newTimeRemaining = calculateTimeRemaining();
      setTimeRemaining(newTimeRemaining);

      // Stop the timer when it reaches zero
      if (newTimeRemaining.totalSeconds <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isPreBuyPhase, LAUNCH_TIME]);

  // Calculate progress percentage (0-100) based on remaining time
  const totalSeconds = 28 * 3600; // 28 hours total
  const elapsedSeconds = totalSeconds - timeRemaining.totalSeconds;
  const progressPercentage = isPreBuyPhase
    ? Math.max(0, Math.min(100, (elapsedSeconds / totalSeconds) * 100))
    : 100;

  // Function to set token data when opening trade dialog
  const handleTradeDialogOpen = () => {
    // Create metadata from our centralized token data
    const metadata: TokenMetadata = {
      name: token.name,
      description: token.description || "",
      image: token.imageUrl || "/diamondHands.png", // Use the direct image URL
      tokenAddress: token.id,
      symbol: token.symbol,
    };

    // Atomic update to prevent race conditions
    setTokenAndMetadata(token.id as `0x${string}`, metadata);
  };

  // Function to handle phase badge click
  const handlePhaseBadgeClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click events
    // Could show a modal or tooltip with phase information
  };

  // Handle card click to open trading dialog
  const handleCardClick = (e: React.MouseEvent) => {
    // Don't open if dialog is already open
    if (isLivePhase && !isTradeDialogOpen) {
      e.preventDefault();
      e.stopPropagation();
      
      // Trigger the hidden button click
      if (dialogTriggerRef.current) {
        dialogTriggerRef.current.click();
      }
    }
  };

  // Handle dialog state changes
  const handleDialogOpenChange = (open: boolean) => {
    setIsTradeDialogOpen(open);
    if (open) {
      handleTradeDialogOpen();
    }
  };

  // Prevent card click when clicking on interactive elements
  const handleInteractiveElementClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <article
      className={cn(
        "bg-primary-400 w-full relative z-0 rounded-sm border-white/10 border-[1px] hover:border-white group transition-all duration-200",
        isLivePhase && "cursor-pointer hover:scale-[1.02] hover:shadow-lg hover:shadow-accent-500/20",
        isPreBuyPhase && "cursor-default",
        className,
      )}
      ref={containerRef}
      data-tour="token-card"
      data-stage={stage}
      onClick={handleCardClick}
      role={isLivePhase ? "button" : undefined}
      tabIndex={isLivePhase ? 0 : undefined}
      onKeyDown={(e) => {
        if (isLivePhase && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-label={isLivePhase ? `Click to trade ${token.name}` : undefined}
    >
      <div className="absolute h-full w-full bg-primary-radial z-[-1] rounded-sm"></div>
      
      {/* Trading Loading Overlay */}
      {isTrading && (
        <div className="absolute inset-0 bg-black/50 rounded-sm flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2 text-white">
            <div className="w-8 h-8 border-2 border-accent-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm font-medium">Processing Trade...</span>
          </div>
        </div>
      )}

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
                {/* Market Cap - Displayed in MON */}
                <div className="font-bold text-[1.2rem] md:text-[1.4rem] flex justify-between text-white">
                  <span>Market Cap</span>
                  <span className="text-accent-500">
                    {marketCapLoading ? (
                      <span className="animate-pulse">Loading...</span>
                    ) : marketCap > 0 ? (
                      `${marketCap.toLocaleString('en-US', { maximumFractionDigits: 2 })} MON`
                    ) : (
                      "0 MON"
                    )}
                  </span>
                </div>
                
                {/* Prebuy Price Information */}
                <div className="font-medium text-[1rem] md:text-[1.2rem] flex justify-between text-white/80 mt-[0.4rem]">
                  <span>Prebuy Access</span>
                  <span className="text-white/90">1 MON = 553K CULT</span>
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
                      <XIcon className="w-3.5 h-3.5 text-white/60 group-hover:text-blue-400 transition-colors" />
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

          {/* Bottom Section - Token Phase Timeline */}
          <div className="mt-auto">
            <div className="flex flex-col gap-[0.9rem] pt-[1.2rem] px-[0.8rem] py-[1rem] bg-white/[0.02] rounded-md" data-tour="phase-indicator">
              {/* Phase Timeline Header */}
              <div className="flex items-center justify-between">
                <span className="text-[0.7rem] text-white/40 font-mono uppercase tracking-wider">Token Phases</span>
                {/* Goes Live In timer - more integrated */}
                {isPreBuyPhase && timeRemaining.totalSeconds > 0 && (
                  <div className="flex items-center gap-1.5 text-[0.75rem] text-green-400 font-mono bg-green-400/10 px-2 py-1 rounded-md border border-green-400/20">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="font-semibold">
                      {timeRemaining.hours}h {timeRemaining.minutes}m to Live
                    </span>
                  </div>
                )}
              </div>

              {/* Phase Timeline */}
              <div className="flex items-center justify-between">
                {/* Pre-buy Phase */}
                <div className="flex flex-col items-center gap-2 flex-1">
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full border-2 transition-all duration-300 relative",
                      isPreBuyPhase
                        ? "bg-yellow-500 border-yellow-400 shadow-lg shadow-yellow-400/30"
                        : "bg-yellow-500 border-yellow-400",
                    )}
                    title="Early Access Phase - Exclusive to diamond hands holders"
                  >
                    {isPreBuyPhase && (
                      <div className="absolute inset-0 w-4 h-4 bg-yellow-400 rounded-full animate-ping opacity-30"></div>
                    )}
                  </div>
                  <div className="text-center">
                    <div className={cn(
                      "text-[0.75rem] font-semibold transition-colors duration-300",
                      isPreBuyPhase ? "text-yellow-400" : "text-white/50",
                    )}>
                      Pre-buy Phase
                    </div>
                    <div className="text-[0.65rem] text-white/40 mt-0.5">
                      {isPreBuyPhase ? "Active Now" : "Completed"}
                    </div>
                  </div>
                </div>

                {/* Timeline Arrow */}
                <div className="flex-1 flex items-center justify-center px-4">
                  <div className="flex items-center gap-1">
                    <div className={cn(
                      "h-0.5 w-8 transition-all duration-1000",
                      isLivePhase 
                        ? "bg-gradient-to-r from-yellow-400 to-green-400" 
                        : "bg-gradient-to-r from-yellow-400/60 to-white/20"
                    )}></div>
                    <div className={cn(
                      "w-0 h-0 border-l-[4px] border-t-[3px] border-b-[3px] border-t-transparent border-b-transparent transition-all duration-300",
                      isLivePhase ? "border-l-green-400" : "border-l-white/30"
                    )}></div>
                  </div>
                  {/* Time remaining indicator */}
                  {isPreBuyPhase && (
                    <div className="absolute text-[0.6rem] text-white/50 font-mono mt-6">
                      {timeRemaining.hours}h {timeRemaining.minutes}m
                    </div>
                  )}
                </div>

                {/* Live Trading Phase */}
                <div className="flex flex-col items-center gap-2 flex-1">
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full border-2 transition-all duration-300 relative",
                      isLivePhase
                        ? "bg-green-400 border-green-300 shadow-lg shadow-green-400/30"
                        : "bg-transparent border-white/30",
                    )}
                    title="Public Trading Phase - Open to everyone"
                  >
                    {isLivePhase && (
                      <div className="absolute inset-0 w-4 h-4 bg-green-400 rounded-full animate-ping opacity-30"></div>
                    )}
                  </div>
                  <div className="text-center">
                    <div className={cn(
                      "text-[0.75rem] font-semibold transition-colors duration-300",
                      isLivePhase ? "text-green-400" : "text-white/50",
                    )}>
                      Live Trading
                    </div>
                    <div className="text-[0.65rem] text-white/40 mt-0.5">
                      {isLivePhase ? "Active Now" : "Upcoming"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Phase Description */}
              <div className="text-center">
                <p className="text-[0.65rem] text-white/50 leading-relaxed">
                  {isPreBuyPhase 
                    ? "Token is currently in pre-buy phase for diamond hands holders. Public trading starts when timer reaches zero."
                    : "Token has graduated to live trading and is now available for everyone to trade."
                  }
                </p>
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
                <HoverButton 
                  size="sm" 
                  className="bg-accent-500 hover:bg-accent-600 text-black font-bold"
                  onClick={handleInteractiveElementClick}
                >
                  Chart
                </HoverButton>
              </DialogTrigger>
              <DialogContent className="border-white/20 max-w-[1400px] sm:max-h-[800px] w-[90vw] h-[60vh] sm:w-[60vw] sm:h-[60vw] p-0 overflow-hidden rounded-sm">
                <iframe
                  height="100%"
                  width="100%"
                  id="geckoterminal-embed"
                  title="GeckoTerminal Embed"
                  src="https://www.geckoterminal.com/monad-testnet/pools/0x9d950cebb5118756b13ba635d0d853494ed9c950"
                  allow="clipboard-write"
                ></iframe>
              </DialogContent>
            </Dialog>
          )}

          {/* Trade Button - Always visible, disabled in pre-buy stage */}
          {isPreBuyPhase ? (
            <Button
              variant="outline"
              size="sm"
              disabled
              className="cursor-help"
              title="Trade Locked - Currently in pre-buy phase for diamond hands holders only"
            >
              Trade
            </Button>
          ) : (
            <Dialog onOpenChange={handleDialogOpenChange}>
              {/* Hidden trigger for card clicks */}
              <DialogTrigger asChild>
                <button 
                  ref={dialogTriggerRef}
                  className="hidden"
                  aria-hidden="true"
                />
              </DialogTrigger>
              
              {/* Visible trade button */}
              <DialogTrigger asChild>
                <HoverButton 
                  size="sm" 
                  className="bg-accent-500 hover:bg-accent-600 text-black font-bold"
                  onClick={handleInteractiveElementClick}
                >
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
                      onTradeStart={() => setIsTrading(true)}
                      onTradeEnd={() => setIsTrading(false)}
                      onTradeSuccess={() => {
                        setIsTrading(false);
                        setTimeout(() => setIsTradeDialogOpen(false), 1500);
                      }}
                    />
                  </TabsContent>
                  <TabsContent value="sell">
                    <TradeInfo
                      tradeType={TradeOptions.SELL}
                      isGraduated={token.isGraduated}
                      poolAddress={token.poolAddress as `0x${string}`}
                      onTradeStart={() => setIsTrading(true)}
                      onTradeEnd={() => setIsTrading(false)}
                      onTradeSuccess={() => {
                        setIsTrading(false);
                        setTimeout(() => setIsTradeDialogOpen(false), 1500);
                      }}
                    />
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          )}

          {/* Pre-buy Button - Always visible, only enabled in pre-buy stage */}
          {isPreBuyPhase ? (
            <div onClick={handleInteractiveElementClick}>
              <EligibilityDialog
                tradeType={TradeOptions.BUY}
                tokenAddress={token.id}
                className="w-full"
                isGraduated={token.isGraduated}
                poolAddress={token.poolAddress}
              />
            </div>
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
