"use client";

import { useState } from "react";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
import Pagination from "../common/Pagination";
import { Spinner } from "../common/Spinner";
import { Address } from "../scaffold-eth";
import { useQuery } from "@tanstack/react-query";
import { Address as AddressType, formatEther } from "viem";
import Table, { TableColumnInterface, TableValueInterface } from "~~/components/common/Table";
import { fetchHolderDistribution, fetchTopHolders } from "~~/graphql/graphQlClient2";
import { UserIcon } from "~~/icons/symbols";
import { useTokenStore } from "~~/stores/tokenStore";

export enum ColumnType {
  HOLDER = "holder",
  PERCENTAGE = "percentage",
}

const HOLDER_COLUMN: TableColumnInterface = {
  title: "Holder",
  accessor: (rowData: TableValueInterface) => rowData[ColumnType.HOLDER],
  widthPercentage: 22,
  renderer: (value: string | number) => <CopyAddressToClipboard address={`${value}`} />,
};

const PERCENTAGE_COLUMN: TableColumnInterface = {
  title: "Percentage",
  accessor: (rowData: TableValueInterface) => `${rowData[ColumnType.PERCENTAGE]}%`,
  widthPercentage: 22,
  renderer: (value: string | number) => <p className="font-semibold">{value}</p>,
};

const columns = [HOLDER_COLUMN, PERCENTAGE_COLUMN];

const ITEMS_PER_PAGE = 10;
function HolderDistribution() {
  const { tokenAddress, isLoading, subgraphData, metadata } = useTokenStore();
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading: isHoldersLoading } = useQuery({
    queryKey: ["topHolders", tokenAddress],
    queryFn: () =>
      fetchHolderDistribution(tokenAddress, {
        offset: (currentPage - 1) * ITEMS_PER_PAGE,
        limit: ITEMS_PER_PAGE,
      }),
  });

  // const renderedHolders: TableValueInterface[] =
  //   data?.pages.flatMap(page =>
  //     page.tokenBalances.map(holder => ({
  //       [ColumnType.HOLDER]: (
  //         <Address address={holder.account.id as AddressType} format="short" size="xs" onlyEnsOrAddress={true} />
  //       ),
  //       [ColumnType.PERCENTAGE]: (
  //         (parseFloat(formatEther(BigInt(holder.value))) / Number(metadata?.circulatingSupply)) *
  //         100
  //       ).toFixed(2),
  //     })),
  //   ) ?? [];

  const holdersDataReady = !isLoading && !isHoldersLoading && subgraphData && metadata;

  const totalCount = data?.length || 0;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  if (!holdersDataReady)
    return (
      <div className="grid place-content-center h-[20rem] tabs-wrapper">
        <Spinner />
      </div>
    );

  const holdersData = data?.map(item => ({ holder: item.id, percentage: (item.value * 100).toFixed(2) }));

  return (
    <div className="tabs-wrapper">
      <Table values={holdersData} columns={columns} />
      <Pagination
        currentPage={currentPage}
        onPageChange={page => setCurrentPage(page)}
        sibling={1}
        totalPages={totalPages}
      />
    </div>
  );
}

export default HolderDistribution;
