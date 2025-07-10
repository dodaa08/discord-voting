import React, { useMemo, useState } from "react";
import Pagination from "../common/Pagination";
import { Spinner } from "../common/Spinner";
import Table from "~~/components/common/Table";
import { getColumns } from "~~/constants/tokenTableColumns";
import { cn } from "~~/lib/utils";
import { AccountProfileData, AccountProfileToken } from "~~/types/types";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";

const ITEMS_PER_PAGE = 4;

const TokensTable = ({
  tokens,
  isLoading,
  type = "tokens",
  className,
}: {
  tokens: AccountProfileToken[] | AccountProfileData["airdroppedTokens"] | undefined;
  isLoading: boolean;
  type?: "tokens" | "airdroppedTokens";
  className?: string;
}) => {
  const tokensColumns = getColumns({ type });

  const tokensMapped = tokens?.map(token => {
    const mappedToken: {
      id: string;
      symbol: string;
      metadata: {
        name: string;
        imageUrl: string | File | undefined | null;
      };
      userBalance?: string;
    } = {
      id: token.id,
      symbol: token.symbol,
      metadata: {
        name: token.name,
        imageUrl: parseIPFSMetadata(token.ipfsContent)?.imageUrl,
      },
    };

    if ("userBalance" in token) mappedToken["userBalance"] = token.userBalance;

    return mappedToken;
  });

  // 1. Keep track of current page
  const [currentPage, setCurrentPage] = useState<number>(1);

  // 2. Compute total pages based on array length
  const totalPages = Math.ceil((tokensMapped?.length || 0) / ITEMS_PER_PAGE);

  // 3. Slice the data for the current page
  const activeTokens = useMemo(() => {
    if (!tokensMapped) return [];
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    return tokensMapped.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [tokensMapped, currentPage]);

  if (isLoading)
    return (
      <div className="h-[30rem] w-full grid place-content-center table-wrapper">
        <Spinner />
      </div>
    );

  return (
    <div className={cn(className)}>
      <div className="space-y-[1.6rem]">
        <Table values={activeTokens} columns={tokensColumns} />
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} sibling={1} />
      </div>
    </div>
  );
};

export default TokensTable;
