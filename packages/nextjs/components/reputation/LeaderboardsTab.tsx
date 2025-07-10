"use client";

import React, { useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import Table, { TableColumnInterface, TableValueInterface } from "../common/Table";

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

// Dummy data
const holdersData: TableValueInterface[] = Array.from({ length: 37 }, (_, i) => ({
  name: `Holder ${i + 1}`,
  reputation: (Math.random() * 100).toFixed(2),
}));

const LeaderboardsTab = () => {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(holdersData.length / ITEMS_PER_PAGE);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return holdersData.slice(start, start + ITEMS_PER_PAGE).map((item, index) => ({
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
