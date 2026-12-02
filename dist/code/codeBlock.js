import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { codeLanguageLabel, highlightCode } from "./highlight.js";
/* empty css              */
import { useIconButton } from "../components/buttons/iconButton/iconButton.js";
import { useUIBase } from "../components/base/uiBase.js";
import { Icon } from "../components/misc/icon/icon.js";
const DEFAULT_LABELS = {
  copy: "Copy code",
  copied: "Copied"
};
const COPIED_MS = 2e3;
function useCodeBlock(params) {
  const struct = {
    props: {
      id: useCodeBlock.name,
      code: "",
      language: "tsx",
      title: void 0,
      header: true,
      copyable: true,
      labels: void 0,
      _copied: false,
      __copiedTimer: void 0,
      __highlighted: void 0
    },
    children: {
      // Icon-only, so `title` is both its accessible name and its tooltip.
      copyButton: useIconButton({
        iconView: () => /* @__PURE__ */ jsx(Icon, { name: model._copied ? "check" : "copy", size: "md" }),
        title: () => model._copied ? _label("copied") : _label("copy"),
        color: "inherit",
        size: "small",
        onClick: async () => await model.copy()
      })
    },
    methods: {
      copy: async () => {
        await model.copyToClipboard(model.code);
        model._copied = true;
        clearTimeout(model.__copiedTimer);
        model.__copiedTimer = setTimeout(() => {
          model._copied = false;
        }, COPIED_MS);
      }
    },
    unmount: () => {
      clearTimeout(model.__copiedTimer);
      model._copied = false;
    },
    View: () => /* @__PURE__ */ jsxs("div", { id: model.htmlId(), className: "ueca-code-block", children: [
      model.header ? /* @__PURE__ */ jsxs("div", { className: "ueca-code-block-header", children: [
        /* @__PURE__ */ jsx("span", { className: "ueca-code-block-title", children: model.title ?? codeLanguageLabel(model.language) }),
        /* @__PURE__ */ jsx(model.copyButton.View, { render: model.copyable })
      ] }) : null,
      /* @__PURE__ */ jsx("pre", { className: "ueca-code-block-body", tabIndex: 0, children: /* @__PURE__ */ jsx("code", { children: _highlighted() }) })
    ] })
  };
  const model = useUIBase(struct, params);
  return model;
  function _label(key) {
    return model.labels?.[key] ?? DEFAULT_LABELS[key];
  }
  function _highlighted() {
    const last = model.__highlighted;
    if (last?.code === model.code && last.language === model.language) {
      return last.view;
    }
    const view = highlightCode(model.code ?? "", model.language);
    model.__highlighted = { code: model.code, language: model.language, view };
    return view;
  }
}
const CodeBlock = UECA.getFC(useCodeBlock);
export {
  CodeBlock,
  useCodeBlock
};
//# sourceMappingURL=codeBlock.js.map
