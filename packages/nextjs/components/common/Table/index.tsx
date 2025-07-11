import { TableColumnInterface, TableValueInterface } from "./interfaces";
import "./table.css";
import { shortenAddress } from "~~/utils/addressShort";
type TableProps = {
  columns?: TableColumnInterface[];
  values?: TableValueInterface[];
};

const Table = ({ columns = [], values = [] }: TableProps) => {
  const buildRow = (values: TableValueInterface, index: number) => {
    return (
      <tr key={index} className="border-b border-white/10 last-of-type:border-0 hover:bg-white/5 transition-colors">
        {columns.map((column, idx) => (
          <td key={idx} className={`p-2 md:p-4  ${idx === columns.length - 1 ? "!text-right" : "!text-left"}`}>
            {column.renderer(column.accessor(values))}
          </td>
        ))}
      </tr>
    );
  };

  return (
    <div>
      <table className="w-full table-auto text-[0.6rem] sm:text-[0.8rem] md:text-[1.4rem] text-white/80">
        <thead>
          <tr className="border-b border-white/10">
            {columns.map((column, idx) => (
              <th
                key={idx}
                style={{ width: `${column.widthPercentage}%` }}
                className={`p-2 md:p-4 ${idx === columns.length - 1 ? "text-right" : "text-left"}`}
              >
                <span className="font-bold ">{column.title}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {values.length > 0 ? (
            values.map(buildRow)
          ) : (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-400">
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export type { TableColumnInterface, TableValueInterface };
export default Table;
