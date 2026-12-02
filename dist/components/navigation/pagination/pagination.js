import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useButton, Button } from "../../buttons/button/button.js";
import { useUIBase } from "../../base/uiBase.js";
import { Row } from "../../layout/row.js";
import { Block } from "../../layout/block.js";
import { Icon } from "../../misc/icon/icon.js";
const DEFAULT_LABELS = {
  previous: "Previous",
  next: "Next",
  pages: "Pages",
  page: "Page {page}",
  currentPage: "Page {page}, shown"
};
function usePagination(params) {
  const struct = {
    props: {
      id: usePagination.name,
      page: 1,
      pageCount: 0,
      siblings: 2,
      disabled: false,
      labels: void 0
    },
    children: {
      // Text buttons like the pages between them, so the row reads as one control and a
      // disabled end is painted as one.
      previousButton: useButton({
        size: "small",
        variant: "text",
        contentView: () => _text().previous,
        startIconView: /* @__PURE__ */ jsx(Icon, { name: "chevronLeft", size: "sm" }),
        disabled: () => model.disabled || model.page <= 1,
        onClick: () => model.goTo(model.page - 1)
      }),
      nextButton: useButton({
        size: "small",
        variant: "text",
        contentView: () => _text().next,
        endIconView: /* @__PURE__ */ jsx(Icon, { name: "chevronRight", size: "sm" }),
        disabled: () => model.disabled || model.page >= model.pageCount,
        onClick: () => model.goTo(model.page + 1)
      })
    },
    methods: {
      items: () => paginationItems(model.page, model.pageCount, model.siblings),
      goTo: (page) => {
        model.page = Math.min(Math.max(1, page), Math.max(1, model.pageCount));
      }
    },
    View: () => {
      if (model.pageCount <= 1) {
        return null;
      }
      return /* @__PURE__ */ jsxs(Row, { id: model.htmlId(), role: "navigation", "aria-label": _text().pages, spacing: "tiny", verticalAlign: "center", children: [
        /* @__PURE__ */ jsx(model.previousButton.View, {}),
        model.items().map(
          (item, index) => item === "gap" ? /* @__PURE__ */ jsx(Block, { "aria-hidden": true, children: "…" }, `gap${index}`) : /* @__PURE__ */ jsx(
            Button,
            {
              id: `slot${index}`,
              size: "small",
              variant: item === model.page ? "contained" : "text",
              contentView: item.toLocaleString(),
              title: (item === model.page ? _text().currentPage : _text().page).replace("{page}", item.toLocaleString()),
              disabled: model.disabled,
              onClick: () => model.goTo(item)
            },
            `slot${index}`
          )
        ),
        /* @__PURE__ */ jsx(model.nextButton.View, {})
      ] });
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _text() {
    return { ...DEFAULT_LABELS, ...model.labels };
  }
}
function paginationItems(page, pageCount, siblings = 2) {
  const length = 2 * siblings + 5;
  if (pageCount <= length) {
    return _range(1, pageCount);
  }
  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, pageCount);
  const leftGap = left > 3;
  const rightGap = right < pageCount - 2;
  if (!leftGap) {
    return [..._range(1, length - 2), "gap", pageCount];
  }
  if (!rightGap) {
    return [1, "gap", ..._range(pageCount - (length - 3), pageCount)];
  }
  return [1, "gap", ..._range(left, right), "gap", pageCount];
}
function _range(from, to) {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
}
const Pagination = UECA.getFC(usePagination);
export {
  Pagination,
  paginationItems,
  usePagination
};
//# sourceMappingURL=pagination.js.map
