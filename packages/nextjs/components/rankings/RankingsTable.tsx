"use client";

import React, { useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { Spinner } from "../common/Spinner";
import Table from "~~/components/common/Table";
import { getColumns } from "~~/constants/rankingsTableColumns";
import { cn } from "~~/lib/utils";
import { RankingsRow } from "~~/types/types";

const ITEMS_PER_PAGE = 4;

const RankingsTable = ({
  data,
  isLoading,
  className,
}: {
  data: RankingsRow[];
  isLoading: boolean;
  className?: string;
}) => {
  const tokensColumns = getColumns();

  // 1. Keep track of current page
  const [currentPage, setCurrentPage] = useState<number>(1);

  // 2. Compute total pages based on array length
  const totalPages = Math.ceil((data?.length || 0) / ITEMS_PER_PAGE);

  // 3. Slice the data for the current page
  const activeTokens = useMemo(() => {
    if (!data) return [];
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    return data.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [data, currentPage]);

  if (isLoading)
    return (
      <div className="h-[30rem] w-full grid place-content-center table-wrapper">
        <Spinner />
      </div>
    );

  return (
    <div className={cn("table-wrapper", className)}>
      <div className="space-y-[1.6rem]">
        <Table values={activeTokens} columns={tokensColumns} />
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} sibling={1} />
      </div>
    </div>
  );
};

export default RankingsTable;
