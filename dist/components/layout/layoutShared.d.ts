import { default as React } from 'react';
import { Palette } from '../../index';
type Spacing = keyof typeof spacingMap;
type PaddingSize = keyof typeof paddingSizeMap;
type Padding = {
    top?: PaddingSize;
    right?: PaddingSize;
    bottom?: PaddingSize;
    left?: PaddingSize;
} | {
    topBottom?: PaddingSize;
    leftRight?: PaddingSize;
} | PaddingSize;
type BlockHorizontalAlign = keyof typeof blockHorizontalAlignMap;
type Overflow = React.CSSProperties["overflow"];
type Cursor = React.CSSProperties["cursor"];
type FlexWrap = React.CSSProperties["flexWrap"];
type Border = "solid" | "dashed" | "dotted" | "rounded";
type BlockProps = {
    id?: string;
    ref?: React.Ref<HTMLDivElement>;
    render?: boolean;
    children?: React.ReactNode;
    className?: string;
    sx?: React.CSSProperties;
    fill?: boolean;
    /**
     * Proportional share of the parent's space — sets `flex`. Siblings divide space in the ratio
     * of their fractions, so `fraction={2}` beside `fraction={1}` is a 2:1 split. The ratio holds
     * regardless of content, because CSS `flex: <n>` expands to `<n> 1 0%` — a zero basis.
     *
     * `fill` is the boolean shorthand for `fraction={1}`; `fraction` wins if both are given.
     * A sibling with neither keeps its own width/height, so fixed and proportional children mix
     * freely — that is the ordinary toolbar shape.
     *
     * Note `fraction={0}` COLLAPSES the element (`flex: 0 1 0%` — zero basis, still shrinkable)
     * even if you gave it a width. To hold a fixed size, omit the prop rather than passing 0.
     */
    fraction?: number;
    zIndex?: number | string;
    width?: number | string;
    height?: number | string;
    minWidth?: number | string;
    minHeight?: number | string;
    maxWidth?: number | string;
    maxHeight?: number | string;
    padding?: Padding;
    backgroundColor?: Palette;
    color?: Palette;
    overflow?: Overflow;
    horizontalAlign?: BlockHorizontalAlign;
    cursor?: Cursor;
    border?: Border;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
    onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
    onPointerDown?: React.PointerEventHandler<HTMLDivElement>;
    onFocus?: React.FocusEventHandler<HTMLDivElement>;
    onBlur?: React.FocusEventHandler<HTMLDivElement>;
    onScroll?: React.UIEventHandler<HTMLDivElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
    tabIndex?: number;
    role?: string;
} & React.AriaAttributes;
type FlexProps = BlockProps & {
    reverseItems?: boolean;
    spacing?: Spacing;
    divider?: boolean;
    flexWrap?: FlexWrap;
};
declare const spacingMap: {
    readonly px2: 0.25;
    readonly px3: 0.375;
    readonly px4: 0.5;
    readonly px6: 0.75;
    readonly px7: 0.875;
    readonly px8: 1;
    readonly px9: 1.125;
    readonly px10: 1.25;
    readonly px12: 1.5;
    readonly px13: 1.625;
    readonly px14: 1.75;
    readonly px16: 2;
    readonly px18: 2.25;
    readonly none: 0;
    readonly tiny: 0.5;
    readonly default: 1;
    readonly small: 2;
    readonly medium: 3;
    readonly large: 4;
    readonly huge: 8;
    readonly massive: 12;
};
declare const paddingSizeMap: {
    readonly px2: 0.25;
    readonly px3: 0.375;
    readonly px4: 0.5;
    readonly px6: 0.75;
    readonly px7: 0.875;
    readonly px8: 1;
    readonly px9: 1.125;
    readonly px10: 1.25;
    readonly px12: 1.5;
    readonly px13: 1.625;
    readonly px14: 1.75;
    readonly px16: 2;
    readonly px18: 2.25;
    readonly none: 0;
    readonly tiny: 0.5;
    readonly default: 1;
    readonly small: 2;
    readonly medium: 3;
    readonly large: 4;
    readonly huge: 8;
    readonly massive: 12;
};
declare const blockHorizontalAlignMap: {
    readonly left: "left";
    readonly right: "right";
    readonly center: "center";
};
declare function flexValue(props?: {
    fraction?: number;
    fill?: boolean;
}): number | undefined;
declare function isFilled(props?: {
    fraction?: number;
    fill?: boolean;
}): boolean;
declare function paddingStyleMap(padding?: Padding): React.CSSProperties;
declare function borderStyleMap(border?: Border): React.CSSProperties;
declare function ariaAttributes(props?: React.AriaAttributes): React.AriaAttributes;
declare function withDividers(children: React.ReactNode, axis: "vertical" | "horizontal"): React.ReactNode;
export { Spacing, PaddingSize, Padding, BlockHorizontalAlign, Overflow, Cursor, FlexWrap, Border, BlockProps, FlexProps, spacingMap, paddingSizeMap, blockHorizontalAlignMap, flexValue, isFilled, paddingStyleMap, borderStyleMap, ariaAttributes, withDividers };
