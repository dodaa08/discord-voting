"use client";

import React, { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import Table, { TableColumnInterface, TableValueInterface } from "../common/Table";
import { getLeaderboardData } from "~~/hooks/api-hooks";
import { shortenAddress } from "~~/utils/addressShort";
import { useUser } from "@account-kit/react";

export enum ColumnType {
  NAME = "name",
  REPUTATION = "reputation",
  POSITION = "position",
}

const POSITION_COLUMN: TableColumnInterface = {
  title: "#",
  accessor: (rowData: TableValueInterface) => rowData[ColumnType.POSITION],
  widthPercentage: 2,
  renderer: (value: string | number) => <div className="text-muted">{value}</div>,
};

const HOLDER_COLUMN: TableColumnInterface = {
  title: "Name",
  accessor: (rowData: TableValueInterface) => rowData[ColumnType.NAME],
  widthPercentage: 10,
  renderer: (value: string | number) => <div>{value}</div>,
};

const PERCENTAGE_COLUMN: TableColumnInterface = {
  title: "Reputation",
  accessor: (rowData: TableValueInterface) => `${rowData[ColumnType.REPUTATION]}`,
  widthPercentage: 30,
  renderer: (value: string | number) => <p className="font-semibold">{value}</p>,
};

const columns = [POSITION_COLUMN, HOLDER_COLUMN, PERCENTAGE_COLUMN];

const ITEMS_PER_PAGE = 10;

const LeaderboardsTab = () => {
  const user = useUser();
  const accountAddress = user?.address;

  const [leaderboardData, setLeaderboardData] = useState<TableValueInterface[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const data = await getLeaderboardData();
        const mappedData: TableValueInterface[] = data.map((item: any, index: number) => ({
          name: shortenAddress(item?.id) || `Holder ${index + 1}`,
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
    console.log(accountAddress,"account")
    if (!accountAddress) return null;
    const index = leaderboardData.findIndex(item => item.id?.toLowerCase() === accountAddress.toLowerCase());
    if (index === -1) return null;
    return {
      ...leaderboardData[index],
      [ColumnType.POSITION]: index + 1,
    };
  }, [accountAddress, leaderboardData]);

  console.log(leaderboardData,"userRank")

  return (
    <div className="max-w-[960px] mx-auto">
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

      <div className="tabs-wrapper">
        <Table values={paginatedData} columns={columns} />
        <Pagination
          currentPage={currentPage}
          onPageChange={page => setCurrentPage(page)}
          sibling={1}
          totalPages={totalPages}
        />
      </div>
    </div>
  );
};

export default LeaderboardsTab;
