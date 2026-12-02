import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                   */
import { useVirtualList } from "../virtualList/virtualList.js";
import { useSearchField } from "../../inputs/searchField/searchField.js";
import { useUIBase } from "../../base/uiBase.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useFilterableList(params) {
  const struct = {
    props: {
      id: useFilterableList.name,
      items: [],
      itemKeyField: void 0,
      activeKey: void 0,
      itemSize: 32,
      filterable: true,
      searchPlaceholder: "Search",
      emptyView: void 0,
      search: ""
    },
    children: {
      searchField: useSearchField({
        fullWidth: true,
        placeholder: () => model.searchPlaceholder,
        onSearch: (value) => {
          model.search = value;
        }
      }),
      virtualList: useVirtualList({
        itemSize: () => model.itemSize,
        itemCount: () => model.filteredItems().length,
        emptyView: () => model.emptyView ?? "No matches",
        onRenderItem: (index) => _renderRow(index)
      })
    },
    methods: {
      filteredItems: () => {
        const items = model.items ?? [];
        const search = model.search?.trim();
        if (!model.filterable || !search) {
          return items;
        }
        if (model.onMatchItem) {
          return items.filter((item) => model.onMatchItem(item, search, model));
        }
        return items.filter((item) => _matchesDefault(item, search));
      },
      selectItem: (item) => {
        const items = model.filteredItems();
        model.activeKey = _itemKey(item, items.indexOf(item));
        const key = model.activeKey;
        asyncSafe(() => model.onItemSelect?.(item, key, model));
      },
      // "nearest" by default so selecting an already-visible row does not shove the list
      // around; the mount call centres, because there the row starts off-screen.
      scrollToActive: (align = "nearest") => {
        if (model.activeKey == null) {
          return;
        }
        const items = model.filteredItems();
        const index = items.findIndex((item, i) => _itemKey(item, i) === model.activeKey);
        if (index >= 0) {
          model.virtualList.scrollToIndex(index, align);
        }
      }
    },
    events: {
      // Fires on click selection too, where the row is already visible and "nearest" is a
      // no-op — the case it exists for is a caller assigning activeKey.
      onChangeActiveKey: () => {
        model.scrollToActive();
      },
      // The box shows the search a caller assigns, not only what was typed there. Nothing
      // carried it into the SearchField, so a preseeded search narrowed the list under an
      // empty box, and a cleared one stayed in the box for the next keystroke to bring back.
      onChangeSearch: () => {
        _showSearchInBox();
      }
    },
    init: () => {
      _showSearchInBox();
    },
    mount: () => {
      model.scrollToActive("center");
    },
    View: () => /* @__PURE__ */ jsxs("div", { id: model.htmlId(), className: "ueca-filterablelist", role: "listbox", children: [
      model.filterable ? /* @__PURE__ */ jsx(model.searchField.View, {}) : null,
      /* @__PURE__ */ jsx(model.virtualList.View, {})
    ] })
  };
  const model = useUIBase(struct, params);
  return model;
  function _showSearchInBox() {
    const search = model.search ?? "";
    if (model.searchField.value !== search) {
      model.searchField.value = search;
    }
  }
  function _renderRow(index) {
    const items = model.filteredItems();
    const item = items[index];
    if (item === void 0) {
      return null;
    }
    const key = _itemKey(item, index);
    const active = model.activeKey != null && key === model.activeKey;
    const className = "ueca-filterablelist-row" + (active ? " ueca-active" : "");
    return /* @__PURE__ */ jsx(
      "div",
      {
        className,
        role: "option",
        "aria-selected": active,
        onClick: () => model.selectItem(item),
        children: model.onRenderItem ? model.onRenderItem(item, { index, active }, model) : /* @__PURE__ */ jsx("span", { className: "ueca-truncate", children: _itemText(item) })
      }
    );
  }
  function _itemKey(item, index) {
    if (model.itemKeyField != null) {
      const value = item?.[model.itemKeyField];
      if (value != null) {
        return String(value);
      }
    }
    if (typeof item === "string") {
      return item;
    }
    return String(index);
  }
  function _itemText(item) {
    if (typeof item === "string") {
      return item;
    }
    if (item != null && typeof item === "object") {
      const record = item;
      for (const field of ["name", "label", "value"]) {
        if (typeof record[field] === "string") {
          return record[field];
        }
      }
      return JSON.stringify(item);
    }
    return String(item);
  }
  function _matchesDefault(item, search) {
    return _itemText(item).toLowerCase().includes(search.toLowerCase());
  }
}
const FilterableList = UECA.getFC(useFilterableList);
export {
  FilterableList,
  useFilterableList
};
//# sourceMappingURL=filterableList.js.map
