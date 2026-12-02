import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import MarkdownPreview from "@uiw/react-markdown-preview";
import { useUIBase } from "../components/base/uiBase.js";
import { Col } from "../components/layout/col.js";
import { decodeURLPart } from "../foundation/routeURL.js";
function useMarkdownPreview(params) {
  const struct = {
    props: {
      id: useMarkdownPreview.name,
      source: "",
      skipHtml: false
    },
    // index.html sets a <base href>, and a bare "#id" resolves against THAT, not
    // against the page being read - so every in-page link, including the anchor
    // rehype-autolink-headings puts on each heading, means the base path + "#id" and lands on Home.
    // Rewriting the href to the current path makes it honest to the status bar, middle-click
    // and copy-link-address; data-section is what the click handler below routes on.
    // Synchronous, as draw requires.
    draw: () => {
      const root = document.getElementById(model.htmlId());
      if (!root) {
        return;
      }
      root.querySelectorAll("a[href]").forEach((el) => {
        const anchor = el;
        const rawHref = anchor.getAttribute("href");
        if (!rawHref?.startsWith("#")) {
          return;
        }
        anchor.setAttribute("href", window.location.pathname + window.location.search + rawHref);
        anchor.dataset.section = decodeURLPart(rawHref.slice(1));
      });
    },
    View: () => /* @__PURE__ */ jsx(
      Col,
      {
        id: model.htmlId(),
        fill: true,
        spacing: "default",
        onClick: async (e) => {
          const target = e.target;
          const anchor = target.closest("a");
          if (anchor) {
            const section = anchor.dataset.section;
            if (section) {
              e.preventDefault();
              await model.setRouteSection(section);
              return;
            }
            const href = anchor.getAttribute("href");
            if (href && href.startsWith("/")) {
              e.preventDefault();
              await model.bus.unicast("App.Router.GoToRoute", { path: href });
            }
          }
        },
        children: /* @__PURE__ */ jsx(
          MarkdownPreview,
          {
            source: model.source,
            skipHtml: model.skipHtml,
            remarkPlugins: model.skipHtml ? [remarkSkipHtml] : void 0
          }
        )
      }
    )
  };
  const model = useUIBase(struct, params);
  return model;
}
function remarkSkipHtml() {
  return (tree) => {
    _dropHtml(tree);
  };
}
function _dropHtml(node) {
  if (!node.children) {
    return;
  }
  node.children = node.children.filter((child) => child.type !== "html");
  node.children.forEach(_dropHtml);
}
const MarkdownPreviewComponent = UECA.getFC(useMarkdownPreview);
export {
  MarkdownPreviewComponent as MarkdownPreview,
  useMarkdownPreview
};
//# sourceMappingURL=markdownPreview.js.map
