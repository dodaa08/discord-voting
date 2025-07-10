type TableColumnInterface = {
  title: string;
  widthPercentage: number;
  accessor: (rowData: TableValueInterface) => any;
  renderer: (value: any) => React.ReactNode;
};

type TableValueInterface = {
  [key: string]: any;
};

export type { TableColumnInterface, TableValueInterface };
