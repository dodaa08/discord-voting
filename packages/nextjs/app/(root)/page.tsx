"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TabsContent } from "@radix-ui/react-tabs";
import TradeInfo from "~~/components/coin/BuyNSell";
import { Tabs, TabsList, TabsTrigger } from "~~/components/common/Tabs";
import CoinCard from "~~/components/home/DiscoverCoins/CoinCard";
import UpcomingMarquee from "~~/components/reputation/UpcomingMarquee";
import { BlockieAvatar } from "~~/components/scaffold-eth";
import { tokens } from "~~/constants";
import { StarIcon, TrophyOutlineIcon, ZapIcon } from "~~/icons/symbols";
import { TradeOptions } from "~~/types/types";

const poolAddress: `0x${string}` = "0x0b4a90C46a2a8dF75338A4adb3f240dBF0De0a2b";
const subgraphDataFromQuery = {
  id: "0xeE3F0850e16eC987EFeEbdc0Ca847a25042e43d0",
  tokenCreator: "0xb6bbEEd123DC28472FAB2E99D412e697E5A41d4B",
  name: "Token 1",
  symbol: "AWS",
  ipfsContent:
    '{"name":"salmonad","symbol":"SAL","description":"","imageUrl":"ipfs://QmcyU4KWgs28bBCykUzFgGqkwH59vb7dzqCDjgC7E3Zs32","socials":{"twitter":"x.com/monadverse"}}',
  holderCount: 4,
  marketCap: 1144040411960004200,
  marketCap24hr: 0,
  volume: 710000000000000000,
  volume24h: 0,
  totalAirdropRecipientCount: 4,
  creatorHoldings: 0,
  topHolders: 0.04,
  buyTxCount24h: 0,
  sellTxCount24h: 0,
  lastTraded: "2025-06-16T01:34:51.961023Z",
  bondingCurvePercentage: 0,
  isGraduated: true,
  blockTimestamp: "2025-05-18T20:04:40Z",
  poolAddress: "0xe4b79D81566cD7fFB598564f395f924aC1A47c28",
  airdropContract: "0xfBc2E5c07F91EBDD576236E68977EB77C7B71E14",
  tradeCount: 10,
  isWatchlisted: false,
};

// Mock leaderboard data
const mockLeaderboardData = [
  {
    address: "0x304819d27B7d4cCfEcB7d3B93C25c1668c04cc0E",
    displayAddress: "0x43872",
    score: 1135,
    rank: 1,
  },
  {
    address: "0x304819d27B7d4cCfEcB7d3B93C25c1668c04cc0E",
    displayAddress: "0x43872",
    score: 1321,
    rank: 2,
  },
  {
    address: "0x304819d27B7d4cCfEcB7d3B93C25c1668c04cc0E",
    displayAddress: "0x43872",
    score: 678,
    rank: 3,
  },
];

// Component for section headers
const SectionHeader = ({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) => (
  <h2 className="flex items-center gap-[0.8rem] font-bold text-[2rem] leading-tight">
    {icon}
    {children}
  </h2>
);

// Component for "Show all" buttons
const ShowAllButton = ({ children, href }: { children: React.ReactNode; href: string }) => (
  <Link className="font-mono text-accent-500 hover:underline cursor-pointer transition-all duration-200" href={href}>
    {children}
  </Link>
);

// Component for leaderboard position
const LeaderboardPosition = ({ user, isWinner }: { user: (typeof mockLeaderboardData)[0]; isWinner?: boolean }) => (
  <div className="flex flex-col items-center gap-[1.6rem]">
    <BlockieAvatar size={96} address={user.address} />
    <p className="px-[1.6rem] py-[0.8rem] rounded-full bg-white/5">{user.displayAddress}</p>
    <div className="flex flex-col gap-[0.8rem] items-center">
      <p className="text-[2rem] font-semibold">{user.score}</p>
      <p
        className={`w-[4rem] h-[4rem] rounded-full grid place-content-center text-black ${
          isWinner ? "bg-accent-500" : "bg-white"
        }`}
      >
        {user.rank}
      </p>
    </div>
  </div>
);

type Props = {
  setIsModalOpen: (val: boolean) => void;
};

// Featured tokens section
const FeaturedTokensSection = ({ setIsModalOpen }: Props) => (
  <div className="mb-[4rem] space-y-[2.4rem]">
    <SectionHeader icon={<StarIcon />}>
      <span>Featured</span>
      <span className="text-accent-500">tokens</span>
    </SectionHeader>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1.6rem]">
      {tokens.map((token, i) => (
        <CoinCard
          key={token.id}
          token={token}
          rank={i + 1}
          setIsModalOpen={setIsModalOpen}
          className={`z-${tokens.length - i}`}
        />
      ))}
    </div>
    <div className="flex justify-end">
      <ShowAllButton href="/tokens">[Show all tokens]</ShowAllButton>
    </div>
  </div>
);

// Upcoming tokens section
const UpcomingTokensSection = () => (
  <div className="mb-[8rem] space-y-[2.4rem]">
    <SectionHeader icon={<ZapIcon />}>
      <span>Upcoming</span>
      <span className="text-accent-500">tokens</span>
    </SectionHeader>
    <UpcomingMarquee />
    <div className="flex justify-end">
      <ShowAllButton href="/tokens">[Show all tokens]</ShowAllButton>
    </div>
  </div>
);

// Leaderboards preview section
const LeaderboardsPreviewSection = () => (
  <div className="flex flex-col items-center gap-[5.6rem]">
    <SectionHeader icon={<TrophyOutlineIcon />}>
      <span>Leaderboards</span>
    </SectionHeader>
    <div className="flex items-start gap-[3.2rem] justify-center flex-wrap">
      {mockLeaderboardData.map((user, index) => (
        <LeaderboardPosition key={user.address + index} user={user} isWinner={user.rank === 1} />
      ))}
    </div>
    <ShowAllButton href="/leaderboards">[Show all leaderboards]</ShowAllButton>
  </div>
);

const ReputationPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <div>
      {isModalOpen && (
        <div className="fixed w-full inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-transparent p-[2rem] rounded-md shadow-lg w-[90%] max-w-[600px]">
            <div className="tabs-wrapper bg-primary-300 relative">
              <button
                className="absolute top-[2rem] right-[2rem] text-white hover:text-white/60 transition-colors"
                onClick={() => setIsModalOpen(false)}
              >
                ✕
              </button>
              <h3 className="text-[1.8rem] font-bold">Buy & Sell</h3>
              <Tabs defaultValue="buy">
                <TabsList className="bg-primary-800 w-full text-center mb-[2rem]">
                  <TabsTrigger value="buy">Buy</TabsTrigger>
                  <TabsTrigger value="sell">Sell</TabsTrigger>
                </TabsList>
                <TabsContent value="buy">
                  <TradeInfo
                    tradeType={TradeOptions.BUY}
                    isGraduated={subgraphDataFromQuery?.isGraduated}
                    poolAddress={subgraphDataFromQuery?.poolAddress as `0x${string}`}
                  />
                </TabsContent>
                <TabsContent value="sell">
                  <TradeInfo
                    tradeType={TradeOptions.SELL}
                    isGraduated={subgraphDataFromQuery?.isGraduated}
                    poolAddress={subgraphDataFromQuery?.poolAddress as `0x${string}`}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      )}

      <div className="px-[var(--container-px)]">
        <FeaturedTokensSection setIsModalOpen={setIsModalOpen} />
        <UpcomingTokensSection />
        <LeaderboardsPreviewSection />
      </div>
    </div>
  );
};

export default ReputationPage;
