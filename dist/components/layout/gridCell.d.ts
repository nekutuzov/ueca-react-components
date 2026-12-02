import { BlockProps } from './layoutShared';
import * as UECA from "ueca-react";
type GridCellProps = BlockProps & {
    /** How many columns/rows this cell covers. */
    colSpan?: number;
    rowSpan?: number;
    /** 1-based explicit placement, for a cell that must land in a specific slot. */
    colStart?: number;
    rowStart?: number;
};
declare function GridCell(props: GridCellProps): UECA.ReactElement;
export { GridCell };
export type { GridCellProps };
