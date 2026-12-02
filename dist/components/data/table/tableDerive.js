import { DEFAULT_ROW_HEIGHT, HEADER_ROW_HEIGHT } from "./tableTypes.js";
import { formatText, compareValues } from "./tableFormat.js";
function rowHeightOf(model) {
  return model.rowHeight || model._themeRowHeight || DEFAULT_ROW_HEIGHT;
}
function hasFilterRow(model) {
  return model.columns?.some((c) => c.filterable) ?? false;
}
function headerHeight(model) {
  return HEADER_ROW_HEIGHT * (1 + (hasFilterRow(model) ? 1 : 0));
}
function rowKeyOf(model, row, index) {
  const value = model.rowKeyField ? row[model.rowKeyField] : void 0;
  return value != null ? String(value) : String(index);
}
function derive(model) {
  const rows = model.rows ?? [];
  const filters = model.filters ?? {};
  const sig = model.sortKey + "|" + model.sortDirection + "|" + (model.columns ?? []).map((c) => c.key).join(",");
  const cache = model.__derived;
  if (cache.sorted && cache.rows === rows && cache.filters === filters && cache.sig === sig) {
    return cache;
  }
  const active = Object.entries(filters).filter(([, text]) => !!text?.trim());
  let filtered = rows;
  if (active.length > 0) {
    filtered = rows.filter((row) => active.every(([key, text]) => {
      const column = model.columns?.find((c) => c.key === key);
      if (!column) {
        return true;
      }
      if (column.onFilter) {
        return column.onFilter(row, text);
      }
      return formatText(row, column).toLowerCase().includes(text.trim().toLowerCase());
    }));
  }
  const sortColumn = model.columns?.find((c) => c.key === model.sortKey);
  let sorted = filtered;
  if (sortColumn) {
    const sign = model.sortDirection === "desc" ? -1 : 1;
    sorted = [...filtered].sort((a, b) => sign * _compare(model, a, b, sortColumn));
  }
  cache.rows = rows;
  cache.filters = filters;
  cache.sig = sig;
  cache.filtered = filtered;
  cache.sorted = sorted;
  cache.columns = model.columns ?? [];
  return cache;
}
function _compare(model, a, b, column) {
  if (model.onSortCompare) {
    return model.onSortCompare(a, b, column);
  }
  if (column.onSortCompare) {
    return column.onSortCompare(a, b);
  }
  if (!column.field) {
    return 0;
  }
  return compareValues(a[column.field], b[column.field], column);
}
function stableColumns(model) {
  derive(model);
  return model.__derived.columns ?? [];
}
function updateWindow(model) {
  const el = model.__rootRef.current;
  if (!el || !model.virtualized) {
    return;
  }
  const q = Math.max(1, model.overscan);
  const viewportH = model.__derived.viewportH || el.clientHeight;
  const rowHeight = rowHeightOf(model);
  const visible = Math.ceil(Math.max(0, viewportH - headerHeight(model)) / rowHeight) + 1;
  const first = Math.floor(el.scrollTop / rowHeight);
  const start = Math.max(0, Math.floor(Math.max(0, first - q) / q) * q);
  const end = start + visible + 3 * q;
  if (start !== model._winStart || end !== model._winEnd) {
    model._winStart = start;
    model._winEnd = end;
  }
}
export {
  derive,
  hasFilterRow,
  headerHeight,
  rowHeightOf,
  rowKeyOf,
  stableColumns,
  updateWindow
};
//# sourceMappingURL=tableDerive.js.map
