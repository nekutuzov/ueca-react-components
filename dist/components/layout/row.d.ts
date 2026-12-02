import { FlexProps } from './layoutShared';
import * as UECA from "ueca-react";
declare const rowHorizontalAlignMap: {
    readonly left: "flex-start";
    readonly right: "flex-end";
    readonly center: "center";
    readonly spaceBetween: "space-between";
    readonly spaceAround: "space-around";
    readonly spaceEvenly: "space-evenly";
};
declare const rowVerticalAlignMap: {
    readonly top: "flex-start";
    readonly center: "center";
    readonly bottom: "flex-end";
    readonly stretch: "stretch";
    readonly baseline: "baseline";
};
type RowHorizontalAlign = keyof typeof rowHorizontalAlignMap;
type RowVerticalAlign = keyof typeof rowVerticalAlignMap;
type RowProps = Omit<FlexProps, "horizontalAlign"> & {
    horizontalAlign?: RowHorizontalAlign;
    verticalAlign?: RowVerticalAlign;
};
declare function Row(props: RowProps): UECA.ReactElement;
export { Row };
export type { RowProps, RowHorizontalAlign, RowVerticalAlign };
