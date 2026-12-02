import { jsx } from "react/jsx-runtime";
import { borderStyleMap, paddingStyleMap, flexValue, isFilled, spacingMap, withDividers, ariaAttributes } from "./layoutShared.js";
import { resolvePaletteColor } from "../../foundation/palette.js";
const colHorizontalAlignMap = {
  left: "flex-start",
  right: "flex-end",
  center: "center",
  stretch: "stretch"
};
const colVerticalAlignMap = {
  top: "flex-start",
  center: "center",
  bottom: "flex-end",
  spaceBetween: "space-between",
  spaceAround: "space-around",
  spaceEvenly: "space-evenly"
};
const colReverseVerticalAlignMap = {
  ...colVerticalAlignMap,
  top: "flex-end",
  bottom: "flex-start"
};
function Col(props) {
  if (props?.render === false) {
    return null;
  }
  const style = {
    display: "flex",
    flexDirection: props?.reverseItems ? "column-reverse" : "column",
    alignItems: colHorizontalAlignMap[props?.horizontalAlign],
    justifyContent: props?.reverseItems ? colReverseVerticalAlignMap[props?.verticalAlign ?? "top"] : colVerticalAlignMap[props?.verticalAlign ?? "top"],
    flexWrap: props?.flexWrap,
    // No implicit gap — see Row.
    gap: spacingMap[props?.spacing ?? "none"] * 8,
    // Convert to pixels
    width: props?.width ?? (isFilled(props) ? "100%" : void 0),
    // Fill/fraction stretches horizontally
    height: props?.height ?? (props?.verticalAlign ? "100%" : void 0),
    // Default to full height when alignment is used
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
  const children = props?.divider ? withDividers(props?.children, "horizontal") : props?.children;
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
  Col
};
//# sourceMappingURL=col.js.map
