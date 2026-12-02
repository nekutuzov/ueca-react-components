import { jsx } from "react/jsx-runtime";
import { borderStyleMap, paddingStyleMap, flexValue, blockHorizontalAlignMap, ariaAttributes } from "./layoutShared.js";
import { resolvePaletteColor } from "../../foundation/palette.js";
function Block(props) {
  if (props?.render === false) {
    return null;
  }
  const style = {
    textAlign: blockHorizontalAlignMap[props?.horizontalAlign ?? "left"],
    width: props?.width,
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
export {
  Block
};
//# sourceMappingURL=block.js.map
