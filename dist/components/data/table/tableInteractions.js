import { MIN_RESIZE_WIDTH } from "./tableTypes.js";
import { rowKeyOf } from "./tableDerive.js";
import { asyncSafe } from "../../../foundation/utils.js";
function rowClick(model, e, row, key, rowIndex) {
  if (!_modifierSelect(model, e, row, key, rowIndex)) {
    model.selectRow(row, key);
  }
  if (model.onRowClick) {
    asyncSafe(() => model.onRowClick(row, key, model));
  }
}
function _modifierSelect(model, e, row, key, rowIndex) {
  if (!model.multiSelect) {
    return false;
  }
  if (e.shiftKey && model.__anchorKey != null) {
    _selectRange(model, model.__anchorKey, rowIndex);
    model.selectedKey = key;
    if (model.onSelectionChange) {
      asyncSafe(() => model.onSelectionChange(row, key, model));
    }
    return true;
  }
  if (e.ctrlKey || e.metaKey) {
    model.toggleRowSelected(row, key);
    return true;
  }
  return false;
}
function rowMouseDown(model, e) {
  if (model.multiSelect && e.shiftKey) {
    e.preventDefault();
  }
}
function _selectRange(model, anchorKey, targetIndex) {
  const rows = model.displayRows();
  const anchorIndex = rows.findIndex((row, i) => rowKeyOf(model, row, i) === anchorKey);
  if (anchorIndex < 0) {
    return;
  }
  const from = Math.min(anchorIndex, targetIndex);
  const to = Math.max(anchorIndex, targetIndex);
  model.selectedKeys = rows.slice(from, to + 1).map((row, i) => rowKeyOf(model, row, from + i));
}
function keyDown(model, e) {
  if (!model.selectable && !model.multiSelect) {
    return;
  }
  if (e.target !== e.currentTarget) {
    return;
  }
  const rows = model.displayRows();
  if (rows.length === 0) {
    return;
  }
  const currentIndex = rows.findIndex((row2, i) => rowKeyOf(model, row2, i) === model.selectedKey);
  let nextIndex;
  if (e.key === "ArrowDown") {
    nextIndex = Math.min(rows.length - 1, currentIndex + 1);
  } else if (e.key === "ArrowUp") {
    nextIndex = Math.max(0, currentIndex < 0 ? 0 : currentIndex - 1);
  } else if (e.key === "Home") {
    nextIndex = 0;
  } else if (e.key === "End") {
    nextIndex = rows.length - 1;
  } else if (e.key === " " && model.multiSelect && currentIndex >= 0) {
    e.preventDefault();
    model._keyboardFocus = true;
    model.toggleRowSelected(rows[currentIndex], rowKeyOf(model, rows[currentIndex], currentIndex));
    return;
  } else if ((e.ctrlKey || e.metaKey) && (e.key === "a" || e.key === "A") && model.multiSelect) {
    e.preventDefault();
    model._keyboardFocus = true;
    model.selectAllDisplayed();
    return;
  } else if (e.key === "Enter" && currentIndex >= 0) {
    e.preventDefault();
    model._keyboardFocus = true;
    if (model.onRowClick) {
      asyncSafe(() => model.onRowClick(rows[currentIndex], rowKeyOf(model, rows[currentIndex], currentIndex), model));
    }
    return;
  } else {
    return;
  }
  e.preventDefault();
  model._keyboardFocus = true;
  const row = rows[nextIndex];
  const key = rowKeyOf(model, row, nextIndex);
  if (model.multiSelect && e.shiftKey && model.__anchorKey != null) {
    _selectRange(model, model.__anchorKey, nextIndex);
    model.selectedKey = key;
    if (model.onSelectionChange) {
      asyncSafe(() => model.onSelectionChange(row, key, model));
    }
  } else {
    model.selectRow(row, key);
  }
  model.scrollToRow(nextIndex);
}
function focusIn(model, e) {
  if (e.target === e.currentTarget) {
    model._keyboardFocus = e.currentTarget.matches(":focus-visible");
  }
}
function focusOut(model, e) {
  if (e.target === e.currentTarget) {
    model._keyboardFocus = false;
  }
}
function pointerDown(model) {
  model._keyboardFocus = false;
}
function filterKeyDown(model, e, column) {
  e.stopPropagation();
  if (e.key === "Escape") {
    model.setFilter(column.key, "");
  }
}
function startResize(model, e, column) {
  e.preventDefault();
  e.stopPropagation();
  const cell = e.currentTarget.parentElement;
  if (!cell) {
    return;
  }
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch {
    return;
  }
  model.__resize = {
    key: column.key,
    startX: e.clientX,
    startWidth: model._columnWidths?.[column.key] ?? cell.getBoundingClientRect().width
  };
}
function moveResize(model, e) {
  const drag = model.__resize;
  if (!drag) {
    return;
  }
  const width = Math.max(MIN_RESIZE_WIDTH, Math.round(drag.startWidth + (e.clientX - drag.startX)));
  model._columnWidths = { ...model._columnWidths, [drag.key]: width };
}
function endResize(model, e) {
  if (model.__resize) {
    e.currentTarget.releasePointerCapture(e.pointerId);
    model.__resize = void 0;
  }
}
function resetColumnWidth(model, e, column) {
  e.stopPropagation();
  const widths = { ...model._columnWidths };
  delete widths[column.key];
  model._columnWidths = widths;
}
export {
  endResize,
  filterKeyDown,
  focusIn,
  focusOut,
  keyDown,
  moveResize,
  pointerDown,
  resetColumnWidth,
  rowClick,
  rowMouseDown,
  startResize
};
//# sourceMappingURL=tableInteractions.js.map
