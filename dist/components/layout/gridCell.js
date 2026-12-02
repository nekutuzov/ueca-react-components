import { jsx } from "react/jsx-runtime";
import { Block } from "./block.js";
function GridCell(props) {
  if (props?.render === false) {
    return null;
  }
  const sx = {
    gridColumn: _gridSpan(props?.colStart, props?.colSpan),
    gridRow: _gridSpan(props?.rowStart, props?.rowSpan),
    ...props?.sx
  };
  return /* @__PURE__ */ jsx(Block, { ...props, sx });
}
function _gridSpan(start, span) {
  if (start == null && span == null) {
    return void 0;
  }
  const from = start != null ? `${start}` : "auto";
  return span != null ? `${from} / span ${span}` : from;
}
export {
  GridCell
};
//# sourceMappingURL=gridCell.js.map
