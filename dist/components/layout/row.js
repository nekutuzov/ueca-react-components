import { jsx } from "react/jsx-runtime";
import { borderStyleMap, paddingStyleMap, flexValue, isFilled, spacingMap, withDividers, ariaAttributes } from "./layoutShared.js";
import { resolvePaletteColor } from "../../foundation/palette.js";
const rowHorizontalAlignMap = {
  left: "flex-start",
  right: "flex-end",
  center: "center",
  spaceBetween: "space-between",
  spaceAround: "space-around",
  spaceEvenly: "space-evenly"
};
const rowReverseHorizontalAlignMap = {
  ...rowHorizontalAlignMap,
  left: "flex-end",
  right: "flex-start"
};
const rowVerticalAlignMap = {
  top: "flex-start",
  center: "center",
  bottom: "flex-end",
  stretch: "stretch",
  baseline: "baseline"
};
function Row(props) {
  if (props?.render === false) {
    return null;
  }
  const style = {
    display: "flex",
    flexDirection: props?.reverseItems ? "row-reverse" : "row",
    justifyContent: props?.reverseItems ? rowReverseHorizontalAlignMap[props?.horizontalAlign ?? "left"] : rowHorizontalAlignMap[props?.horizontalAlign ?? "left"],
    alignItems: rowVerticalAlignMap[props?.verticalAlign],
    flexWrap: props?.flexWrap,
    // No implicit gap. A layout primitive that spaces its children by default puts pixels on
    // screen that appear nowhere in the JSX, so tracing a stray gap means knowing the default
    // rather than reading the code. Ask for spacing where you want it.
    gap: spacingMap[props?.spacing ?? "none"] * 8,
    // Convert to pixels
    width: props?.width ?? (props?.horizontalAlign ? "100%" : void 0),
    // Default to full width when alignment is used
    height: props?.height ?? (isFilled(props) ? "100%" : void 0),
    // Fill/fraction stretches vertically
    minWidth: props?.minWidth,
    minHeight: props?.minHeight,
    maxWidth: props?.maxWidth,
    maxHeight: props?.maxHeight,
    zIndex: props?.zIndex,
    overflow: props?.overflow ?? "visible",
    backgroundColor: resolvePaletteColor(props?.backgroundColor),
    color: resolvePaletteColor(props?.color),
    flex: flexValue(props),
    // Also set flex for when inside flex parent
    cursor: props?.cursor,
    ...paddingStyleMap(props?.padding),
    ...borderStyleMap(props?.border),
    ...props?.sx
  };
  const children = props?.divider ? withDividers(props?.children, "vertical") : props?.children;
  return /* @__PURE__ */ jsx(
    "div",
    {
      id: props?.id,
      ref: props?.ref,
      className: props?.className,
      style,
      onClick: props?.onClick,
      onMouseEnter: props?.onMouseEnter,
      onMouseLeave: props?.onMouseLeave,
      onPointerDown: props?.onPointerDown,
      onFocus: props?.onFocus,
      onBlur: props?.onBlur,
      onScroll: props?.onScroll,
      onKeyDown: props?.onKeyDown,
      tabIndex: props?.tabIndex,
      role: props?.role,
      ...ariaAttributes(props),
      children
    }
  );
}
export {
  Row
};
//# sourceMappingURL=row.js.map
