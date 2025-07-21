"use client";

import React, { useEffect, useMemo, useState } from "react";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
import Pagination from "../common/Pagination";
import { Spinner } from "../common/Spinner";
import Table, { TableColumnInterface, TableValueInterface } from "../common/Table";
import { usePrivy } from "@privy-io/react-auth";
import { Search } from "lucide-react";
import { getLeaderboardData } from "~~/hooks/api-hooks";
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
const SearchResultNotification = ({ address, rank, score }: { address: string; rank: number; score: string }) => {
  return (
    <div className="flex flex-col ml-1">
      <p className="text-[1.4rem] font-bold mb-1">Search Result</p>
      <p className="text-[1.2rem]">
        <span className="font-semibold">Address:</span> {shortenAddress(address)} &nbsp;|&nbsp;
        <span className="font-semibold">Rank:</span> #{rank} &nbsp;|&nbsp;
        <span className="font-semibold">Score:</span> {score}
      </p>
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

  const userRankData = useMemo(() => {
    if (!accountAddress) return null;
    const index = leaderboardData.findIndex(item => item.id?.toLowerCase() === accountAddress.toLowerCase());
    if (index === -1) return null;
    return {
      ...leaderboardData[index],
      position: index + 1,
    };
  }, [accountAddress, leaderboardData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchAddress.trim()) return;

    setIsSearching(true);

    try {
      // Normalize the search address to lowercase for case-insensitive comparison
      const normalizedSearch = searchAddress.toLowerCase();
      const searchTerm = searchAddress.trim();

      // Find the address in the leaderboard data
      const index = leaderboardData.findIndex(
        item =>
          item.id?.toLowerCase().includes(normalizedSearch) || item.address?.toLowerCase().includes(normalizedSearch),
      );

      if (index !== -1) {
        const result = {
          ...leaderboardData[index],
          position: index + 1,
        };
        setSearchResult(result);

        // Show success notification
        notification.success(
          <SearchResultNotification address={result.address} rank={result.position} score={result.reputation} />,
          { duration: 5000 },
        );

        // Navigate to the page containing this result
        const resultPage = Math.ceil((index + 1) / ITEMS_PER_PAGE);
        setCurrentPage(resultPage);
      } else {
        setSearchResult(null);

        // Show error notification
        notification.error(<NotFoundNotification searchTerm={searchTerm} />, { duration: 5000 });
      }
    } catch (err) {
      console.error("Search error:", err);
      notification.error("An error occurred while searching");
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
        <span>Leaderboards</span>
      </h2>

      {/* Search Form */}
      <div className="mb-[2rem]">
        <form onSubmit={handleSearch} className="flex sm:flex-row flex-col gap-2">
          <div className="relative flex-grow">
            <input
              type="text"
              value={searchAddress}
              onChange={e => setSearchAddress(e.target.value)}
              placeholder="Search by wallet address..."
              className="w-full bg-white/5 border border-white/10 rounded-md px-[1.2rem] py-[0.8rem] text-[1.2rem] sm:px-[1.6rem] sm:py-[1rem] sm:text-[1.4rem] focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
            />
            {searchAddress && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-[4.8rem] top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isSearching || !searchAddress.trim()}
            className="bg-accent-500 hover:bg-accent-600 disabled:bg-accent-500/50 text-black font-bold sm:px-[1.6rem] sm:py-[1rem] rounded-sm flex items-center sm:justify-start justify-center gap-2 py-[0.6rem] px-[0.8rem]"
          >
            {isSearching ? (
              <Spinner className="size-[1rem] sm:size-[1.6rem]" />
            ) : (
              <Search className="size-[1rem] sm:size-[1.6rem]" />
            )}
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* User's Rank */}
      {userRankData && (
        <div className="mb-[2rem] text-center text-white/90 bg-white/5 px-6 py-4 rounded-xl border border-white/10">
          <p className="text-[1.4rem] font-bold mb-1">Your Rank</p>
          <p className="text-[1.2rem]">
            <span className="font-semibold">Rank:</span> #{userRankData.position} &nbsp;|&nbsp;
            <span className="font-semibold">Score:</span> {userRankData.reputation}
          </p>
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
