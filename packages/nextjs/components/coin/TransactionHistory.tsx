import React, { useState } from "react";
import { useParams } from "next/navigation";
import Pagination from "../common/Pagination";
import { Spinner } from "../common/Spinner";
import { useQuery } from "@tanstack/react-query";
import Table from "~~/components/common/Table";
import { columns } from "~~/constants/transactionTableColumn";
import { fetchTokenTrades } from "~~/graphql/graphQlClient2";
import { formatWeiValues, shortTimeAgo } from "~~/lib/utils";
import { TokenTrade } from "~~/types/types";

// Transform the raw trades into the shape your Table expects:
export const transformTrades = (trades: TokenTrade[]) => {
  return trades.map(trade => {
    return {
      account: trade.trader,
      type: trade.tradeType,
      eth: formatWeiValues(trade.ethAmount),
      token: formatWeiValues(trade.tokenAmount),
      date: shortTimeAgo(trade.timestamp, true),
      transaction: trade.transactionHash,
    };
  });
};

const ITEMS_PER_PAGE = 2;

function TransactionHistory() {
  const params = useParams();
  const tokenAddress = params?.id as `0x${string}`;
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, isError, isFetching, error } = useQuery({
    queryKey: ["tokenTrades", tokenAddress, currentPage],
    queryFn: () =>
      fetchTokenTrades(tokenAddress, {
        offset: (currentPage - 1) * ITEMS_PER_PAGE,
        limit: ITEMS_PER_PAGE,
      }),
  });

  if (isError) return <p>Error loading data: {String(error)}</p>;
  if (isLoading)
    return (
      <div className="h-[30rem] w-full grid place-content-center">
        <Spinner />
      </div>
    );

  // API now returns { trades: TokenTrade[]; totalCount: number }
  const trades = data;
  const totalCount = data?.length || 0;

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);
  const transformed = transformTrades(trades || []);

  return (
    <div className="space-y-[1.6rem]">
      {isFetching && <Spinner className="absolute top-4 right-4" />}
      <Table values={transformed} columns={columns} />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={page => setCurrentPage(page)}
        sibling={1}
      />
    </div>
  );
}

export default TransactionHistory;
