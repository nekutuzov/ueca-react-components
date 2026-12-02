import { FlexProps } from './layoutShared';
import * as UECA from "ueca-react";
declare const colHorizontalAlignMap: {
    readonly left: "flex-start";
    readonly right: "flex-end";
    readonly center: "center";
    readonly stretch: "stretch";
};
declare const colVerticalAlignMap: {
    readonly top: "flex-start";
    readonly center: "center";
    readonly bottom: "flex-end";
    readonly spaceBetween: "space-between";
    readonly spaceAround: "space-around";
    readonly spaceEvenly: "space-evenly";
};
type ColHorizontalAlign = keyof typeof colHorizontalAlignMap;
type ColVerticalAlign = keyof typeof colVerticalAlignMap;
type ColProps = Omit<FlexProps, "horizontalAlign"> & {
    horizontalAlign?: ColHorizontalAlign;
    verticalAlign?: ColVerticalAlign;
};
declare function Col(props: ColProps): UECA.ReactElement;
export { Col };
export type { ColProps, ColHorizontalAlign, ColVerticalAlign };
