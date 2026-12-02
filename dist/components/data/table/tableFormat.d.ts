import { default as React } from 'react';
import { TableCell, TableColumn } from './tableTypes';
declare function cellOf<T>(column: TableColumn<T>, row: T, rowIndex: number): TableCell<T>;
declare function cellClass<T>(column: TableColumn<T>, base: string): string;
declare function stickyClassFor(colIndex: number, sticky: boolean): string;
declare function formatText<T>(row: T, column: TableColumn<T>): string;
declare function cellContent<T>(column: TableColumn<T>, row: T, rowIndex: number): React.ReactNode;
declare function compareValues<T>(x: unknown, y: unknown, column: TableColumn<T>): number;
export { cellOf, cellClass, stickyClassFor, formatText, cellContent, compareValues };
