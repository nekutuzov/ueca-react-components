import { BlockProps, Spacing } from './layoutShared';
import * as UECA from "ueca-react";
declare const gridVerticalAlignMap: {
    readonly top: "start";
    readonly center: "center";
    readonly bottom: "end";
    readonly stretch: "stretch";
};
type GridVerticalAlign = keyof typeof gridVerticalAlignMap;
type GridProps = BlockProps & {
    /**
     * A number is that many equal columns (`repeat(n, 1fr)`); a string is a raw
     * `grid-template-columns` value, for the cases equal columns cannot express —
     * `"200px 1fr auto"`, `"repeat(auto-fill, minmax(220px, 1fr))"`.
     */
    columns?: number | string;
    rows?: number | string;
    /** Gap between cells. `columnSpacing`/`rowSpacing` override it per axis. */
    spacing?: Spacing;
    columnSpacing?: Spacing;
    rowSpacing?: Spacing;
    verticalAlign?: GridVerticalAlign;
};
declare function Grid(props: GridProps): UECA.ReactElement;
export { Grid };
export type { GridProps, GridVerticalAlign };
