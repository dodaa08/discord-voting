"use client";

import React, { useEffect, useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import Table, { TableColumnInterface, TableValueInterface } from "../common/Table";
import { getLeaderboardData } from "~~/hooks/api-hooks";
import { shortenAddress } from "~~/utils/addressShort";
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
  accessor: (rowData: TableValueInterface) => `${rowData[ColumnType.REPUTATION]}%`,
  widthPercentage: 30,
  renderer: (value: string | number) => <p className="font-semibold">{value}</p>,
};

const columns = [POSITION_COLUMN, HOLDER_COLUMN, PERCENTAGE_COLUMN];

const ITEMS_PER_PAGE = 10;


const LeaderboardsTab = () => {
  const [leaderboardData, setLeaderboardData] = useState<TableValueInterface[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);
  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const data = await getLeaderboardData();
        const mappedData: TableValueInterface[] = data.map((item: any, index: number) => ({
          name: shortenAddress(item?.id)|| `Holder ${index + 1}`, 
          reputation: parseFloat(item.reputation).toFixed(2), 
        }));
        console.log(mappedData,"mappedß")
        setLeaderboardData(mappedData);
      } catch (err) {
        console.error("Failed to fetch leaderboard:", err);
      } finally {
        setLoadingLeaderboard(false);
      }
    }
  
    fetchLeaderboard();
  }, []);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(leaderboardData.length / ITEMS_PER_PAGE);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return leaderboardData.slice(start, start + ITEMS_PER_PAGE).map((item, index) => ({
      ...item,
      [ColumnType.POSITION]: start + index + 1,
    }));
  }, [currentPage]);

  return (
    <div className="max-w-[960px] mx-auto">
      <h2 className="font-bold text-[3.2rem] mb-[3.2rem] text-center">
        <span>Leaderboards</span>
      </h2>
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
