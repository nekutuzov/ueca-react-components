import { ChartLayout } from "./chartTypes";

// The theme as a Plotly layout template. A figure's fonts and colours come from the same tokens as
// every other component, read where the chart sits, so a themed subtree carries over too. Plotly lays
// a template under the figure's own layout: whatever the layout sets wins, and the template's axis
// styles reach every axis, xaxis2 and yaxis3 included.

const TRANSPARENT = "rgba(0, 0, 0, 0)";

// The series colours, in the order a figure takes them: the data ink first, then colours far from it
// and from each other. A theme in which two of them are one colour (accent and info often are) lists
// it once.
const COLORWAY_TOKENS = [
    "--ueca-chart-line", "--ueca-warning", "--ueca-secondary", "--ueca-error", "--ueca-accent",
    "--ueca-success", "--ueca-info"
];

// The template's layout for the theme in force at `element`.
function chartThemeLayout(element: HTMLElement): ChartLayout {
    const style = getComputedStyle(element);
    const token = (name: string) => style.getPropertyValue(name).trim();

    // Colours are resolved by the browser on a probe inside the chart (see cssColor).
    const probe = element.ownerDocument.createElement("span");
    probe.hidden = true;
    element.appendChild(probe);
    const color = (name: string) => cssColor(probe, token(name));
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
        colorway: colorway.length ? colorway : undefined,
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

// A colour as Plotly can read it. A token may hold any CSS colour, color-mix() included, which Plotly
// does not parse. The browser resolves it on the probe, and the one form it may answer that Plotly 3
// rejects, color(srgb r g b / a), is rewritten as rgba(). What the browser rejects goes to Plotly as
// it is, for Plotly to decide.
function cssColor(probe: HTMLElement, value: string): string {
    if (!value) {
        return undefined;
    }
    probe.style.color = "";
    probe.style.color = value;
    if (!probe.style.color) {
        return value;
    }
    const resolved = getComputedStyle(probe).color;
    return srgbToRgba(resolved) ?? (resolved || value);
}

function srgbToRgba(color: string): string {
    const number = "([-+]?[\\d.]+(?:e[-+]?\\d+)?)";
    const match = new RegExp(`^color\\(srgb\\s+${number}\\s+${number}\\s+${number}(?:\\s*/\\s*${number}(%?))?\\s*\\)$`, "i")
        .exec(color?.trim() ?? "");
    if (!match) {
        return undefined;
    }
    const [r, g, b] = match.slice(1, 4).map((channel) => Math.round(Math.min(1, Math.max(0, Number(channel))) * 255));
    const alpha = match[4] === undefined ? 1 : Number(match[4]) / (match[5] ? 100 : 1);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// `over` laid on `base`: plain objects merge key by key, and anything else `over` holds replaces what
// `base` has. Neither is changed.
function mergeUnder<T>(base: T, over: unknown): T {
    if (!_isPlainObject(base) || !_isPlainObject(over)) {
        return (over === undefined ? base : over) as T;
    }
    const merged: Record<string, unknown> = { ...base };
    for (const [key, value] of _entries(over)) {
        merged[key] = mergeUnder(base[key], value);
    }
    return merged as T;
}

// A deep copy in plain arrays and objects. A model keeps the figure in observable form, and Plotly
// writes into what it is given (each axis's type and the range it autoscaled to), which must not
// reach the model. Typed arrays, dates and other objects are passed as they are.
function plainCopy<T>(value: T): T {
    if (Array.isArray(value)) {
        return value.map(plainCopy) as T;
    }
    if (!_isPlainObject(value)) {
        return value;
    }
    const copy: Record<string, unknown> = {};
    for (const [key, item] of _entries(value)) {
        copy[key] = plainCopy(item);
    }
    return copy as T;
}

function _isPlainObject(value: unknown): value is Record<string, unknown> {
    if (value === null || typeof value !== "object") {
        return false;
    }
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
}

// A figure may come from JSON, where "__proto__" is an ordinary key; copied by assignment, it would
// replace the copy's prototype instead.
function _entries(value: Record<string, unknown>): [string, unknown][] {
    return Object.entries(value).filter(([key]) => key !== "__proto__");
}

function _pixels(value: string): number {
    return /^[\d.]+px$/.test(value) ? parseFloat(value) : undefined;
}

// Drops what a theme left unset, so Plotly keeps its own default instead of rejecting an empty value.
function _withoutBlanks<T>(value: T): T {
    if (!_isPlainObject(value)) {
        return value;
    }
    const kept: Record<string, unknown> = {};
    for (const [key, item] of _entries(value)) {
        const cleaned = _withoutBlanks(item);
        const empty = cleaned === undefined || cleaned === ""
            || (_isPlainObject(cleaned) && Object.keys(cleaned).length === 0);
        if (!empty) {
            kept[key] = cleaned;
        }
    }
    return kept as T;
}

export { chartThemeLayout, cssColor, srgbToRgba, mergeUnder, plainCopy };
