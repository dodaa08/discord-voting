"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getAddress, isAddress } from "viem";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
import Pagination from "../common/Pagination";
import { Spinner } from "../common/Spinner";
import Table, { TableColumnInterface, TableValueInterface } from "../common/Table";
import SearchResultModal from "./SearchResultModal";
import { usePrivy } from "@privy-io/react-auth";
import { Search } from "lucide-react";
import { getLeaderboardData, getUserRank } from "~~/hooks/api-hooks";
import { shortenAddress } from "~~/utils/addressShort";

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
      <div className={`size-6 sm:size-[3rem] rounded-full grid place-content-center text-xs sm:text-base ${bgClass}`}>
        {value}
      </div>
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

    // Format large numbers for mobile display
    const numericValue = parseFloat(value);
    const displayValue = numericValue >= 1000 
      ? numericValue.toLocaleString() 
      : value;

    return (
      <div className={`px-2 sm:px-[1.6rem] inline-block rounded-full py-1 sm:py-[0.6rem] text-xs sm:text-base ${className}`}>
        <span className="whitespace-nowrap">{displayValue}</span>
      </div>
    );
  },
};

const columns = [POSITION_COLUMN, HOLDER_COLUMN, PERCENTAGE_COLUMN];

const ITEMS_PER_PAGE = 10;

const LeaderboardsTab = () => {
  const { user } = usePrivy();
  const accountAddress = user?.wallet?.address;

  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchAddress, setSearchAddress] = useState("");
  const [searchResult, setSearchResult] = useState<LeaderboardEntry | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchNotFound, setSearchNotFound] = useState(false);
  const [lastSearchTerm, setLastSearchTerm] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);

  // Countdown timer state - using same logic as trading cards
  const [timeUntilRefresh, setTimeUntilRefresh] = useState({ hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 });

  // Calculate time until next refresh (8PM and 8AM PST daily) - Vercel-compatible
  useEffect(() => {
    const getNextRefreshTime = () => {
      const now = new Date();
      
      // Create a date object representing "now" in PST timezone
      const nowInPST = new Date(now.toLocaleString("en-US", {timeZone: "America/Los_Angeles"}));
      const currentPSTHour = nowInPST.getHours();
      
      // Determine next refresh time in PST
      let nextRefreshHour: number;
      let nextRefreshDay = 0; // 0 = today, 1 = tomorrow
      
      if (currentPSTHour < 8) {
        // Next refresh is today at 8AM PST
        nextRefreshHour = 8;
        nextRefreshDay = 0;
      } else if (currentPSTHour < 20) {
        // Next refresh is today at 8PM PST
        nextRefreshHour = 20;
        nextRefreshDay = 0;
      } else {
        // Next refresh is tomorrow at 8AM PST
        nextRefreshHour = 8;
        nextRefreshDay = 1;
      }
      
      // Create the next refresh time in PST
      const nextRefreshInPST = new Date(nowInPST);
      nextRefreshInPST.setDate(nextRefreshInPST.getDate() + nextRefreshDay);
      nextRefreshInPST.setHours(nextRefreshHour, 0, 0, 0);
      
      // Convert back to user's local timezone
      // The trick is to get the time difference between PST and local time
      const localNow = new Date();
      const pstNow = new Date(localNow.toLocaleString("en-US", {timeZone: "America/Los_Angeles"}));
      const timezoneOffset = localNow.getTime() - pstNow.getTime();
      
      // Apply the timezone offset to get the correct local time
      return nextRefreshInPST.getTime() + timezoneOffset;
    };

    const calculateTimeUntilRefresh = () => {
      const now = Date.now();
      const refreshTime = getNextRefreshTime();
      const timeDiff = refreshTime - now;

      if (timeDiff <= 0) {
        return { hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 };
      }

      const totalSeconds = Math.floor(timeDiff / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      return { hours, minutes, seconds, totalSeconds };
    };

    const updateTimer = () => {
      const newTimeRemaining = calculateTimeUntilRefresh();
      setTimeUntilRefresh(newTimeRemaining);

      // Reset timer when it reaches zero (recalculate next refresh time)
      if (newTimeRemaining.totalSeconds <= 0) {
        // Recalculate for the next refresh cycle
        setTimeout(updateTimer, 1000);
      }
    };

    updateTimer(); // Initial calculation
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const data = await getLeaderboardData();

        // Ensure data is an array
        if (!Array.isArray(data)) {
          console.warn('Leaderboard data is not an array:', data);
          setLeaderboardData([]);
          return;
        }

        const mappedData: LeaderboardEntry[] = data.map((item: any, index: number) => {
          // Handle both old format (id) and new format (user_id)
          const userId = item.user_id || item.id;
          const rank = item.global_rank || (index + 1);
          const reputation = item.reputation || 0;
          
          // Ensure userId exists
          if (!userId) {
            console.warn('Missing user_id/id in leaderboard item:', item);
            return null;
          }
          
          return {
            name: shortenAddress(userId) || `Holder ${index + 1}`,
            address: userId,
            reputation: parseFloat(reputation.toString()).toFixed(2),
            id: userId, // retain full user_id for comparison
            position: rank, // Use global_rank from API or fallback to index
          };
        }).filter(Boolean) as LeaderboardEntry[]; // Remove null entries
        
        setLeaderboardData(mappedData);
      } catch (err) {
        console.error('Error fetching leaderboard data:', err);
        setLeaderboardData([]);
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

    // Normalize address to checksum format before API call
    let checksumAddress: string;
    try {
      if (isAddress(accountAddress)) {
        checksumAddress = getAddress(accountAddress as `0x${string}`);
      } else {
        console.error('Invalid address format:', accountAddress);
        return;
      }
    } catch (error) {
      console.error('Error normalizing address:', accountAddress, error);
      return;
    }

    setLoadingUserRank(true);
    getUserRank(checksumAddress)
      .then(rankData => {
        if (rankData && (rankData.global_rank || rankData.global_rank === 0) && rankData.reputation !== undefined) {
          const userData = {
            id: checksumAddress,
            address: checksumAddress,
            name: shortenAddress(checksumAddress),
            reputation: parseFloat(rankData.reputation.toString()).toFixed(2),
            position: rankData.global_rank,
          };
          setUserRankData(userData);
        } else {
          setUserRankData(null);
        }
      })
      .catch(error => {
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
    setSearchError(null);
    const searchTerm = searchAddress.trim();
    setLastSearchTerm(searchTerm);

    // Normalize search address to checksum format before API call
    let checksumSearchTerm: string;
    try {
      if (isAddress(searchTerm)) {
        checksumSearchTerm = getAddress(searchTerm as `0x${string}`);
      } else {
        setSearchError(`Invalid Ethereum address format: ${searchTerm}`);
        setIsSearching(false);
        return;
      }
    } catch (error) {
      setSearchError(`Invalid address format: ${searchTerm}`);
      setIsSearching(false);
      return;
    }

    try {
      // Always use the new API endpoint for search
      const rankData = await getUserRank(checksumSearchTerm);

      if (rankData && (rankData.global_rank || rankData.global_rank === 0) && rankData.reputation !== undefined) {
        const result = {
          id: checksumSearchTerm,
          address: checksumSearchTerm,
          name: shortenAddress(checksumSearchTerm),
          reputation: parseFloat(rankData.reputation.toString()).toFixed(2),
          position: rankData.global_rank,
        };
        setSearchResult(result);
        setSearchNotFound(false);
        setShowSearchModal(true);

        // If user is in top 200, navigate to their page in the leaderboard
        if (rankData.global_rank <= 200) {
          const resultPage = Math.ceil(rankData.global_rank / ITEMS_PER_PAGE);
          setCurrentPage(resultPage);
        }
      } else {
        setSearchResult(null);
        setSearchNotFound(true);
        setShowSearchModal(true);
      }
    } catch (apiError) {
      setSearchResult(null);
      setSearchNotFound(true);
      setShowSearchModal(true);
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchAddress("");
    setSearchResult(null);
    setSearchNotFound(false);
    setLastSearchTerm("");
    setSearchError(null);
  };

  const closeSearchModal = () => {
    setShowSearchModal(false);
  };

  // Prepare modal data
  const modalResult = searchResult ? {
    address: searchResult.address,
    rank: searchResult.position,
    score: searchResult.reputation,
    isOutsideTop100: searchResult.position > 200,
  } : null;

  return (
    <>
      <SearchResultModal
        isOpen={showSearchModal}
        onClose={closeSearchModal}
        result={modalResult}
        notFound={searchNotFound}
        searchTerm={lastSearchTerm}
      />

      <div className="w-full max-w-[960px] mx-auto px-3 sm:px-[1.6rem]">
        <div className="text-center mb-6 sm:mb-[3.2rem]">
          <h2 className="font-bold text-[1.8rem] sm:text-[2.4rem] lg:text-[3.2rem] mb-2">
            <span>Leaderboard</span>
          </h2>
          {!loadingLeaderboard && leaderboardData.length > 0 && (
            <p className="text-white/60 text-[1rem] sm:text-[1.2rem]">
              Be in top 1000 to make it to the diamond hands list
            </p>
          )}
        </div>

        {/* Search Form */}
        <div className="mb-4 sm:mb-[2rem]">
          <form onSubmit={handleSearch} className="flex items-center">
            <div className="relative flex-grow">
              <input
                type="text"
                value={searchAddress}
                onChange={e => setSearchAddress(e.target.value)}
                placeholder="Search wallet address..."
                className="w-full bg-[#1a1a1a] border border-[#333] rounded-l-md px-3 sm:px-[1.2rem] py-2 sm:py-[1rem] text-sm sm:text-[1.4rem] focus:outline-none text-white placeholder:text-white/40"
              />
              {searchAddress && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-2 sm:right-[1rem] top-1/2 -translate-y-1/2 text-white/50 hover:text-white text-sm"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={isSearching || !searchAddress.trim()}
              className="bg-slate-700/50 hover:bg-slate-600/50 disabled:bg-slate-700/30 text-white font-medium px-3 sm:px-[2rem] py-2 sm:py-[1rem] rounded-r-md flex items-center justify-center border border-slate-600/30 transition-colors"
            >
              {isSearching ? (
                <Spinner className="size-4 sm:size-[1.6rem]" />
              ) : (
                <>
                  <Search className="size-4 sm:size-[1.6rem] sm:mr-2" />
                  <span className="hidden sm:inline">Search</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* User's Rank */}
        {accountAddress && (
          <div className="mb-4 sm:mb-[2rem] text-center text-white bg-white/5 border border-white/10 px-3 sm:px-6 py-3 sm:py-4 rounded-md">
            <p className="text-sm sm:text-[1.6rem] font-bold mb-3 sm:mb-4">Your Rank</p>
            {loadingUserRank ? (
              <div className="flex justify-center">
                <Spinner className="size-4 sm:size-[1.6rem]" />
              </div>
            ) : userRankData ? (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">
                <span className="text-xs sm:text-[1.4rem] whitespace-nowrap">
                  Rank: #{userRankData.position.toLocaleString()}
                </span>
                <span className="hidden sm:inline text-[1.4rem]">|</span>
                <span className="text-xs sm:text-[1.4rem] whitespace-nowrap">
                  Score: {parseFloat(userRankData.reputation).toLocaleString()}
                </span>
              </div>
            ) : (
              <p className="text-xs sm:text-[1.4rem] text-white/70 px-2">
                You do not have a score yet. Trade tokens launched on Cult to get a score.
              </p>
            )}
          </div>
        )}

        {paginatedData.length === 0 && loadingLeaderboard && (
          <div className="tabs-wrapper w-full h-[20rem] sm:h-[40rem] grid place-content-center">
            <Spinner />
          </div>
        )}

        {paginatedData.length === 0 && !loadingLeaderboard && (
          <div className="tabs-wrapper h-[15rem] sm:h-[20rem] grid place-content-center">
            <p className="text-sm sm:text-[1.6rem] text-white/60 text-center px-4">No leaderboard data available</p>
          </div>
        )}

        {paginatedData.length !== 0 && (
          <div className="tabs-wrapper">
            {/* Refresh timer - blends with table */}
            <div className="text-right mb-2 text-white/50 text-xs sm:text-[1rem] font-mono">
              Refreshes in {String(timeUntilRefresh.hours).padStart(2, "0")}:
              {String(timeUntilRefresh.minutes).padStart(2, "0")}:{String(timeUntilRefresh.seconds).padStart(2, "0")}
            </div>

            <Table values={paginatedData} columns={columns} highlightedRowId={searchResult?.id} />

            {/* Pagination with additional info */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-3 sm:mt-4 gap-2 sm:gap-4">
              <div className="text-white/60 text-xs sm:text-sm order-2 sm:order-1">
                Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, leaderboardData.length)} of {leaderboardData.length.toLocaleString()} users
              </div>
              <div className="order-1 sm:order-2">
                <Pagination
                  currentPage={currentPage}
                  onPageChange={page => setCurrentPage(page)}
                  sibling={1}
                  totalPages={totalPages}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default LeaderboardsTab;
