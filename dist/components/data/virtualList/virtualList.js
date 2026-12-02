import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                */
import { useUIBase } from "../../base/uiBase.js";
function useVirtualList(params) {
  const struct = {
    props: {
      id: useVirtualList.name,
      itemCount: 0,
      itemSize: 32,
      overscan: 6,
      emptyView: void 0,
      className: void 0,
      _scrollTop: 0,
      _viewportHeight: 0,
      __viewportRef: { current: null },
      __resizeObserver: void 0
    },
    methods: {
      range: () => {
        return _range();
      },
      scrollToIndex: (index, align = "nearest") => {
        const el = model.__viewportRef.current;
        if (!el || model.itemCount === 0) {
          return;
        }
        const clamped = Math.max(0, Math.min(index, model.itemCount - 1));
        const itemTop = clamped * model.itemSize;
        const itemBottom = itemTop + model.itemSize;
        const viewTop = el.scrollTop;
        const viewBottom = viewTop + el.clientHeight;
        let target;
        if (align === "start") {
          target = itemTop;
        } else if (align === "center") {
          target = itemTop - (el.clientHeight - model.itemSize) / 2;
        } else if (itemTop < viewTop) {
          target = itemTop;
        } else if (itemBottom > viewBottom) {
          target = itemBottom - el.clientHeight;
        } else {
          return;
        }
        el.scrollTop = Math.max(0, target);
        model._scrollTop = el.scrollTop;
      },
      _ItemsView: () => {
        const { start, end } = _range();
        const items = [];
        for (let i = start; i < end; i++) {
          items.push(
            /* @__PURE__ */ jsx("div", { className: "ueca-virtuallist-item", style: { height: model.itemSize }, children: model.onRenderItem?.(i, model) }, i)
          );
        }
        return /* @__PURE__ */ jsx("div", { className: "ueca-virtuallist-spacer", style: { height: model.itemCount * model.itemSize }, children: /* @__PURE__ */ jsx("div", { className: "ueca-virtuallist-window", style: { top: start * model.itemSize }, children: items }) });
      }
    },
    mount: () => {
      const el = model.__viewportRef.current;
      if (el) {
        model.__resizeObserver = new ResizeObserver(() => {
          model._viewportHeight = el.clientHeight;
        });
        model.__resizeObserver.observe(el);
        model._viewportHeight = el.clientHeight;
        model._scrollTop = el.scrollTop;
      }
    },
    unmount: () => {
      model.__resizeObserver?.disconnect();
      model.__resizeObserver = void 0;
    },
    View: () => {
      const className = "ueca-virtuallist" + (model.className ? " " + model.className : "");
      return /* @__PURE__ */ jsx(
        "div",
        {
          id: model.htmlId(),
          ref: model.__viewportRef,
          className,
          onScroll: () => _handleScroll(),
          children: model.itemCount === 0 && model.emptyView !== void 0 ? /* @__PURE__ */ jsx("div", { className: "ueca-virtuallist-empty", children: model.emptyView }) : /* @__PURE__ */ jsx(model._ItemsView, {})
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _handleScroll() {
    const el = model.__viewportRef.current;
    if (el) {
      model._scrollTop = el.scrollTop;
    }
  }
  function _range() {
    const visible = Math.ceil(model._viewportHeight / model.itemSize) + 1;
    const first = Math.floor(model._scrollTop / model.itemSize);
    const start = Math.max(0, first - model.overscan);
    const end = Math.min(model.itemCount, first + visible + model.overscan);
    return { start, end };
  }
}
const VirtualList = UECA.getFC(useVirtualList);
export {
  VirtualList,
  useVirtualList
};
//# sourceMappingURL=virtualList.js.map
