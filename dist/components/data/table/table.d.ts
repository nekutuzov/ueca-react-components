import { TableModel, TableParams, TableStruct } from './tableTypes';
import * as UECA from "ueca-react";
declare function useTable<T extends Record<string, unknown>>(params?: TableParams<T>): TableModel<T>;
declare const Table: <T extends Record<string, unknown>>(params: UECA.ComponentElementParams<TableStruct<T>, UECA.BusMessages>) => UECA.ReactElement;
export type { ColumnAlign, ColumnDataType, ColumnWidth, SortDirection, TableCell, TableColumn, TableParams, TableModel } from './tableTypes';
export { useTable, Table };
