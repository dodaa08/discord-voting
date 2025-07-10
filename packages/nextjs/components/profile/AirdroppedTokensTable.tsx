import React, { useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import Table from "~~/components/common/Table";
import { getColumns } from "~~/constants/tokenTableColumns";
import { cn } from "~~/lib/utils";
import { AccountProfileData } from "~~/types/types";

const ITEMS_PER_PAGE = 4;

const AirdroppedTokensTable = ({
  airdroppedTokens,
  isLoading,
}: {
  airdroppedTokens: AccountProfileData["airdroppedTokens"] | undefined;
  isLoading: boolean;
}) => {
  const airdroppedTokensColumns = getColumns({ type: "airdroppedTokens" });

  // 1. Keep track of current page
  const [currentPage, setCurrentPage] = useState<number>(1);

  // 2. Compute total pages based on array length
  const totalPages = Math.ceil((airdroppedTokens?.length || 0) / ITEMS_PER_PAGE);

  // 3. Slice the data for the current page
  const pagedAirdrops = useMemo(() => {
    if (!airdroppedTokens) return [];
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    return airdroppedTokens.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [airdroppedTokens, currentPage]);

  return (
    <div className={cn("table-wrapper", isLoading && "animate-pulse")}>
      {isLoading ? (
        <div className="h-[30rem] w-full"></div>
      ) : (
        <>
          <Table values={pagedAirdrops} columns={airdroppedTokensColumns} />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            sibling={2}
            className="w-1/2"
          />
        </>
      )}
    </div>
  );
};

export default AirdroppedTokensTable;
