"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AddTokenButton from "~~/components/common/AddTokenButton";
import { Spinner } from "~~/components/common/Spinner";
import CoinCard from "~~/components/home/DiscoverCoins/CoinCard";
import UpcomingMarquee from "~~/components/reputation/UpcomingMarquee";
import { BlockieAvatar } from "~~/components/scaffold-eth";
import { tokens } from "~~/constants";
import { getLeaderboardData } from "~~/hooks/api-hooks";
import { StarIcon, TrophyOutlineIcon, ZapIcon } from "~~/icons/symbols";
import { shortenAddress } from "~~/utils/addressShort";
// import { useAuth } from "~~/components/AuthProvider";
// import { Dialog, DialogContent, DialogTrigger } from "~~/components/common/Dialog";
// import { useSwitchChain } from "wagmi";
// import { wagmiConfig } from "~~/services/web3/wagmiConfig";
// import { monadTestnet } from "viem/chains";
// import { Unplug } from "lucide-react";
// import toast from "react-hot-toast";
interface LeaderboardUser {
  id: string;
  reputation: string;
  displayAddress: string;
  rank: number;
}

// Component for section headers
const SectionHeader = ({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) => (
  <h2 className="flex items-center gap-[0.8rem] font-bold text-[2rem] leading-tight">
    {icon}
    {children}
  </h2>
);

// Component for "Show all" buttons
const ShowAllButton = ({
  children,
  href,
  ...props
}: {
  children: React.ReactNode;
  href: string;
  [key: string]: any;
}) => (
  <Link
    className="font-mono text-accent-500 hover:underline cursor-pointer transition-all duration-200"
    href={href}
    {...props}
  >
    {children}
  </Link>
);

// Component for leaderboard position with Olympic podium styling
const LeaderboardPosition = ({ user, rank }: { user: LeaderboardUser; rank: number }) => {
  const getRankBadgeStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-br from-yellow-400 to-yellow-500 text-black shadow-lg shadow-yellow-500/30";
      case 2:
        return "bg-gradient-to-br from-gray-300 to-gray-400 text-black shadow-lg shadow-gray-400/30";
      case 3:
        return "bg-gradient-to-br from-amber-600 to-amber-700 text-white shadow-lg shadow-amber-600/30";
      default:
        return "bg-white text-black";
    }
  };

  const getPodiumHeight = (rank: number) => {
    switch (rank) {
      case 1:
        return "mt-0"; // Highest position
      case 2:
        return "mt-[3rem]"; // Lower than 1st
      case 3:
        return "mt-[4rem]"; // Lowest position
      default:
        return "mt-[4rem]";
    }
  };

  const getAvatarSize = (rank: number) => {
    return rank === 1 ? 112 : 96; // Larger avatar for 1st place
  };

  return (
    <div
      className={`flex flex-col items-center gap-[1.6rem] group hover:scale-105 transition-transform duration-200 ${getPodiumHeight(rank)}`}
    >
      <div className="relative">
        <BlockieAvatar size={getAvatarSize(rank)} address={user.id} />
      </div>
      <div className="bg-white/5 hover:bg-white/10 transition-colors px-[1.6rem] py-[0.8rem] rounded-full border border-white/10">
        <p className="text-white font-mono text-sm">{user.displayAddress}</p>
      </div>
      <div className="flex flex-col gap-[0.8rem] items-center">
        <div className="text-center">
          <p className={`font-bold text-accent-500 ${rank === 1 ? "text-[2.4rem]" : "text-[2rem]"}`}>
            {parseFloat(user.reputation).toLocaleString()}
          </p>
          <p className="text-white/60 text-sm">Reputation</p>
        </div>
        <div
          className={`${rank === 1 ? "w-[4.5rem] h-[4.5rem]" : "w-[4rem] h-[4rem]"} rounded-full grid place-content-center font-bold text-lg ${getRankBadgeStyle(rank)}`}
        >
          {rank}
        </div>
      </div>
    </div>
  );
};

// Featured tokens section
const FeaturedTokensSection = () => (
  <div className="mb-[4rem] space-y-[2.4rem]">
    <SectionHeader icon={<StarIcon />}>
      <span>Featured</span>
      <span className="text-accent-500">tokens</span>
    </SectionHeader>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[1.6rem] justify-items-center">
      {tokens.map((token, i) => (
        <CoinCard
          stage={token.isGraduated ? "Live" : "Prebuy"}
          key={token.id}
          token={token}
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
    <div className="w-full">
      <UpcomingMarquee />
    </div>
    <div className="flex justify-end">
      <ShowAllButton href="/tokens">[Show all tokens]</ShowAllButton>
    </div>
  </div>
);

// Leaderboards preview section
const LeaderboardsPreviewSection = () => {
  const [topUsers, setTopUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTopUsers() {
      try {
        const data = await getLeaderboardData();
        const topThree: LeaderboardUser[] = data.slice(0, 3).map((item: any, index: number) => ({
          id: item.id,
          reputation: parseFloat(item.reputation).toFixed(2),
          displayAddress: shortenAddress(item.id),
          rank: index + 1,
        }));
        setTopUsers(topThree);
      } catch (error) {
        console.error("Failed to fetch leaderboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchTopUsers();
  }, []);

  return (
    <div className="flex flex-col items-center gap-[5.6rem]">
      <SectionHeader icon={<TrophyOutlineIcon />}>
        <span>Leaderboards</span>
      </SectionHeader>

      {loading ? (
        <div className="flex items-center justify-center py-[4rem]">
          <Spinner className="w-8 h-8" />
        </div>
      ) : (
        <div className="flex items-end gap-[3.2rem] justify-center flex-wrap">
          {/* Olympic podium order: 2nd, 1st, 3rd */}
          {topUsers.find(user => user.rank === 2) && (
            <LeaderboardPosition
              key={topUsers.find(user => user.rank === 2)!.id}
              user={topUsers.find(user => user.rank === 2)!}
              rank={2}
            />
          )}
          {topUsers.find(user => user.rank === 1) && (
            <LeaderboardPosition
              key={topUsers.find(user => user.rank === 1)!.id}
              user={topUsers.find(user => user.rank === 1)!}
              rank={1}
            />
          )}
          {topUsers.find(user => user.rank === 3) && (
            <LeaderboardPosition
              key={topUsers.find(user => user.rank === 3)!.id}
              user={topUsers.find(user => user.rank === 3)!}
              rank={3}
            />
          )}
        </div>
      )}

      <ShowAllButton href="/leaderboards" data-tour="leaderboard-link">
        [Show all leaderboards]
      </ShowAllButton>
    </div>
  );
};

const ReputationPage = () => {
  // const { isValidChain } = useAuth();
  // const { switchChain } = useSwitchChain({ config: wagmiConfig });
  return (
    <div>
      <div className="px-[var(--container-px)]">
        <FeaturedTokensSection />
        <UpcomingTokensSection />
        <LeaderboardsPreviewSection />
      </div>
      {/* <Dialog open={!isValidChain} onOpenChange={() => { }}>
        <DialogContent
          className="bg-primary-300 rounded-sm border-white/20 border text-center py-10 px-6 max-w-sm mx-auto"
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <h3 className="text-xl font-semibold text-red-400 mb-4">Wrong Network</h3>
          <p className="text-white/80 text-base">
            Please switch your chain to Monad Testnet to continue.
          </p>
          <button
            onClick={() => {
              switchChain({ chainId: monadTestnet.id });
              toast.success("Switching to Monad Testnet...");
            }}
            className="w-full py-[0.7rem] px-[1rem] bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.06] hover:border-red-500/30 text-white/70 hover:text-red-400 rounded-lg transition-all duration-200 group"
          >
            <div className="flex items-center justify-center gap-[0.6rem] text-sm">
              <Unplug className="w-3.5 h-3.5 group-hover:text-red-400 transition-colors" />
              <span className="font-medium text-red-400">Switch Chain</span>
            </div>
          </button>
        </DialogContent>
      </Dialog> */}
      <AddTokenButton />
    </div>
  );
};

export default ReputationPage;
