const TRANSPARENT = "rgba(0, 0, 0, 0)";
const COLORWAY_TOKENS = [
  "--ueca-chart-line",
  "--ueca-warning",
  "--ueca-secondary",
  "--ueca-error",
  "--ueca-accent",
  "--ueca-success",
  "--ueca-info"
];
function chartThemeLayout(element) {
  const style = getComputedStyle(element);
  const token = (name) => style.getPropertyValue(name).trim();
  const probe = element.ownerDocument.createElement("span");
  probe.hidden = true;
  element.appendChild(probe);
  const color = (name) => cssColor(probe, token(name));
  const ink = color("--ueca-ink");
  const inkDim = color("--ueca-ink-dim");
  const border = color("--ueca-border");
  const grid = color("--ueca-chart-grid");
  const axisInk = color("--ueca-chart-axis-ink");
  const accent = color("--ueca-accent");
  const colorway = [...new Set(COLORWAY_TOKENS.map(color).filter(Boolean))];
  probe.remove();
  const font = token("--ueca-font-ui");
  const axis = {
    automargin: true,
    gridcolor: grid,
    linecolor: border,
    zerolinecolor: border,
    tickcolor: border,
    tickfont: { color: axisInk },
    title: { font: { color: inkDim } }
  };
  return _withoutBlanks({
    font: { family: font, size: _pixels(token("--ueca-text-xs")), color: ink },
    paper_bgcolor: TRANSPARENT,
    plot_bgcolor: TRANSPARENT,
    colorway: colorway.length ? colorway : void 0,
    // Plotly's own margins (80px and more) are for a figure alone on a page. These are tight, and
    // the axes and the title push them out as far as their labels need.
    margin: { t: 32, r: 16, b: 16, l: 16 },
    title: { automargin: true },
    xaxis: axis,
    yaxis: axis,
    legend: { bgcolor: TRANSPARENT },
    hoverlabel: { font: { family: font } },
    modebar: { bgcolor: TRANSPARENT, color: inkDim, activecolor: accent }
  });
}
function cssColor(probe, value) {
  if (!value) {
    return void 0;
  }
  probe.style.color = "";
  probe.style.color = value;
  if (!probe.style.color) {
    return value;
  }
  const resolved = getComputedStyle(probe).color;
  return srgbToRgba(resolved) ?? (resolved || value);
}
function srgbToRgba(color) {
  const number = "([-+]?[\\d.]+(?:e[-+]?\\d+)?)";
  const match = new RegExp(`^color\\(srgb\\s+${number}\\s+${number}\\s+${number}(?:\\s*/\\s*${number}(%?))?\\s*\\)$`, "i").exec(color?.trim() ?? "");
  if (!match) {
    return void 0;
  }
  const [r, g, b] = match.slice(1, 4).map((channel) => Math.round(Math.min(1, Math.max(0, Number(channel))) * 255));
  const alpha = match[4] === void 0 ? 1 : Number(match[4]) / (match[5] ? 100 : 1);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
function mergeUnder(base, over) {
  if (!_isPlainObject(base) || !_isPlainObject(over)) {
    return over === void 0 ? base : over;
  }
  const merged = { ...base };
  for (const [key, value] of _entries(over)) {
    merged[key] = mergeUnder(base[key], value);
  }
  return merged;
}
function plainCopy(value) {
  if (Array.isArray(value)) {
    return value.map(plainCopy);
  }
  if (!_isPlainObject(value)) {
    return value;
  }
  const copy = {};
  for (const [key, item] of _entries(value)) {
    copy[key] = plainCopy(item);
  }
  return copy;
}
function _isPlainObject(value) {
  if (value === null || typeof value !== "object") {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
function _entries(value) {
  return Object.entries(value).filter(([key]) => key !== "__proto__");
}
function _pixels(value) {
  return /^[\d.]+px$/.test(value) ? parseFloat(value) : void 0;
}
function _withoutBlanks(value) {
  if (!_isPlainObject(value)) {
    return value;
  }
  const kept = {};
  for (const [key, item] of _entries(value)) {
    const cleaned = _withoutBlanks(item);
    const empty = cleaned === void 0 || cleaned === "" || _isPlainObject(cleaned) && Object.keys(cleaned).length === 0;
    if (!empty) {
      kept[key] = cleaned;
    }
  }
  return kept;
}
export {
  chartThemeLayout,
  cssColor,
  mergeUnder,
  plainCopy,
  srgbToRgba
};
//# sourceMappingURL=chartTheme.js.map
