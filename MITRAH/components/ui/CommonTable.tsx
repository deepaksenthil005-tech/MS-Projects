import type { Key, ReactNode } from "react";

export interface CommonTableColumn<T> {
  key: string;
  header: ReactNode;
  className?: string;
  render?: (row: T) => ReactNode;
}

export interface CommonTableProps<T> {
  columns: CommonTableColumn<T>[];
  data: T[];
  getRowKey: (row: T) => Key;
  containerClassName?: string;
  tableClassName?: string;
  headClassName?: string;
  bodyClassName?: string;
  rowClassName?: string | ((row: T) => string);
}

export default function CommonTable<T>({
  columns,
  data,
  getRowKey,
  containerClassName = "overflow-x-auto",
  tableClassName = "w-full text-left text-xs sm:text-sm",
  headClassName = "",
  bodyClassName = "",
  rowClassName = "",
}: CommonTableProps<T>) {
  return (
    <div className={`${containerClassName} w-full`}>
      <table className={`w-full min-w-full ${tableClassName}`}>
        <thead className={headClassName}>
          <tr className="bg-slate-50">
            {columns.map((column) => (
              <th key={column.key} className={column.className}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={bodyClassName}>
          {data.map((row) => (
            <tr
              key={getRowKey(row)}
              className={
                typeof rowClassName === "function"
                  ? rowClassName(row)
                  : rowClassName
              }
            >
              {columns.map((column) => (
                <td key={column.key} className={column.className}>
                  {column.render
                    ? column.render(row)
                    : (row as Record<string, ReactNode>)[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
