import Link from "next/link";
import { BLOCKCHAIN_URL } from ".";
import CopyAddressToClipboard from "~~/components/common/CopyAddressToClipboard";
import { TableColumnInterface, TableValueInterface } from "~~/components/common/Table";
import { GoTo } from "~~/icons/actions";

const ACCOUNT = "account";
const TYPE = "type";
const ETH = "eth";
const TOKEN = "token";
const DATE = "date";
const TRANSACTION = "transaction";

const ACCOUNT_COLUMN: TableColumnInterface = {
  title: "Account",
  accessor: (rowData: TableValueInterface) => rowData[ACCOUNT],
  widthPercentage: 10,
  renderer: (value: string) => (
    <div>
      <CopyAddressToClipboard format="very-short" address={value} />
    </div>
  ),
};

const TYPE_COLUMN: TableColumnInterface = {
  title: "Type",
  accessor: (rowData: TableValueInterface) => rowData[TYPE],
  widthPercentage: 13,
  renderer: (value: string | number) => (
    <h6
      className={`font-bold capitalize ${String(value).toLowerCase() === "buy" ? "text-success-500" : "text-danger-500"}`}
    >
      {value}
    </h6>
  ),
};

const ETH_COLUMN: TableColumnInterface = {
  title: "TMON",
  accessor: (rowData: TableValueInterface) => rowData[ETH],
  widthPercentage: 13,
  renderer: (value: string | number) => <h6 className="font-semibold">{value}</h6>,
};

const TOKEN_COLUMN: TableColumnInterface = {
  title: "TOKEN",
  accessor: (rowData: TableValueInterface) => rowData[TOKEN],
  widthPercentage: 13,
  renderer: (value: string | number) => <h6 className="font-semibold">{value}</h6>,
};

const DATE_COLUMN: TableColumnInterface = {
  title: "Date",
  accessor: (rowData: TableValueInterface) => rowData[DATE],
  widthPercentage: 22,
  renderer: (value: string | number) => <h6 className="font-semibold">{value}</h6>,
};

const TRANSACTION_COLUMN: TableColumnInterface = {
  title: "Txn",
  accessor: (rowData: TableValueInterface) => rowData[TRANSACTION],
  widthPercentage: 22,
  renderer: (value: string) => (
    <div className="flex justify-end">
      <CopyAddressToClipboard className="md:flex hidden" address={value} format="very-short" />
      <Link href={`${BLOCKCHAIN_URL}/address/${value}`} aria-label={value} className="block md:hidden">
        <GoTo />
      </Link>
    </div>
  ),
};

const columns = [ACCOUNT_COLUMN, TYPE_COLUMN, ETH_COLUMN, TOKEN_COLUMN, DATE_COLUMN, TRANSACTION_COLUMN];

export { columns };
