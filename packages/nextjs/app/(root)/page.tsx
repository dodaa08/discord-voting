"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

import { Spinner } from "~~/components/common/Spinner";
import CoinCard from "~~/components/home/DiscoverCoins/CoinCard";
import UpcomingMarquee from "~~/components/reputation/UpcomingMarquee";
import { BlockieAvatar } from "~~/components/scaffold-eth";
import { tokens } from "~~/constants";
import { getLeaderboardData } from "~~/hooks/api-hooks";
import { StarIcon, TrophyOutlineIcon, ZapIcon } from "~~/icons/symbols";
import { shortenAddress } from "~~/utils/addressShort";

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
        return "mt-[1.5rem] sm:mt-[2rem] lg:mt-[3rem]"; // Lower than 1st
      case 3:
        return "mt-[2rem] sm:mt-[2.5rem] lg:mt-[4rem]"; // Lowest position
      default:
        return "mt-[2rem] sm:mt-[2.5rem] lg:mt-[4rem]";
    }
  };

  const getAvatarSize = (rank: number) => {
    return rank === 1 ? 80 : 64; // Responsive avatar sizes - smaller for mobile
  };

  return (
    <div
      className={`flex flex-col items-center gap-[1rem] sm:gap-[1.6rem] group hover:scale-105 transition-transform duration-200 ${getPodiumHeight(rank)} sm:mt-0`}
    >
      {/* Avatar - responsive size */}
      <div className="relative">
        <BlockieAvatar size={rank === 1 ? 64 : 56} address={user.id} />
      </div>
      
      {/* Address badge */}
      <div className="bg-white/5 hover:bg-white/10 transition-colors px-[0.8rem] sm:px-[1.2rem] lg:px-[1.6rem] py-[0.4rem] sm:py-[0.6rem] lg:py-[0.8rem] rounded-full border border-white/10">
        <p className="text-white font-mono text-xs sm:text-sm">{user.displayAddress}</p>
      </div>
      <div className="flex flex-col gap-[0.8rem] items-center">
        <div className="text-center">
          <p className={`font-bold text-accent-500 ${rank === 1 ? "text-[1.3rem] sm:text-[2rem] lg:text-[2.4rem]" : "text-[1.1rem] sm:text-[1.8rem] lg:text-[2rem]"}`}>
            {parseFloat(user.reputation).toLocaleString()}
          </p>
          <p className="text-white/60 text-xs sm:text-sm">Reputation</p>
        </div>
        <div
          className={`${rank === 1 ? "w-[2.5rem] h-[2.5rem] sm:w-[3.5rem] sm:h-[3.5rem] lg:w-[4.5rem] lg:h-[4.5rem]" : "w-[2rem] h-[2rem] sm:w-[3rem] sm:h-[3rem] lg:w-[4rem] lg:h-[4rem]"} rounded-full grid place-content-center font-bold text-xs sm:text-base lg:text-lg ${getRankBadgeStyle(rank)}`}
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
    <SectionHeader icon={<ZapIcon />}>
      <span>Featured</span>
      <span className="text-accent-500">tokens</span>
    </SectionHeader>
    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-[1.6rem]">
      {tokens.map((token, i) => (
        <CoinCard
          stage={token.isGraduated ? "Live" : "Prebuy"}
          key={token.id}
          token={token}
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
        
        // Ensure data is an array
        if (!Array.isArray(data)) {
          console.warn('Leaderboard data is not an array:', data);
          setTopUsers([]);
          return;
        }
        
        const topThree: LeaderboardUser[] = data.slice(0, 3).map((item: any, index: number) => {
          // Handle both old format (id) and new format (user_id)
          const userId = item.user_id || item.id;
          
          // Skip items without valid user ID
          if (!userId) {
            console.warn('Missing user_id/id in leaderboard item:', item);
            return null;
          }
          
          return {
            id: userId,
            reputation: parseFloat(item.reputation || 0).toFixed(2),
            displayAddress: shortenAddress(userId),
            rank: index + 1,
          };
        }).filter(Boolean) as LeaderboardUser[]; // Remove null entries
        
        setTopUsers(topThree);
      } catch (error) {
        console.error('Failed to fetch leaderboard data:', error);
        setTopUsers([]);
      } finally {
        setLoading(false);
      }
    }

    fetchTopUsers();
  }, []);

  return (
    <div className="flex flex-col items-center gap-[5.6rem]">
      <SectionHeader icon={<TrophyOutlineIcon />}>
        <span>Leaderboard</span>
      </SectionHeader>

      {loading ? (
        <div className="flex items-center justify-center py-[4rem]">
          <Spinner className="w-8 h-8" />
        </div>
      ) : (
        <>
          {/* Mobile: Podium layout - 1st on top, 2nd and 3rd below */}
          <div className="block sm:hidden max-w-sm mx-auto">
            {/* First place - centered on top */}
            <div className="flex justify-center mb-[2rem]">
              {topUsers.find(user => user.rank === 1) && (
                <LeaderboardPosition
                  key={topUsers.find(user => user.rank === 1)!.id}
                  user={topUsers.find(user => user.rank === 1)!}
                  rank={1}
                />
              )}
            </div>
            
            {/* Second and third place - side by side */}
            <div className="flex justify-center gap-[2rem]">
              {topUsers.find(user => user.rank === 2) && (
                <LeaderboardPosition
                  key={topUsers.find(user => user.rank === 2)!.id}
                  user={topUsers.find(user => user.rank === 2)!}
                  rank={2}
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
          </div>

          {/* Desktop: Olympic podium order (2nd, 1st, 3rd) */}
          <div className="hidden sm:flex items-end gap-[1.6rem] sm:gap-[2.4rem] lg:gap-[3.2rem] justify-center flex-wrap max-w-4xl mx-auto">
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
        </>
      )}

      <ShowAllButton href="/leaderboards" data-tour="leaderboard-link">
        [Show leaderboard]
      </ShowAllButton>
    </div>
  );
};

const ReputationPage = () => {
  const [shouldShowPage, setShouldShowPage] = useState(false);

  useEffect(() => {
    const checkOnboardingStatus = () => {
      try {
        // Check if user has completed onboarding
        const hasSeenOnboarding = document.cookie.includes("hasSeenOnboarding=true");
        
        if (!hasSeenOnboarding) {
          // Use Next.js router instead of window.location for better handling
          window.location.replace("/onboarding");
          return;
        }
        
        // User has seen onboarding, show the main page
        setShouldShowPage(true);
      } catch (error) {
        console.error("Error checking onboarding status:", error);
        // If there's an error, default to showing onboarding
        window.location.replace("/onboarding");
      }
    };

    // Add a small delay to ensure proper hydration, especially on mobile
    const timer = setTimeout(checkOnboardingStatus, 50);
    return () => clearTimeout(timer);
  }, []);

  // Don't render anything until we've checked onboarding status
  if (!shouldShowPage) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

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
