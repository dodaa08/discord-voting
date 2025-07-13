"use client";

import React, { useState } from "react";
import { TabsContent } from "@radix-ui/react-tabs";
import TradeInfo from "~~/components/coin/BuyNSell";
import { Tabs, TabsList, TabsTrigger } from "~~/components/common/Tabs";
import CoinCard from "~~/components/home/DiscoverCoins/CoinCard";
import LeaderboardsTab from "~~/components/reputation/LeaderboardsTab";
import TokensTab from "~~/components/reputation/TokensTab";
import UpcomingMarquee from "~~/components/reputation/UpcomingMarquee";
import { BlockieAvatar } from "~~/components/scaffold-eth";
import { StarIcon, TrophyOutlineIcon, ZapIcon } from "~~/icons/symbols";
import { CultToken, TradeOptions } from "~~/types/types";

const exampleToken: CultToken = {
  airdropContract: "0x07cA12873d270BeB214C6D557Ebe6631518F5991",
  blockTimestamp: "2025-05-18T20:04:40Z",
  bondingCurvePercentage: 0,
  buyTxCount24h: 0,
  creatorHoldings: 0,
  holderCount: 4,
  id: "0x4ED2eD175D452CDC8C0812F51D153a4419546bf5",
  ipfsContent: `{"name":"salmonad","symbol":"SAL","description":"","imageUrl":"ipfs://QmcyU4KWgs28bBCykUzFgGqkwH59vb7dzqCDjgC7E3Zs32","socials":{"twitter":"x.com/monadverse"}}`,
  isGraduated: false,
  isWatchlisted: false,
  lastTraded: "2025-06-16T01:34:51.961023Z",
  marketCap: 1144040411960004200,
  name: "AWS",
  poolAddress: "0x0b4a90C46a2a8dF75338A4adb3f240dBF0De0a2b",
  sellTxCount24h: 0,
  symbol: "AWS",
  tokenCreator: "0x74d8dF0c2b9EDdFB23a15099BbcD0a35b80BaF90",
  topHolders: 0.04,
  totalAirdropRecipientCount: 4,
  volume: 710000000000000000,
  volume24h: 0,
};


const poolAddress: `0x${string}` = "0x0b4a90C46a2a8dF75338A4adb3f240dBF0De0a2b";
const subgraphDataFromQuery = {
  id: "0x4ED2eD175D452CDC8C0812F51D153a4419546bf5",
  tokenCreator: "0x74d8dF0c2b9EDdFB23a15099BbcD0a35b80BaF90",
  name: "AWS",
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
  isGraduated: false,
  blockTimestamp: "2025-05-18T20:04:40Z",
  poolAddress: "0x0b4a90C46a2a8dF75338A4adb3f240dBF0De0a2b",
  airdropContract: "0x07cA12873d270BeB214C6D557Ebe6631518F5991",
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

type Props = {
  onShowAll: () => void;
  setIsModalOpen: (val: boolean) => void;
};

// Featured tokens section
const FeaturedTokensSection = ({ onShowAll,setIsModalOpen }: Props) => (
  <div className="mb-[4rem] space-y-[2.4rem]">
    <SectionHeader icon={<StarIcon />}>
      <span>Featured</span>
      <span className="text-accent-500">tokens</span>
    </SectionHeader>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1.6rem]">
      {Array.from({ length: 8 }, (_, i) => (
        <CoinCard setIsModalOpen={setIsModalOpen} className={`z-${8 - i}`} key={i} token={exampleToken} rank={0} />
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleShowAllTokens = () => setActiveTab(TABS.TOKENS);
  const handleShowAllLeaderboards = () => setActiveTab(TABS.LEADERBOARDS);
  return (
    <div>
      {isModalOpen && (
        <div className="fixed w-full inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-transparent p-[2rem] rounded-md shadow-lg w-[90%] max-w-[600px]">
            <button
              className="absolute top-[1rem] right-[1rem] text-white hover:text-gray-600"
              onClick={() => setIsModalOpen(false)}
            >
              ✕
            </button>
            <div className=" tabs-wrapper">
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
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="border-b-white/20 border-b rounded-none w-full mb-[3.2rem]">
            <TabsList className="p-0">
              <TabTrigger value={TABS.OVERVIEW}>Overview</TabTrigger>
              <TabTrigger value={TABS.TOKENS}>Tokens</TabTrigger>
              <TabTrigger value={TABS.LEADERBOARDS}>Leaderboards</TabTrigger>
            </TabsList>
          </div>

          <TabsContent value={TABS.OVERVIEW}>
            <FeaturedTokensSection setIsModalOpen={setIsModalOpen} onShowAll={handleShowAllTokens} />
            <UpcomingTokensSection onShowAll={handleShowAllTokens} />
            <LeaderboardsPreviewSection onShowAll={handleShowAllLeaderboards} />
          </TabsContent>

          <TabsContent value={TABS.TOKENS}>
            <TokensTab setIsModalOpen={setIsModalOpen} />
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
