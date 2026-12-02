import { jsx } from "react/jsx-runtime";
import { borderStyleMap, paddingStyleMap, flexValue, isFilled, spacingMap, ariaAttributes } from "./layoutShared.js";
import { resolvePaletteColor } from "../../foundation/palette.js";
const gridVerticalAlignMap = {
  top: "start",
  center: "center",
  bottom: "end",
  stretch: "stretch"
};
function Grid(props) {
  if (props?.render === false) {
    return null;
  }
  const spacing = props?.spacing ?? "none";
  const style = {
    display: "grid",
    gridTemplateColumns: _gridTracks(props?.columns),
    gridTemplateRows: _gridTracks(props?.rows),
    columnGap: spacingMap[props?.columnSpacing ?? spacing] * 8,
    rowGap: spacingMap[props?.rowSpacing ?? spacing] * 8,
    alignItems: gridVerticalAlignMap[props?.verticalAlign],
    width: props?.width ?? (isFilled(props) ? "100%" : void 0),
    height: props?.height,
    minWidth: props?.minWidth,
    minHeight: props?.minHeight,
    maxWidth: props?.maxWidth,
    maxHeight: props?.maxHeight,
    zIndex: props?.zIndex,
    overflow: props?.overflow,
    backgroundColor: resolvePaletteColor(props?.backgroundColor),
    color: resolvePaletteColor(props?.color),
    flex: flexValue(props),
    cursor: props?.cursor,
    ...paddingStyleMap(props?.padding),
    ...borderStyleMap(props?.border),
    ...props?.sx
  };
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
      children: props?.children
    }
  );
}
function _gridTracks(value) {
  if (value == null) {
    return void 0;
  }
  return typeof value === "number" ? `repeat(${value}, 1fr)` : value;
}
export {
  Grid
};
//# sourceMappingURL=grid.js.map
