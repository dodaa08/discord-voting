"use client";

import React, { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { Spinner } from "../common/Spinner";
import Table, { TableColumnInterface, TableValueInterface } from "../common/Table";
import { usePrivy } from "@privy-io/react-auth";
import { getLeaderboardData } from "~~/hooks/api-hooks";
import { shortenAddress } from "~~/utils/addressShort";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
export enum ColumnType {
  NAME = "name",
  REPUTATION = "reputation",
  POSITION = "position",
}

const POSITION_COLUMN: TableColumnInterface = {
  title: "#",
  accessor: (rowData: TableValueInterface) => rowData[ColumnType.POSITION],
  widthPercentage: 2,
  renderer: (value: string | number, rowData: TableValueInterface) => {
    let bgClass = "bg-white/5 text-white font-normal";
    if (value === 1) bgClass = "bg-green-500 text-black font-semibold";
    else if (value === 2) bgClass = "bg-red-500 text-black font-semibold";
    else if (value === 3) bgClass = "bg-yellow-500 text-black font-semibold";

    return <div className={`size-[3rem] rounded-full grid place-content-center ${bgClass}`}>{value}</div>;
  },
};
const HOLDER_COLUMN: TableColumnInterface = {
  title: "Name",
  accessor: (rowData: TableValueInterface) => rowData[ColumnType.NAME],
  widthPercentage: 10,
  renderer: (_: string | number, rowData: TableValueInterface) => {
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
  renderer: (value: string | number, rowData?: TableValueInterface) => {
    const position = rowData ? rowData[ColumnType.POSITION] : 0;
    let className = "font-normal text-white ";
    if (position === 1) {
      className = "font-semibold text-green-500 bg-green-900/50 border border-green-500";
    } else if (position === 2) {
      className = "font-semibold text-red-500 bg-red-900/50 border border-red-500";
    } else if (position === 3) {
      className = "font-semibold text-yellow-500 bg-yellow-900/50 border border-yellow-500";
    }

    return <p className={`px-[1.6rem] inline-block rounded-full py-[0.6rem] ${className}`}>{value}</p>;
  },
};

const columns = [POSITION_COLUMN, HOLDER_COLUMN, PERCENTAGE_COLUMN];

const ITEMS_PER_PAGE = 10;

const LeaderboardsTab = () => {
  const {user} = usePrivy();
  const accountAddress = user?.wallet?.address;

  const [leaderboardData, setLeaderboardData] = useState<TableValueInterface[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const data = await getLeaderboardData();
        const mappedData: TableValueInterface[] = data.map((item: any, index: number) => ({
          name: shortenAddress(item?.id) || `Holder ${index + 1}`,
          address:item?.id,
          reputation: parseFloat(item.reputation).toFixed(2),
          id: item.id, // retain full id for comparison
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
      [ColumnType.POSITION]: start + index + 1,
    }));
  }, [currentPage, leaderboardData]);

  const userRankData = useMemo(() => {
    console.log(accountAddress, "account");
    if (!accountAddress) return null;
    const index = leaderboardData.findIndex(item => item.id?.toLowerCase() === accountAddress.toLowerCase());
    if (index === -1) return null;
    return {
      ...leaderboardData[index],
      [ColumnType.POSITION]: index + 1,
    };
  }, [accountAddress, leaderboardData]);

  console.log(paginatedData);

  return (
    <div className="w-[960px] mx-auto">
      <h2 className="font-bold text-[3.2rem] mb-[3.2rem] text-center">
        <span>Leaderboards</span>
      </h2>
      {userRankData && (
        <div className="mb-[2rem] text-center text-white/90 bg-white/5 px-6 py-4 rounded-xl border border-white/10">
          <p className="text-[1.4rem] font-bold mb-1">Your Rank</p>
          <p className="text-[1.2rem]">
            <span className="font-semibold">Rank:</span> #{userRankData[ColumnType.POSITION]} &nbsp;|&nbsp;
            <span className="font-semibold">Score:</span> {userRankData[ColumnType.REPUTATION]}
          </p>
        </div>
      )}
      {paginatedData.length === 0 && (
        <div className="tabs-wrapper h-[60rem] grid place-content-center">
          <Spinner />
        </div>
      )}
      {paginatedData.length !== 0 && (
        <div className="tabs-wrapper">
          <Table values={paginatedData} columns={columns} />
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
