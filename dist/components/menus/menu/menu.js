import { jsx } from "react/jsx-runtime";
/* empty css         */
function MenuList(props) {
  return /* @__PURE__ */ jsx("div", { role: "menu", className: "ueca-menulist", children: props.children });
}
function MenuSeparator() {
  return /* @__PURE__ */ jsx("div", { role: "separator", className: "ueca-menu-separator" });
}
export {
  MenuList,
  MenuSeparator
};
//# sourceMappingURL=menu.js.map
