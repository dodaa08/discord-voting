import Image from "next/image";
import { TableColumnInterface, TableValueInterface } from "~~/components/common/Table";

const POSITION = "position";
const NAME = "name";
const MARKET_CAP = "marketCap";
const VOLUME = "volume";
const AIRDROPPED = "airdropped";

export function getColumns(): TableColumnInterface[] {
  const columns: TableColumnInterface[] = [
    {
      title: "Position",
      accessor: (rowData: TableValueInterface) => rowData[POSITION],
      widthPercentage: 20,
      renderer: (value: number) => <p>{value}</p>,
    },
    {
      title: "Name",
      accessor: (rowData: TableValueInterface) => rowData[NAME],
      widthPercentage: 20,
      renderer: (value: { name: string | number; imageUrl: string }) => (
        <div className="font-bold capitalize flex items-center gap-[0.4rem] md:gap-[1.2rem]">
          <Image
            height={64}
            width={64}
            src={value.imageUrl}
            className="hidden sm:block sm:w-8 sm:h-8 md:w-16 md:h-16 rounded-full"
            alt={String(value.name)}
          />
          <p>{value.name}</p>
        </div>
      ),
    },
    {
      title: "Market Cap",
      accessor: (rowData: TableValueInterface) => rowData[MARKET_CAP],
      widthPercentage: 10,
      renderer: (value: string | number) => <h6 className="font-semibold">${value}</h6>,
    },
    {
      title: "Volume",
      accessor: (rowData: TableValueInterface) => rowData[VOLUME],
      widthPercentage: 10,
      renderer: (value: string | number) => <h6 className="font-semibold">${value}</h6>,
    },
    {
      title: "Airdropped",
      accessor: (rowData: TableValueInterface) => rowData[AIRDROPPED],
      widthPercentage: 10,
      renderer: (value: string | number) => <h6 className="font-semibold">{value}</h6>,
    },
  ];

  return columns;
}
