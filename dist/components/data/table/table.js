import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { cellClass, cellContent, cellOf, stickyClassFor } from "./tableFormat.js";
import { rowHeightOf, updateWindow, stableColumns, rowKeyOf, hasFilterRow, headerHeight, derive } from "./tableDerive.js";
import { keyDown, pointerDown, focusOut, focusIn, filterKeyDown, endResize, moveResize, startResize, resetColumnWidth, rowClick, rowMouseDown } from "./tableInteractions.js";
/* empty css          */
import { useUIBase } from "../../base/uiBase.js";
import { Grid } from "../../layout/grid.js";
import { Block } from "../../layout/block.js";
import { Icon } from "../../misc/icon/icon.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useTable(params) {
  const struct = {
    props: {
      id: useTable.name,
      rows: [],
      columns: [],
      rowKeyField: void 0,
      sortKey: void 0,
      sortDirection: "asc",
      selectable: false,
      selectedKey: void 0,
      multiSelect: false,
      selectedKeys: [],
      filters: {},
      stickyFirstColumn: false,
      resizableColumns: false,
      _columnWidths: {},
      virtualized: false,
      rowHeight: void 0,
      _themeRowHeight: 0,
      overscan: 6,
      maxRows: 2e3,
      emptyView: "No rows to show",
      _keyboardFocus: false,
      _hoverKey: void 0,
      _winStart: 0,
      _winEnd: 0,
      __rootRef: { current: null },
      __resizeObserver: void 0,
      __anchorKey: void 0,
      __resize: void 0,
      __derived: { rows: void 0, filters: void 0, sig: void 0, filtered: void 0, sorted: void 0, columns: void 0, viewportH: 0 }
    },
    methods: {
      filteredRows: () => {
        return derive(model).filtered;
      },
      sortedRows: () => {
        return derive(model).sorted;
      },
      displayRows: () => {
        const sorted = model.sortedRows();
        if (model.virtualized) {
          return sorted;
        }
        return sorted.length > model.maxRows ? sorted.slice(0, model.maxRows) : sorted;
      },
      toggleSort: (column) => {
        if (!column.sortable) {
          return;
        }
        const direction = model.sortKey === column.key && model.sortDirection === "asc" ? "desc" : "asc";
        model.sortKey = column.key;
        model.sortDirection = direction;
        if (model.onSortChange) {
          asyncSafe(() => model.onSortChange(column.key, direction, model));
        }
      },
      setFilter: (key, value) => {
        model.filters = { ...model.filters, [key]: value };
      },
      selectRow: (row, key) => {
        if (!_isSelectable()) {
          return;
        }
        model.selectedKey = key;
        if (model.multiSelect) {
          model.__anchorKey = key;
          model.selectedKeys = [key];
        }
        if (model.onSelectionChange) {
          asyncSafe(() => model.onSelectionChange(row, key, model));
        }
      },
      isRowSelected: (key) => {
        if (model.multiSelect) {
          return model.selectedKeys?.includes(key) ?? false;
        }
        return key === model.selectedKey;
      },
      toggleRowSelected: (row, key) => {
        const current = model.selectedKeys ?? [];
        if (current.includes(key)) {
          model.selectedKeys = current.filter((k) => k !== key);
        } else {
          model.selectedKeys = [...current, key];
        }
        model.selectedKey = key;
        model.__anchorKey = key;
        if (model.onSelectionChange) {
          asyncSafe(() => model.onSelectionChange(row, key, model));
        }
      },
      selectAllDisplayed: () => {
        model.selectedKeys = model.displayRows().map((row, i) => rowKeyOf(model, row, i));
      },
      clearSelection: () => {
        model.selectedKeys = [];
        model.selectedKey = void 0;
      },
      selectedRows: () => {
        const keys = new Set(model.multiSelect ? model.selectedKeys : [model.selectedKey]);
        return model.displayRows().filter((row, i) => keys.has(rowKeyOf(model, row, i)));
      },
      activeRowKey: () => {
        if (model._hoverKey !== void 0) {
          return model._hoverKey;
        }
        return _isSelectable() ? model.selectedKey : void 0;
      },
      activeRow: () => {
        const key = model.activeRowKey();
        if (key === void 0) {
          return void 0;
        }
        return model.displayRows().find((row, i) => rowKeyOf(model, row, i) === key);
      },
      resetColumnWidths: () => {
        model._columnWidths = {};
      },
      scrollToRow: (index) => {
        const el = model.__rootRef.current;
        if (!el) {
          return;
        }
        const headerH = headerHeight(model);
        const footerH = el.querySelector(".ueca-table-footer")?.offsetHeight ?? 0;
        if (model.virtualized) {
          const rowHeight = rowHeightOf(model);
          const rowTop = headerH + index * rowHeight;
          const rowBottom = rowTop + rowHeight;
          if (rowTop < el.scrollTop + headerH) {
            el.scrollTop = index * rowHeight;
          } else if (rowBottom > el.scrollTop + el.clientHeight - footerH) {
            el.scrollTop = rowBottom - el.clientHeight + footerH;
          }
          updateWindow(model);
          return;
        }
        const rows = model.displayRows();
        const row = rows[index];
        if (!row) {
          return;
        }
        const key = rowKeyOf(model, row, index);
        const cell = el.querySelector(`[data-rowkey="${CSS.escape(key)}"] > *`);
        if (!cell) {
          return;
        }
        const cellTop = cell.offsetTop;
        const cellBottom = cellTop + cell.offsetHeight;
        if (cellTop < el.scrollTop + headerH) {
          el.scrollTop = cellTop - headerH;
        } else if (cellBottom > el.scrollTop + el.clientHeight - footerH) {
          el.scrollTop = cellBottom - el.clientHeight + footerH;
        }
      },
      // One body row. A *View METHOD: UECA wraps it in mobx-react observer(), which since
      // mobx-react 6 also applies memo — so when _BodyView re-renders (a window shift, a
      // selection click), rows whose props are shallow-equal BAIL OUT of rendering entirely.
      // A shift pays only for the rows entering the window; a selection click only for the
      // rows whose flags flipped. That bailout is what keeps virtualized scrolling smooth,
      // so everything variable must arrive through props (see TableRowProps) and `columns`
      // must keep a stable identity (stableColumns).
      _RowView: (props) => {
        const { row, rowKey, rowIndex } = props;
        return /* @__PURE__ */ jsxs(
          "div",
          {
            "data-rowkey": rowKey,
            role: "row",
            "aria-selected": props.selectable ? props.selected : void 0,
            className: "ueca-table-row ueca-table-body-row" + (props.selected ? " ueca-selected" : "") + (props.current ? " ueca-current" : "") + (props.selectable ? " ueca-selectable" : ""),
            onMouseEnter: () => {
              model._hoverKey = rowKey;
            },
            onMouseLeave: () => {
              if (model._hoverKey === rowKey) {
                model._hoverKey = void 0;
              }
            },
            onMouseDown: (e) => {
              rowMouseDown(model, e);
            },
            onClick: (e) => {
              rowClick(model, e, row, rowKey, rowIndex);
            },
            children: [
              props.columns.map((column, colIndex) => /* @__PURE__ */ jsxs(
                "div",
                {
                  role: "gridcell",
                  className: cellClass(column, "ueca-table-cell" + stickyClassFor(colIndex, props.sticky)),
                  children: [
                    /* @__PURE__ */ jsx("span", { className: "ueca-table-cell-content", children: cellContent(column, row, rowIndex) }),
                    column.actionView && props.active && /* @__PURE__ */ jsx("span", { className: "ueca-table-cell-actions ueca-chromed-icon-buttons", children: column.actionView(cellOf(column, row, rowIndex)) })
                  ]
                },
                column.key
              )),
              /* @__PURE__ */ jsx("div", { className: "ueca-table-cell ueca-table-filler", role: "presentation" })
            ]
          }
        );
      },
      _HeaderView: () => /* @__PURE__ */ jsxs("div", { className: "ueca-table-row ueca-table-header", role: "row", children: [
        model.columns.map((column, colIndex) => /* @__PURE__ */ jsxs(
          "div",
          {
            role: "columnheader",
            "aria-sort": _ariaSort(column),
            className: cellClass(column, "ueca-table-header-cell" + (column.sortable ? " ueca-sortable" : "") + _stickyClass(colIndex)),
            onClick: () => model.toggleSort(column),
            children: [
              /* @__PURE__ */ jsx("span", { className: "ueca-table-header-label", children: column.titleView }),
              column.sortable && /* @__PURE__ */ jsx(
                Icon,
                {
                  name: _sortIconName(column),
                  size: "inherit",
                  className: "ueca-table-sort-icon"
                }
              ),
              model.resizableColumns && column.resizable !== false && /* @__PURE__ */ jsx(
                "span",
                {
                  className: "ueca-table-resize-handle",
                  ...model.tooltipProps("Drag to resize · double-click to reset", { trigger: `resize-${String(column.key)}` }),
                  onClick: (e) => {
                    e.stopPropagation();
                  },
                  onDoubleClick: (e) => {
                    resetColumnWidth(model, e, column);
                  },
                  onPointerDown: (e) => {
                    startResize(model, e, column);
                  },
                  onPointerMove: (e) => {
                    moveResize(model, e);
                  },
                  onPointerUp: (e) => {
                    endResize(model, e);
                  }
                }
              )
            ]
          },
          column.key
        )),
        /* @__PURE__ */ jsx("div", { className: "ueca-table-header-cell ueca-table-filler", role: "presentation" })
      ] }),
      _FilterRowView: () => {
        if (!hasFilterRow(model)) {
          return null;
        }
        return /* @__PURE__ */ jsxs("div", { className: "ueca-table-row ueca-table-filter-row", role: "row", children: [
          model.columns.map((column, colIndex) => /* @__PURE__ */ jsx("div", { className: "ueca-table-filter-cell" + _stickyClass(colIndex), role: "gridcell", children: column.filterable && /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              className: "ueca-table-filter-input",
              placeholder: "Filter",
              value: model.filters?.[column.key] ?? "",
              onChange: (e) => {
                model.setFilter(column.key, e.target.value);
              },
              onKeyDown: (e) => {
                filterKeyDown(model, e, column);
              }
            }
          ) }, column.key)),
          /* @__PURE__ */ jsx("div", { className: "ueca-table-filter-cell ueca-table-filler", role: "presentation" })
        ] });
      },
      _BodyView: () => {
        const rows = model.displayRows();
        if (rows.length === 0) {
          return /* @__PURE__ */ jsx("div", { className: "ueca-table-empty", role: "row", children: /* @__PURE__ */ jsx(Block, { className: "ueca-caption", children: model.emptyView }) });
        }
        const columns = stableColumns(model);
        const selectable = _isSelectable();
        const activeKey = model.activeRowKey();
        let start = 0;
        let end = rows.length;
        if (model.virtualized) {
          start = Math.min(model._winStart, Math.max(0, rows.length - 1));
          end = model._winEnd > start ? Math.min(model._winEnd, rows.length) : Math.min(start + 30, rows.length);
        }
        return /* @__PURE__ */ jsxs(Fragment, { children: [
          model.virtualized && start > 0 && /* @__PURE__ */ jsx("div", { className: "ueca-table-spacer", style: { height: start * rowHeightOf(model) } }),
          rows.slice(start, end).map((row, i) => {
            const rowIndex = start + i;
            const key = rowKeyOf(model, row, rowIndex);
            return /* @__PURE__ */ jsx(
              model._RowView,
              {
                row,
                rowKey: key,
                rowIndex,
                selected: selectable && model.isRowSelected(key),
                current: selectable && key === model.selectedKey,
                selectable,
                active: key === activeKey,
                sticky: model.stickyFirstColumn,
                columns
              },
              key
            );
          }),
          model.virtualized && end < rows.length && /* @__PURE__ */ jsx("div", { className: "ueca-table-spacer", style: { height: (rows.length - end) * rowHeightOf(model) } })
        ] });
      },
      _FooterView: () => {
        const total = model.rows?.length ?? 0;
        const filtered = model.filteredRows().length;
        const capped = !model.virtualized && filtered > model.maxRows;
        if (!capped && filtered === total) {
          return null;
        }
        const shown = capped ? model.maxRows : filtered;
        return /* @__PURE__ */ jsx("div", { className: "ueca-table-footer" + (capped ? " ueca-capped" : ""), role: "row", children: /* @__PURE__ */ jsxs(Block, { className: "ueca-caption", children: [
          "Showing ",
          shown.toLocaleString(),
          " of ",
          total.toLocaleString(),
          " rows",
          filtered !== total ? " (filtered)" : "",
          capped ? " — narrow the selection to see the rest." : ""
        ] }) });
      }
    },
    events: {
      // A table switched to virtualized after mounting — the Table playground's "Virtualized"
      // switch — sizes its window now rather than on the next scroll, which left a first page
      // of 30 rows, and a blank band below them in a taller viewport.
      onChangeVirtualized: () => {
        _syncViewport();
      }
    },
    // A theme of other metrics gives its rows another height, which a windowed table locks to.
    messages: {
      "App.Theme.Changed": async () => {
        _measureRowHeight();
        updateWindow(model);
      }
    },
    mount: () => {
      _observeViewport();
    },
    unmount: () => {
      _stopObservingViewport();
      model._hoverKey = void 0;
    },
    View: () => {
      const className = "ueca-table" + (model.virtualized ? " ueca-virtualized" : "") + (model.stickyFirstColumn ? " ueca-sticky-first" : "") + (model._keyboardFocus ? " ueca-keyboard-focus" : "");
      const vars = {
        "--ueca-table-row-h": `${rowHeightOf(model)}px`
      };
      return /* @__PURE__ */ jsxs(
        Grid,
        {
          id: model.htmlId(),
          ref: model.__rootRef,
          className,
          role: "grid",
          columns: _columnTemplate(),
          spacing: "none",
          overflow: "auto",
          tabIndex: _isSelectable() ? 0 : void 0,
          onFocus: (e) => {
            focusIn(model, e);
          },
          onBlur: (e) => {
            focusOut(model, e);
          },
          onPointerDown: () => {
            pointerDown(model);
          },
          onKeyDown: (e) => {
            keyDown(model, e);
          },
          onScroll: () => {
            updateWindow(model);
          },
          sx: vars,
          children: [
            /* @__PURE__ */ jsx(model._HeaderView, {}),
            /* @__PURE__ */ jsx(model._FilterRowView, {}),
            /* @__PURE__ */ jsx(model._BodyView, {}),
            /* @__PURE__ */ jsx(model._FooterView, {})
          ]
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _isSelectable() {
    return model.selectable || model.multiSelect;
  }
  function _observeViewport() {
    const el = model.__rootRef.current;
    if (!el || model.__resizeObserver) {
      return;
    }
    model.__resizeObserver = new ResizeObserver(() => {
      _syncViewport();
    });
    model.__resizeObserver.observe(el);
    _measureRowHeight();
    _syncViewport();
  }
  function _measureRowHeight() {
    const el = model.__rootRef.current;
    if (!el) {
      return;
    }
    const probe = document.createElement("div");
    probe.className = "ueca-table-row-probe";
    probe.style.cssText = "position: absolute; visibility: hidden; pointer-events: none; height: var(--ueca-table-row-min-h, var(--ueca-control-h-md));";
    el.appendChild(probe);
    const height = Math.round(probe.getBoundingClientRect().height);
    probe.remove();
    model._themeRowHeight = height > 0 ? height : 0;
  }
  function _syncViewport() {
    const el = model.__rootRef.current;
    if (!el) {
      return;
    }
    el.style.setProperty("--ueca-table-viewport-w", `${el.clientWidth}px`);
    model.__derived.viewportH = el.clientHeight;
    updateWindow(model);
  }
  function _stopObservingViewport() {
    model.__resizeObserver?.disconnect();
    model.__resizeObserver = void 0;
    model.__derived.viewportH = 0;
  }
  function _stickyClass(colIndex) {
    return stickyClassFor(colIndex, model.stickyFirstColumn);
  }
  function _sortIconName(column) {
    if (model.sortKey !== column.key) {
      return "sort";
    }
    return model.sortDirection === "asc" ? "sortUp" : "sortDown";
  }
  function _ariaSort(column) {
    if (!column.sortable) {
      return void 0;
    }
    if (model.sortKey !== column.key) {
      return "none";
    }
    return model.sortDirection === "asc" ? "ascending" : "descending";
  }
  function _columnTemplate() {
    const tracks = (model.columns ?? []).map((c) => _track(c));
    return [...tracks, "var(--ueca-table-filler-track, 1fr)"].join(" ");
  }
  function _track(column) {
    const override = model._columnWidths?.[column.key];
    if (override != null) {
      return `${override}px`;
    }
    const width = column.width;
    if (width == null) {
      return "auto";
    }
    if (typeof width === "number") {
      return `${width}px`;
    }
    if (typeof width === "string") {
      return width;
    }
    const min = width.min != null ? _size(width.min) : "auto";
    const max = width.max != null ? _size(width.max) : "auto";
    return `minmax(${min}, ${max})`;
  }
  function _size(value) {
    return typeof value === "number" ? `${value}px` : value;
  }
}
const Table = UECA.getFC(useTable);
export {
  Table,
  useTable
};
//# sourceMappingURL=table.js.map
