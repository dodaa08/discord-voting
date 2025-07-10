"use client";

import React, { useState } from "react";
import { TabsContent } from "@radix-ui/react-tabs";
import { Tabs, TabsList, TabsTrigger } from "~~/components/common/Tabs";
import CoinCard from "~~/components/home/DiscoverCoins/CoinCard";
import LeaderboardsTab from "~~/components/reputation/LeaderboardsTab";
import Onboardings from "~~/components/reputation/Onboardings";
import TokensTab from "~~/components/reputation/TokensTab";
import UpcomingMarquee from "~~/components/reputation/UpcomingMarquee";
import { BlockieAvatar } from "~~/components/scaffold-eth";
import { StarIcon, TrophyOutlineIcon, ZapIcon } from "~~/icons/symbols";
import { CultToken } from "~~/types/types";

const exampleToken: CultToken = {
  airdropContract: "0xAirdrop1234567890abcdef",
  blockTimestamp: "2025-07-09T15:00:00Z",
  bondingCurvePercentage: 5,
  buyTxCount24h: 132,
  creatorHoldings: 125000,
  holderCount: 2480,
  id: "0xabcdef1234567890abcdef1234567890abcdef12",
  ipfsContent: "ipfs://QmExampleHash1234567890abcdef",
  isGraduated: false,
  isWatchlisted: true,
  lastTraded: "2025-07-09T16:45:00Z",
  marketCap: 950000,
  name: "CultCoin",
  poolAddress: "0xPool1234567890abcdef",
  sellTxCount24h: 87,
  symbol: "CULT",
  tokenCreator: "0xCreator1234567890abcdef",
  topHolders: 10,
  totalAirdropRecipientCount: 400,
  volume: 380000,
  volume24h: 125000,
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

const TABS = {
  OVERVIEW: "overview",
  TOKENS: "tokens",
  LEADERBOARDS: "leaderboards",
} as const;

type TabValue = (typeof TABS)[keyof typeof TABS];

// Component for section headers
const SectionHeader = ({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) => (
  <h2 className="flex items-center gap-[0.8rem] font-bold text-[2rem] leading-tight">
    {icon}
    {children}
  </h2>
);

// Component for "Show all" buttons
const ShowAllButton = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <button
    className="font-mono text-accent-500 hover:underline cursor-pointer transition-all duration-200"
    onClick={onClick}
  >
    {children}
  </button>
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

// Featured tokens section
const FeaturedTokensSection = ({ onShowAll }: { onShowAll: () => void }) => (
  <div className="mb-[4rem] space-y-[2.4rem]">
    <SectionHeader icon={<StarIcon />}>
      <span>Featured</span>
      <span className="text-accent-500">tokens</span>
    </SectionHeader>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1.6rem]">
      {Array.from({ length: 8 }, (_, i) => (
        <CoinCard key={i} token={exampleToken} rank={0} />
      ))}
    </div>
    <div className="flex justify-end">
      <ShowAllButton onClick={onShowAll}>[Show all tokens]</ShowAllButton>
    </div>
  </div>
);

// Upcoming tokens section
const UpcomingTokensSection = ({ onShowAll }: { onShowAll: () => void }) => (
  <div className="mb-[8rem] space-y-[2.4rem]">
    <SectionHeader icon={<ZapIcon />}>
      <span>Upcoming</span>
      <span className="text-accent-500">tokens</span>
    </SectionHeader>
    <UpcomingMarquee />
    <div className="flex justify-end">
      <ShowAllButton onClick={onShowAll}>[Show all tokens]</ShowAllButton>
    </div>
  </div>
);

// Leaderboards preview section
const LeaderboardsPreviewSection = ({ onShowAll }: { onShowAll: () => void }) => (
  <div className="flex flex-col items-center gap-[5.6rem]">
    <SectionHeader icon={<TrophyOutlineIcon />}>
      <span>Leaderboards</span>
    </SectionHeader>
    <div className="flex items-start gap-[3.2rem] justify-center flex-wrap">
      {mockLeaderboardData.map((user, index) => (
        <LeaderboardPosition key={user.address + index} user={user} isWinner={user.rank === 1} />
      ))}
    </div>
    <ShowAllButton onClick={onShowAll}>[Show all leaderboards]</ShowAllButton>
  </div>
);

// Tab trigger component
const TabTrigger = ({ value, children }: { value: string; children: React.ReactNode }) => (
  <TabsTrigger
    value={value}
    className="md:px-[1.6rem] md:py-[2.4rem] data-[state=active]:bg-transparent data-[state=active]:border-b-accent-500 border-b rounded-none border-b-transparent transition-all duration-200"
  >
    {children}
  </TabsTrigger>
);

const ReputationPage = () => {
  const [activeTab, setActiveTab] = useState<TabValue>(TABS.OVERVIEW);

  const handleShowAllTokens = () => setActiveTab(TABS.TOKENS);
  const handleShowAllLeaderboards = () => setActiveTab(TABS.LEADERBOARDS);

  return (
    <div>
      <div className="px-[var(--container-px)]">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="border-b-white/20 border-b rounded-none w-full mb-[3.2rem]">
            <TabsList className="p-0">
              <TabTrigger value={TABS.OVERVIEW}>Overview</TabTrigger>
              <TabTrigger value={TABS.TOKENS}>Tokens</TabTrigger>
              <TabTrigger value={TABS.LEADERBOARDS}>Leaderboards</TabTrigger>
            </TabsList>
          </div>

          <TabsContent value={TABS.OVERVIEW}>
            <FeaturedTokensSection onShowAll={handleShowAllTokens} />
            <UpcomingTokensSection onShowAll={handleShowAllTokens} />
            <LeaderboardsPreviewSection onShowAll={handleShowAllLeaderboards} />
          </TabsContent>

          <TabsContent value={TABS.TOKENS}>
            <TokensTab />
          </TabsContent>

          <TabsContent value={TABS.LEADERBOARDS}>
            <LeaderboardsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ReputationPage;
