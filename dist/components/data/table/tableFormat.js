const textCollator = new Intl.Collator(void 0, { numeric: true, sensitivity: "base" });
const DATE_STYLES = {
  date: { dateStyle: "short" },
  time: { timeStyle: "medium" },
  dateTime: { dateStyle: "short", timeStyle: "short" }
};
const _dateFormats = /* @__PURE__ */ new Map();
function _dateFormat(shape, timeZone) {
  const key = `${shape}|${timeZone ?? ""}`;
  let format = _dateFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(void 0, { ...DATE_STYLES[shape], ...timeZone ? { timeZone } : {} });
    _dateFormats.set(key, format);
  }
  return format;
}
function cellOf(column, row, rowIndex) {
  return { column, row, rowIndex, rowNumber: rowIndex + 1 };
}
function _defaultAlign(column) {
  switch (column.dataType) {
    case "number":
      return "right";
    case "boolean":
      return "center";
    default:
      return "left";
  }
}
function cellClass(column, base) {
  return `${base} ueca-align-${column.align ?? _defaultAlign(column)}`;
}
function stickyClassFor(colIndex, sticky) {
  if (sticky && colIndex === 0) {
    return " ueca-col-sticky ueca-col-sticky-first";
  }
  return "";
}
function _asBoolean(value) {
  if (typeof value === "string") {
    return value.toLowerCase() === "true";
  }
  return !!value;
}
function _formatDate(value, format) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return format.format(date);
}
function formatValue(value, column) {
  if (value == null) {
    return "";
  }
  switch (column.dataType) {
    case "number": {
      const n = Number(value);
      if (Number.isNaN(n)) {
        return String(value);
      }
      return column.decimals != null ? n.toFixed(column.decimals) : String(n);
    }
    case "boolean":
      return _asBoolean(value) ? "Yes" : "No";
    case "date":
    case "time":
    case "dateTime":
      return _formatDate(value, _dateFormat(column.dataType, column.timeZone));
    default:
      return String(value);
  }
}
function formatText(row, column) {
  if (!column.field) {
    return "";
  }
  const formatted = formatValue(row[column.field], column);
  return typeof formatted === "string" ? formatted : String(row[column.field] ?? "");
}
function cellContent(column, row, rowIndex) {
  if (column.cellView) {
    return column.cellView(cellOf(column, row, rowIndex));
  }
  if (!column.field) {
    return null;
  }
  return formatValue(row[column.field], column);
}
function compareValues(x, y, column) {
  if (x == null && y == null) {
    return 0;
  }
  if (x == null) {
    return 1;
  }
  if (y == null) {
    return -1;
  }
  if (column.dataType === "number") {
    return _compareReadings(Number(x), Number(y), x, y);
  }
  if (column.dataType === "date" || column.dataType === "time" || column.dataType === "dateTime") {
    return _compareReadings(new Date(x).getTime(), new Date(y).getTime(), x, y);
  }
  if (typeof x === "number" && typeof y === "number") {
    return _compareReadings(x, y, x, y);
  }
  return textCollator.compare(String(x), String(y));
}
function _compareReadings(a, b, x, y) {
  const aReadable = !Number.isNaN(a);
  const bReadable = !Number.isNaN(b);
  if (aReadable && bReadable) {
    return a - b;
  }
  if (aReadable !== bReadable) {
    return aReadable ? -1 : 1;
  }
  return textCollator.compare(String(x), String(y));
}
export {
  cellClass,
  cellContent,
  cellOf,
  compareValues,
  formatText,
  stickyClassFor
};
//# sourceMappingURL=tableFormat.js.map
