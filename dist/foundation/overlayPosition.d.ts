type Placement = "top" | "bottom" | "left" | "right";
type AnchorRect = {
    top: number;
    left: number;
    width: number;
    height: number;
};
type Size = {
    width: number;
    height: number;
};
type OverlayAlign = "center" | "start";
type PositionedOverlay = {
    top: number;
    left: number;
    placement: Placement;
};
type PositionOptions = {
    anchor: AnchorRect;
    overlay: Size;
    viewport: Size;
    placement?: Placement;
    align?: OverlayAlign;
    gap?: number;
    margin?: number;
};
declare function positionOverlay(options: PositionOptions): PositionedOverlay;
export { Placement, AnchorRect, Size, OverlayAlign, PositionedOverlay, PositionOptions, positionOverlay };
