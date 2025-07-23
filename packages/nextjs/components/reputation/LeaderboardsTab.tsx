"use client";

import React, { useEffect, useMemo, useState } from "react";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
import Pagination from "../common/Pagination";
import { Spinner } from "../common/Spinner";
import Table, { TableColumnInterface, TableValueInterface } from "../common/Table";
import { usePrivy } from "@privy-io/react-auth";
import { Search } from "lucide-react";
import { getLeaderboardData, getUserRank } from "~~/hooks/api-hooks";
import { shortenAddress } from "~~/utils/addressShort";
import { notification } from "~~/utils/scaffold-eth";

export enum ColumnType {
  NAME = "name",
  REPUTATION = "reputation",
  POSITION = "position",
}

// Define a more specific type for our leaderboard data
interface LeaderboardEntry extends TableValueInterface {
  id: string;
  address: string;
  name: string;
  reputation: string;
  position: number;
}



const POSITION_COLUMN: TableColumnInterface = {
  title: "#",
  accessor: (rowData: TableValueInterface) => rowData[ColumnType.POSITION],
  widthPercentage: 2,
  renderer: (value: any, rowData?: TableValueInterface) => {
    if (!rowData) return value;

    let bgClass = "bg-white/5 text-white font-normal";
    if (value === 1) bgClass = "bg-green-500 text-black font-semibold";
    else if (value === 2) bgClass = "bg-red-500 text-black font-semibold";
    else if (value === 3) bgClass = "bg-yellow-500 text-black font-semibold";

    return (
      <div className={`size-[1.4rem] sm:size-[3rem] rounded-full grid place-content-center ${bgClass}`}>{value}</div>
    );
  },
};
const HOLDER_COLUMN: TableColumnInterface = {
  title: "Name",
  accessor: (rowData: TableValueInterface) => rowData[ColumnType.NAME],
  widthPercentage: 10,
  renderer: (_: any, rowData?: TableValueInterface) => {
    if (!rowData) return null;
    const fullAddress = rowData.address;
    return (
      <div className="flex items-center gap-2">
        <CopyAddressToClipboard address={fullAddress} />
      </div>
    );
  },
};
const PERCENTAGE_COLUMN: TableColumnInterface = {
  title: "Reputation",
  accessor: (rowData: TableValueInterface) => `${rowData[ColumnType.REPUTATION]}`,
  widthPercentage: 30,
  renderer: (value: any, rowData?: TableValueInterface) => {
    const position = rowData ? rowData[ColumnType.POSITION] : 0;
    let className = "font-normal text-white ";
    if (position === 1) {
      className = "font-semibold text-green-500 bg-green-900/50 border border-green-500";
    } else if (position === 2) {
      className = "font-semibold text-red-500 bg-red-900/50 border border-red-500";
    } else if (position === 3) {
      className = "font-semibold text-yellow-500 bg-yellow-900/50 border border-yellow-500";
    }

    return (
      <p className={`sm:px-[1.6rem] px-[0.8rem] inline-block rounded-full py-[0.4rem] sm:py-[0.6rem] ${className}`}>
        {value}
      </p>
    );
  },
};

const columns = [POSITION_COLUMN, HOLDER_COLUMN, PERCENTAGE_COLUMN];

const ITEMS_PER_PAGE = 10;

// Custom notification content for search results
const SearchResultNotification = ({ address, rank, score, isOutsideTop100 }: { address: string; rank: number; score: string; isOutsideTop100?: boolean }) => {
  return (
    <div className="flex flex-col ml-1">
      <p className="text-[1.4rem] font-bold mb-1">Search Result</p>
      <p className="text-[1.2rem]">
        <span className="font-semibold">Address:</span> {shortenAddress(address)} &nbsp;|&nbsp;
        <span className="font-semibold">Rank:</span> #{rank} &nbsp;|&nbsp;
        <span className="font-semibold">Score:</span> {score}
      </p>
      {isOutsideTop100 && (
        <p className="text-[1rem] text-yellow-400 mt-1">
          * This user is ranked outside the top 100
        </p>
      )}
    </div>
  );
};

// Custom notification content for not found
const NotFoundNotification = ({ searchTerm }: { searchTerm: string }) => {
  return (
    <div className="flex flex-col ml-1">
      <p className="text-[1.4rem] font-bold mb-1">Address Not Found</p>
      <p className="text-[1.2rem]">
        <span className="font-semibold">{shortenAddress(searchTerm)}</span> is not in the reputation list.
      </p>
    </div>
  );
};

const LeaderboardsTab = () => {
  const { user } = usePrivy();
  const accountAddress = user?.wallet?.address;

  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchAddress, setSearchAddress] = useState("");
  const [searchResult, setSearchResult] = useState<LeaderboardEntry | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Countdown timer state
  const [timeUntilRefresh, setTimeUntilRefresh] = useState({ hours: 0, minutes: 0, seconds: 0 });

  // Calculate time until next refresh (24 hours from now - you can adjust this)
  useEffect(() => {
    const calculateTimeUntilRefresh = () => {
      // For demo purposes, let's say refresh happens at midnight UTC every day
      // You can adjust this logic based on your actual refresh schedule
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
      tomorrow.setUTCHours(0, 0, 0, 0); // Set to midnight UTC

      const timeDiff = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(timeDiff / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

      setTimeUntilRefresh({ hours, minutes, seconds });
    };

    calculateTimeUntilRefresh();
    const interval = setInterval(calculateTimeUntilRefresh, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const data = await getLeaderboardData();
        const mappedData: LeaderboardEntry[] = data.map((item: any, index: number) => ({
          name: shortenAddress(item?.id) || `Holder ${index + 1}`,
          address: item?.id,
          reputation: parseFloat(item.reputation).toFixed(2),
          id: item.id, // retain full id for comparison
          position: index + 1, // Add position directly to the data
        }));
        setLeaderboardData(mappedData);
      } catch (err) {
        console.error("Failed to fetch leaderboard:", err);
      } finally {
        setLoadingLeaderboard(false);
      }
    }

    fetchLeaderboard();
  }, []);

  const totalPages = Math.ceil(leaderboardData.length / ITEMS_PER_PAGE);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return leaderboardData.slice(start, start + ITEMS_PER_PAGE).map((item, index) => ({
      ...item,
      position: start + index + 1,
    }));
  }, [currentPage, leaderboardData]);

  const [userRankData, setUserRankData] = useState<LeaderboardEntry | null>(null);
  const [loadingUserRank, setLoadingUserRank] = useState(false);

  // Fetch user rank data - Always use new API for everyone
  useEffect(() => {
    if (!accountAddress) return;

    console.log("👤 Fetching user rank for:", accountAddress);
    setLoadingUserRank(true);
    getUserRank(accountAddress)
      .then(rankData => {
        console.log("👤 User rank API response:", rankData);
        if (rankData && rankData.global_rank && rankData.reputation !== undefined && rankData.reputation !== null) {
          const userData = {
            id: accountAddress,
            address: accountAddress,
            name: shortenAddress(accountAddress),
            reputation: parseFloat(rankData.reputation.toString()).toFixed(2),
            position: rankData.global_rank,
          };
          console.log("👤 Setting user rank data:", userData);
          setUserRankData(userData);
        } else {
          console.log("👤 No valid user rank data - user has no score");
          setUserRankData(null);
        }
      })
      .catch(error => {
        console.error("👤 Failed to fetch user rank:", error);
        setUserRankData(null);
      })
      .finally(() => {
        setLoadingUserRank(false);
      });
  }, [accountAddress]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchAddress.trim()) return;

    setIsSearching(true);
    const searchTerm = searchAddress.trim();
    console.log("🔍 Starting API search for:", searchTerm);

    try {
      // Always use the new API endpoint for search
      const rankData = await getUserRank(searchTerm);
      console.log("📡 API Response:", rankData);

      if (rankData && rankData.global_rank && rankData.reputation !== undefined && rankData.reputation !== null) {
        const result = {
          id: searchTerm,
          address: searchTerm,
          name: shortenAddress(searchTerm),
          reputation: parseFloat(rankData.reputation.toString()).toFixed(2),
          position: rankData.global_rank,
        };
        setSearchResult(result);

        console.log("✅ Found via API:", result);

        // Determine if user is outside top 100
        const isOutsideTop100 = rankData.global_rank > 100;

        // Show success notification
        notification.success(
          <SearchResultNotification
            address={result.address}
            rank={result.position}
            score={result.reputation}
            isOutsideTop100={isOutsideTop100}
          />,
          { duration: 5000 },
        );

        // If user is in top 100, navigate to their page in the leaderboard
        if (!isOutsideTop100) {
          const resultPage = Math.ceil(rankData.global_rank / ITEMS_PER_PAGE);
          setCurrentPage(resultPage);
        }
      } else {
        console.log("❌ No valid data from API");
        setSearchResult(null);
        notification.error(<NotFoundNotification searchTerm={searchTerm} />, { duration: 5000 });
      }
    } catch (apiError) {
      console.error("❌ API search error:", apiError);
      setSearchResult(null);
      notification.error(<NotFoundNotification searchTerm={searchTerm} />, { duration: 5000 });
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchAddress("");
    setSearchResult(null);
  };

  return (
    <div className="w-auto sm:w-[960px] mx-auto px-[1.6rem]">
      <h2 className="font-bold text-[2.4rem] sm:text-[3.2rem] mb-[3.2rem] text-center">
        <span>Leaderboard</span>
      </h2>

      {/* Search Form */}
      <div className="mb-[2rem]">
        <form onSubmit={handleSearch} className="flex items-center">
          <div className="relative flex-grow">
            <input
              type="text"
              value={searchAddress}
              onChange={e => setSearchAddress(e.target.value)}
              placeholder="0x464122290781c576BFEffadF401D5eBe426DF470"
              className="w-full bg-[#1a1a1a] border border-[#333] rounded-l-md px-[1.2rem] py-[1rem] text-[1.4rem] focus:outline-none text-white"
            />
            {searchAddress && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-[1rem] top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isSearching || !searchAddress.trim()}
            className="bg-[#c1ff00] hover:bg-[#d4ff4d] disabled:bg-[#c1ff00]/50 text-black font-bold px-[2rem] py-[1rem] rounded-r-md flex items-center justify-center"
          >
            {isSearching ? (
              <Spinner className="size-[1.6rem]" />
            ) : (
              <>
                <Search className="size-[1.6rem] mr-2" />
                <span>Search</span>
              </>
            )}
          </button>
        </form>


      </div>

      {/* User's Rank */}
      {accountAddress && (
        <div className="mb-[2rem] text-center text-white bg-white/5 border border-white/10 px-6 py-4 rounded-md">
          <p className="text-[1.6rem] font-bold mb-1">Your Rank</p>
          {loadingUserRank ? (
            <div className="flex justify-center">
              <Spinner className="size-[1.6rem]" />
            </div>
          ) : userRankData ? (
            <p className="text-[1.4rem]">
              Rank: #{userRankData.position} | Score: {userRankData.reputation}
            </p>
          ) : (
            <p className="text-[1.4rem] text-white/70">
              You do not have a score yet. Trade tokens launched on Cult to get a score.
            </p>
          )}
        </div>
      )}

      {paginatedData.length === 0 && loadingLeaderboard && (
        <div className="tabs-wrapper w-[400px] sm:w-auto h-[40rem] sm:h-[60rem] grid place-content-center">
          <Spinner />
        </div>
      )}

      {paginatedData.length === 0 && !loadingLeaderboard && (
        <div className="tabs-wrapper h-[20rem] grid place-content-center">
          <p className="text-[1.6rem] text-white/60">No leaderboard data available</p>
        </div>
      )}

      {paginatedData.length !== 0 && (
        <div className="tabs-wrapper">
          {/* Refresh timer - blends with table */}
          <div className="text-right mb-[0.8rem] text-white/50 text-[0.8rem] font-mono">
            Refreshes in {String(timeUntilRefresh.hours).padStart(2, '0')}:
            {String(timeUntilRefresh.minutes).padStart(2, '0')}:
            {String(timeUntilRefresh.seconds).padStart(2, '0')}
          </div>

          <Table values={paginatedData} columns={columns} highlightedRowId={searchResult?.id} />
          <Pagination
            currentPage={currentPage}
            onPageChange={page => setCurrentPage(page)}
            sibling={1}
            totalPages={totalPages}
          />
        </div>
      )}
    </div>
  );
};

export default LeaderboardsTab;
