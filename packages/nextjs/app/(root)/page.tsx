"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TabsContent } from "@radix-ui/react-tabs";
import { Tabs, TabsList, TabsTrigger } from "~~/components/common/Tabs";
import CoinCard from "~~/components/home/DiscoverCoins/CoinCard";
import UpcomingMarquee from "~~/components/reputation/UpcomingMarquee";
import { BlockieAvatar } from "~~/components/scaffold-eth";
import { tokens } from "~~/constants";
import { StarIcon, TrophyOutlineIcon, ZapIcon } from "~~/icons/symbols";
import { Popover, PopoverContent } from "~~/src/components/ui/popover";
import { TradeOptions } from "~~/types/types";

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

// Featured tokens section
const FeaturedTokensSection = () => (
  <div className="mb-[4rem] space-y-[2.4rem]">
    <SectionHeader icon={<StarIcon />}>
      <span>Featured</span>
      <span className="text-accent-500">tokens</span>
    </SectionHeader>
    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-[1.6rem]">
      {tokens.map((token, i) => (
        <CoinCard stage="Upcoming" key={token.id} token={token} rank={i + 1} className={`z-${tokens.length - i}`} />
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
  return (
    <div>
      <div className="px-[var(--container-px)]">
        <FeaturedTokensSection />
        <UpcomingTokensSection />
        <LeaderboardsPreviewSection />
      </div>
    </div>
  );
};

export default ReputationPage;
