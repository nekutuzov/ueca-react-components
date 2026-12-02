import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                  */
import { useEditBase } from "../../base/editBase.js";
import { Col } from "../../layout/col.js";
import { asyncSafe } from "../../../foundation/utils.js";
import { ChevronRightIcon, ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon } from "../../../icons/icons.js";
import { Tab } from "../tab/tab.js";
const DEFAULT_LABELS = {
  scrollLeft: "Scroll tabs left",
  scrollRight: "Scroll tabs right",
  scrollUp: "Scroll tabs up",
  scrollDown: "Scroll tabs down"
};
const STEP_KEYS = {
  horizontal: { ArrowLeft: -1, ArrowRight: 1 },
  vertical: { ArrowUp: -1, ArrowDown: 1 }
};
function useTabsContainer(params) {
  const struct = {
    props: {
      id: useTabsContainer.name,
      tabs: [],
      tabsConfig: [],
      selectedTab: void 0,
      selectedTabId: UECA.bind(
        () => model._defaultTabId ?? model.selectedTab?.getTabId(),
        (v) => {
          if (model.tabs?.length) {
            model.selectedTab = v && model.getTab(v) || model.tabs[0];
          } else {
            model._defaultTabId = v;
          }
        }
      ),
      selectedTabIndex: UECA.bind(
        () => model.tabs.findIndex((t) => t === model.selectedTab),
        (v) => model.selectedTab = model.tabs[v]
      ),
      orientation: "horizontal",
      variant: void 0,
      scrollButtons: void 0,
      centered: false,
      labels: void 0,
      _hasOverflow: false,
      _defaultTabId: void 0,
      __scrollerRef: { current: null }
    },
    methods: {
      getTab: (tabId) => model.tabs?.find((t) => t.getTabId() === tabId),
      getTabIndex: (tabId) => model.tabs?.findIndex((t) => t.getTabId() === tabId),
      getTabStop: () => {
        const focusable = (t) => t?.visible && !t.disabled;
        return focusable(model.selectedTab) ? model.selectedTab : model.tabs?.find(focusable);
      },
      panelHtmlId: () => `${model.htmlId()}-panel`,
      scrollLeft: () => {
        const scroller = model.__scrollerRef.current;
        if (scroller) {
          const scrollAmount = 200;
          if (model.orientation === "horizontal") {
            scroller.scrollLeft = Math.max(0, scroller.scrollLeft - scrollAmount);
          } else {
            scroller.scrollTop = Math.max(0, scroller.scrollTop - scrollAmount);
          }
        }
      },
      scrollRight: () => {
        const scroller = model.__scrollerRef.current;
        if (scroller) {
          const scrollAmount = 200;
          if (model.orientation === "horizontal") {
            scroller.scrollLeft += scrollAmount;
          } else {
            scroller.scrollTop += scrollAmount;
          }
        }
      },
      _checkOverflow: () => {
        const scroller = model.__scrollerRef.current;
        if (scroller) {
          if (model.orientation === "horizontal") {
            model._hasOverflow = scroller.scrollWidth > scroller.clientWidth;
          } else {
            model._hasOverflow = scroller.scrollHeight > scroller.clientHeight;
          }
        }
      },
      _tabsView: () => {
        let tabs = [];
        if (model.tabsConfig?.length) {
          tabs = model.tabsConfig.map((p) => {
            const params2 = { ...p };
            params2.constr = (tabModel) => {
              model.tabs.push(tabModel);
            };
            return /* @__PURE__ */ jsx(Tab, { ...params2 }, p.id);
          });
        } else if (model.tabs?.length) {
          tabs = model.tabs?.map((t) => /* @__PURE__ */ jsx(t.View, {}, t.getTabId()));
        }
        const listClasses = [
          "ueca-tabs-list",
          model.variant === "fullWidth" ? "ueca-fullWidth" : "",
          model.centered ? "ueca-centered" : "",
          model.orientation === "vertical" ? "ueca-tabs-vertical" : ""
        ].filter(Boolean).join(" ");
        const scrollerClasses = [
          "ueca-tabs-scroller",
          model.variant === "scrollable" ? "ueca-scrollable" : ""
        ].filter(Boolean).join(" ");
        return /* @__PURE__ */ jsx("div", { ref: model.__scrollerRef, className: scrollerClasses, onFocus: _revealFocusedTab, children: /* @__PURE__ */ jsx("div", { className: listClasses, role: "tablist", "aria-orientation": model.orientation, onKeyDown: _handleKeyDown, children: tabs }) });
      },
      _scrollBackwardView: () => {
        const showScrollButtons = model.variant === "scrollable" && (model.scrollButtons === true || model.scrollButtons === "auto" && model._hasOverflow);
        if (!showScrollButtons) {
          return null;
        }
        return /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "ueca-tabs-scroll-button",
            "aria-label": _label(model.orientation === "horizontal" ? "scrollLeft" : "scrollUp"),
            onClick: (e) => {
              e.preventDefault();
              e.stopPropagation();
              model.scrollLeft();
            },
            children: model.orientation === "horizontal" ? /* @__PURE__ */ jsx(ChevronLeftIcon, {}) : /* @__PURE__ */ jsx(ChevronUpIcon, {})
          }
        );
      },
      _scrollForwardView: () => {
        const showScrollButtons = model.variant === "scrollable" && (model.scrollButtons === true || model.scrollButtons === "auto" && model._hasOverflow);
        if (!showScrollButtons) {
          return null;
        }
        return /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "ueca-tabs-scroll-button",
            "aria-label": _label(model.orientation === "horizontal" ? "scrollRight" : "scrollDown"),
            onClick: (e) => {
              e.preventDefault();
              e.stopPropagation();
              model.scrollRight();
            },
            children: model.orientation === "horizontal" ? /* @__PURE__ */ jsx(ChevronRightIcon, {}) : /* @__PURE__ */ jsx(ChevronDownIcon, {})
          }
        );
      }
    },
    events: {
      onChangeTabs: () => {
        _initTabs();
      },
      onChangeTabsConfig: () => {
        const configIds = model.tabsConfig?.map((c) => _configTabId(c)) ?? [];
        model.tabs = model.tabs?.filter((t) => configIds.includes(t.getTabId())) ?? [];
      },
      onChangeSelectedTab: () => {
        model.tabs?.map((x) => x.selected = false);
        if (model.selectedTab) {
          model.selectedTab.selected = true;
        }
        if (model.onChange) {
          asyncSafe(() => model.onChange(model));
        }
      },
      onChangeOrientation: () => {
        setTimeout(() => model._checkOverflow(), 0);
      },
      onChangeVariant: () => {
        setTimeout(() => model._checkOverflow(), 0);
      }
    },
    init: () => {
      _initTabs();
    },
    draw: () => {
      setTimeout(() => {
        model._checkOverflow();
      }, 0);
    },
    mount: () => {
      window.addEventListener("resize", model._checkOverflow);
    },
    unmount: () => {
      window.removeEventListener("resize", model._checkOverflow);
    },
    View: () => {
      const containerClasses = [
        "ueca-tabs-container",
        model.orientation && `ueca-${model.orientation}`
      ].filter(Boolean).join(" ");
      return /* @__PURE__ */ jsxs("div", { id: model.htmlId(), className: containerClasses, children: [
        /* @__PURE__ */ jsx("div", { className: `ueca-tabs-header ${model.orientation === "vertical" ? "ueca-tabs-vertical" : ""}`, children: /* @__PURE__ */ jsxs("div", { className: "ueca-tabs-wrapper", children: [
          /* @__PURE__ */ jsx(model._scrollBackwardView, {}),
          /* @__PURE__ */ jsx(model._tabsView, {}),
          /* @__PURE__ */ jsx(model._scrollForwardView, {})
        ] }) }),
        /* @__PURE__ */ jsx(
          Col,
          {
            className: "ueca-focus-bleed",
            fill: true,
            width: "auto",
            overflow: "auto",
            spacing: "default",
            id: model.panelHtmlId(),
            role: model.selectedTab ? "tabpanel" : void 0,
            "aria-labelledby": model.selectedTab?.htmlId(),
            tabIndex: model.selectedTab ? 0 : void 0,
            children: model.selectedTab?.contentView
          }
        )
      ] });
    }
  };
  const model = useEditBase(struct, params);
  return model;
  function _initTabs() {
    model.modelsToValidate = model.tabs;
    model.tabs?.map((t) => {
      t.container = model;
    });
    if (model._defaultTabId) {
      const defaultTab = model.getTab(model._defaultTabId);
      if (defaultTab || !_configTabsPending()) {
        model._defaultTabId = void 0;
        model.selectedTab = defaultTab;
      }
    }
    if (!model.selectedTab || !model.tabs?.includes(model.selectedTab)) {
      model.selectedTab = model.tabs?.length ? model.tabs[0] : void 0;
    }
    model.tabs?.forEach((t) => t.selected = false);
    if (model.selectedTab) {
      model.selectedTab.selected = true;
    }
    setTimeout(() => model._checkOverflow(), 0);
  }
  function _revealFocusedTab(e) {
    const scroller = e.currentTarget;
    const tab = e.target;
    if (tab === scroller || !tab.matches(":focus-visible")) {
      return;
    }
    const horizontal = model.orientation === "horizontal";
    const view = scroller.getBoundingClientRect();
    const box = tab.getBoundingClientRect();
    const start = horizontal ? box.left - (view.left + scroller.clientLeft) : box.top - (view.top + scroller.clientTop);
    const pastEnd = horizontal ? start + box.width - scroller.clientWidth : start + box.height - scroller.clientHeight;
    const delta = start < 0 || pastEnd > start ? Math.floor(start) : Math.ceil(Math.max(0, pastEnd));
    if (!delta) {
      return;
    }
    if (horizontal) {
      scroller.scrollLeft += delta;
    } else {
      scroller.scrollTop += delta;
    }
  }
  function _handleKeyDown(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) {
      return;
    }
    const buttons = Array.from(e.currentTarget.querySelectorAll('[role="tab"]:not(:disabled)'));
    const from = buttons.indexOf(e.target);
    if (from < 0) {
      return;
    }
    const step = STEP_KEYS[model.orientation ?? "horizontal"]?.[e.key];
    let to;
    if (step) {
      to = (from + step + buttons.length) % buttons.length;
    } else if (e.key === "Home") {
      to = 0;
    } else if (e.key === "End") {
      to = buttons.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    const button = buttons[to];
    button.focus();
    const tab = model.tabs?.find((t) => t.htmlId() === button.id);
    if (tab) {
      model.selectedTab = tab;
    }
  }
  function _label(key) {
    return model.labels?.[key] ?? DEFAULT_LABELS[key];
  }
  function _configTabsPending() {
    return (model.tabsConfig?.length ?? 0) > (model.tabs?.length ?? 0);
  }
  function _configTabId(config) {
    const id = config?.tabId ?? config?.id;
    return typeof id === "function" ? id() : id;
  }
}
const TabsContainer = UECA.getFC(useTabsContainer);
export {
  TabsContainer,
  useTabsContainer
};
//# sourceMappingURL=tabsContainer.js.map
