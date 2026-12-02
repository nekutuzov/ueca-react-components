import { jsxs, jsx } from "react/jsx-runtime";
import { Block } from "./block.js";
import { Col } from "./col.js";
function Card(props) {
  if (props?.render === false) {
    return null;
  }
  const sx = {
    borderRadius: "var(--ueca-radius-lg)",
    // Card draws no border of its own, so it composes the hairline ring in FRONT of the
    // shadow: a drop shadow alone is nearly invisible on a dark theme, leaving the card with
    // no edge at all. Both are tokens — the previous rgba() was a hardcoded colour.
    boxShadow: "var(--ueca-ring), var(--ueca-shadow-2)",
    ...props?.sx
  };
  const p = { ...props };
  p.padding = p.padding || "medium";
  p.backgroundColor = p.backgroundColor || "background.paper";
  p.overflow = p.overflow ?? "auto";
  return /* @__PURE__ */ jsxs(Col, { ...p, sx, spacing: "small", overflow: "unset", children: [
    /* @__PURE__ */ jsx(Block, { className: "ueca-title", render: !!p?.title, children: p.title }),
    /* @__PURE__ */ jsx(Block, { fill: true, overflow: p.overflow, children: p?.children })
  ] });
}
export {
  Card
};
//# sourceMappingURL=card.js.map
