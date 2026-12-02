import { TableColumn, TableModel } from './tableTypes';
declare function rowHeightOf<T>(model: TableModel<T>): number;
declare function hasFilterRow<T>(model: TableModel<T>): boolean;
declare function headerHeight<T>(model: TableModel<T>): number;
declare function rowKeyOf<T>(model: TableModel<T>, row: T, index: number): string;
declare function derive<T>(model: TableModel<T>): {
    filtered: T[];
    sorted: T[];
};
declare function stableColumns<T>(model: TableModel<T>): TableColumn<T>[];
declare function updateWindow<T>(model: TableModel<T>): void;
export { hasFilterRow, headerHeight, rowHeightOf, rowKeyOf, derive, stableColumns, updateWindow };
