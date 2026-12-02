import { jsx } from "react/jsx-runtime";
/* empty css         */
import { getIconSource } from "../../../icons/iconRegistry.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
function Icon(props) {
  if (props?.render === false) {
    return null;
  }
  const source = props?.source ?? (props?.name ? getIconSource(props.name) : void 0);
  if (!source) {
    return null;
  }
  const size = props?.size === "inherit" ? void 0 : typeof props?.size === "number" ? `${props.size}px` : `var(--ueca-icon-${props?.size ?? "md"})`;
  const style = {
    fontSize: size,
    color: _color(props)
  };
  const className = "ueca-icon" + (props?.className ? " " + props.className : "");
  return /* @__PURE__ */ jsx("span", { className, style, "aria-label": props?.label, role: props?.label ? "img" : void 0, children: _sourceView(source, props?.label) });
}
function _color(props) {
  if (props?.color) {
    return resolvePaletteColor(props.color);
  }
  if (props?.intent && props.intent !== "none") {
    return `var(--ueca-${props.intent}-ink)`;
  }
  return void 0;
}
function _sourceView(source, label) {
  switch (source.kind) {
    case "svg":
      return source.component({ size: "1em", color: "currentColor" });
    case "url":
      return /* @__PURE__ */ jsx("img", { className: "ueca-icon-image", src: source.src, alt: source.alt ?? label ?? "" });
  }
}
export {
  Icon
};
//# sourceMappingURL=icon.js.map
