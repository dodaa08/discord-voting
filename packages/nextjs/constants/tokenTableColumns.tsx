import Image from "next/image";
import TradeInfoDialog from "~~/components/coin/BuyNSell/TradeInfoDialog";
import HoverButton from "~~/components/common/HoverButton";
import { TableColumnInterface, TableValueInterface } from "~~/components/common/Table";
import { Address } from "~~/components/scaffold-eth/Address/Address";
import { formatWeiValues } from "~~/lib/utils";
import { TradeOptions } from "~~/types/types";

const ID = "id";
const NAME = "metadata";
const SYMBOL = "symbol";
const AMOUNT = "userBalance";

export function getColumns({ type = "tokens" }: { type?: "tokens" | "airdroppedTokens" } = {}): TableColumnInterface[] {
  const columns: TableColumnInterface[] = [
    {
      title: "ID",
      accessor: (rowData: TableValueInterface) => rowData[ID],
      widthPercentage: 20,
      renderer: (value: string) => <Address address={value} format="short" onlyEnsOrAddress={true} />,
    },
    {
      title: "Name",
      accessor: (rowData: TableValueInterface) => rowData[NAME],
      widthPercentage: 20,
      renderer: (value: { name: string | number; imageUrl: string }) => (
        <div className="font-bold capitalize flex items-center gap-[1.2rem]">
          <Image
            height={64}
            width={64}
            src={value.imageUrl}
            className="w-16 h-16 rounded-full"
            alt={String(value.name)}
          />
          <p>{value.name}</p>
        </div>
      ),
    },
    {
      title: "Symbol",
      accessor: (rowData: TableValueInterface) => rowData[SYMBOL],
      widthPercentage: 10,
      renderer: (value: string | number) => <h6 className="font-semibold">{value}</h6>,
    },
  ];

  if (type !== "airdroppedTokens") {
    columns.push({
      title: "Amount",
      accessor: (rowData: TableValueInterface) => rowData[AMOUNT],
      widthPercentage: 10,
      renderer: (value: string | number) => <h6 className="font-semibold">{formatWeiValues(value)}</h6>,
    });
  }
//TODO: add poolAddress and isGraduated to the dialog
  columns.push({
    title: "Actions",
    accessor: (rowData: TableValueInterface) => rowData[ID],
    widthPercentage: 40,
    renderer: (value: `0x${string}`) => (
      <div className="flex items-center justify-end gap-[0.8rem]">
        {type !== "airdroppedTokens" && (
          <>
            <TradeInfoDialog 
              tradeType={TradeOptions.BUY} 
              tokenAddress={value} 
              isGraduated={false} 
              poolAddress={""}
              ipfsContent={undefined}
              className={undefined}
            />
            <TradeInfoDialog 
              tradeType={TradeOptions.SELL} 
              tokenAddress={value} 
              isGraduated={false} 
              poolAddress={""}
              ipfsContent={undefined}
              className={undefined}
            />
          </>
        )}
        <HoverButton size="sm" isLink variant="outline" href={`/coin/${value}`}>
          View Coin
        </HoverButton>
      </div>
    ),
  });

  return columns;
}
