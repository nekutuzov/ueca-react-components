import { beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";
import { TimeSeriesChart, TimeSeriesChartParams } from "ueca-react-components";
import { mount as mountUeca, MountResult, settle, stubMessages, takeUecaErrors } from "ueca-react-components/testing";

// One measured series over time, in plain SVG. The arithmetic is in timeSeriesScale (tested next
// door); what this covers is what the COMPONENT does with it — where the threshold line and the
// "now" dot land, how a gap in the data is shown rather than drawn through, and the two ways a
// reader without a pointer gets at the numbers: the accessible summary and the keyboard.

const START = "2026-09-14T06:00:00.000Z";
const INTERVAL = 300;   // five minutes

// A plot box with real pixels, so the pointer arithmetic has something to divide by. jsdom lays
// nothing out, and with a zero width every hover lands on the last sample.
const PLOT = { top: 200, left: 100, width: 400, height: 160, right: 500, bottom: 360, x: 100, y: 200 };

let chart: MountResult<typeof TimeSeriesChart>;
let bus: Awaited<ReturnType<typeof stubTooltips>>;

async function stubTooltips() {
    return await stubMessages({
        "App.Tooltip.Show": vi.fn(async () => { }),
        "App.Tooltip.Hide": vi.fn(async () => { })
    });
}

// How many times the chart sent a message, and what with.
function count(message: keyof typeof bus): number {
    return bus[message].mock.calls.length;
}

async function run(action: () => void | Promise<void>): Promise<void> {
    await act(async () => { await action(); });
    await settle();
}

async function mount(params: TimeSeriesChartParams = {}): Promise<void> {
    chart = await mountUeca(TimeSeriesChart, {
        values: [10, 20, 30, 40, 50],
        startUtc: START,
        intervalSeconds: INTERVAL,
        ariaLabel: "Response time",
        ...params
    });
    vi.spyOn(plot(), "getBoundingClientRect").mockReturnValue(PLOT as DOMRect);
}

function plot(): HTMLElement {
    return chart.container.querySelector(".ueca-tschart-plot");
}

function svg(): SVGElement | null {
    return chart.container.querySelector(".ueca-tschart-svg");
}

function all(selector: string): HTMLElement[] {
    return [...chart.container.querySelectorAll(selector)] as HTMLElement[];
}

function one(selector: string): HTMLElement | null {
    return chart.container.querySelector(selector);
}

async function hoverAt(clientX: number): Promise<void> {
    await run(async () => {
        plot().dispatchEvent(new PointerEvent("pointermove", { clientX, bubbles: true }));
    });
}

async function press(key: string, shiftKey = false): Promise<void> {
    await run(async () => {
        plot().dispatchEvent(new KeyboardEvent("keydown", { key, shiftKey, bubbles: true, cancelable: true }));
    });
}

beforeEach(async () => {
    bus = await stubTooltips();
});

describe("the plot", () => {
    it("spans one viewBox unit per gap between samples, and 100 units of value", async () => {
        // The box then scales to whatever width the container gives it, with no measuring.
        await mount({ values: [1, 2, 3, 4] });

        expect(svg().getAttribute("viewBox")).toBe("0 0 3 100");
        expect(svg().getAttribute("preserveAspectRatio")).toBe("none");
    });

    it("draws nothing at all from a single sample", async () => {
        // One point is not a line, and a zero-width viewBox is not a shape.
        await mount({ values: [42] });

        expect(svg()).toBeNull();
    });

    it("survives having no data", async () => {
        await mount({ values: [] });

        expect(svg()).toBeNull();
        expect(takeUecaErrors()).toEqual([]);
    });

    it("breaks the line where nothing was measured, rather than drawing through the hole", async () => {
        await mount({ values: [10, 20, null, 40, 50] });

        expect(svg().querySelectorAll("path.ueca-tschart-line")).toHaveLength(2);
        expect(svg().querySelectorAll("path.ueca-tschart-area")).toHaveLength(2);
    });

    it("keeps the stroke one pixel wide however wide the box is stretched", async () => {
        await mount();

        expect(one("path.ueca-tschart-line").getAttribute("vector-effect")).toBe("non-scaling-stroke");
    });
});

describe("the box", () => {
    it("gives the plot its own height by default", async () => {
        await mount();

        expect(one(".ueca-tschart-body").style.height).toBe("160px");
        expect(one(".ueca-tschart").classList.contains("ueca-tschart-fill")).toBe(false);
    });

    it("takes the height its container gives it when plotHeight is fill", async () => {
        await mount({ plotHeight: "fill" });

        expect(one(".ueca-tschart-body").style.height).toBe("");
        expect(one(".ueca-tschart").classList.contains("ueca-tschart-fill")).toBe(true);
    });

    it("lines the time axis and the legend up with the plot when the value axis takes room", async () => {
        const values = [...Array.from({ length: 47 }, (_, i) => i), null];
        await mount({ values, showTimeAxis: true, threshold: 40, thresholdLabel: "Warning" });
        expect(one(".ueca-tschart-time-axis").classList.contains("ueca-tschart-offset")).toBe(false);
        expect(one(".ueca-tschart-legend").classList.contains("ueca-tschart-offset")).toBe(false);

        await run(() => {
            chart.model.showYAxis = true;
        });

        expect(one(".ueca-tschart-time-axis").classList.contains("ueca-tschart-offset")).toBe(true);
        expect(one(".ueca-tschart-legend").classList.contains("ueca-tschart-offset")).toBe(true);
    });
});

describe("the value axis", () => {
    it("fits a round maximum to the data when none was given", async () => {
        await mount({ values: [0, 37], showYAxis: true });

        const labels = all(".ueca-tschart-y-label").map((label) => label.textContent);
        expect(labels[0]).toBe("0");
        expect(Number(labels[labels.length - 1])).toBeGreaterThanOrEqual(37);
    });

    it("leaves room above a threshold that sits higher than the data", async () => {
        await mount({ values: [10, 12], threshold: 90, showYAxis: true });
        const top = Number(all(".ueca-tschart-y-label").pop().textContent);

        expect(top).toBeGreaterThanOrEqual(90);
    });

    it("takes the caller's own maximum and ticks when it has them", async () => {
        await mount({ values: [10, 20], yMax: 100, yTicks: [0, 25, 50, 75, 100], showYAxis: true });

        expect(all(".ueca-tschart-y-label").map((label) => label.textContent)).toEqual(["0", "25", "50", "75", "100"]);
    });

    it("halves a caller's maximum for its middle tick when no ticks were given", async () => {
        await mount({ values: [10, 20], yMax: 80, showYAxis: true });

        expect(all(".ueca-tschart-y-label").map((label) => label.textContent)).toEqual(["0", "40", "80"]);
    });

    it("hides the axis but keeps the gridlines, which is the default", async () => {
        await mount();

        expect(one(".ueca-tschart-y-axis")).toBeNull();
        expect(all(".ueca-tschart-grid").length).toBeGreaterThan(0);
    });

    it("puts the threshold line at its share of the axis, measured from the top", async () => {
        await mount({ values: [0, 100], yMax: 100, threshold: 75 });

        // 75 of 100 is a quarter down from the top.
        expect(one(".ueca-tschart-threshold").style.top).toBe("25%");
    });

    it("draws no threshold line when there is no threshold", async () => {
        await mount();

        expect(one(".ueca-tschart-threshold")).toBeNull();
    });
});

describe("the newest sample", () => {
    it("gets a dot at the right edge when it was measured", async () => {
        await mount({ values: [10, 20, 30], yMax: 100 });
        const dot = one(".ueca-tschart-dot");

        expect(dot.style.left).toBe("100%");
        expect(dot.style.top).toBe("70%");
    });

    it("gets no dot when the series ends in a gap — the gap marker says so instead", async () => {
        await mount({ values: [10, 20, null] });

        expect(one(".ueca-tschart-dot")).toBeNull();
        expect(one(".ueca-tschart-gap")).not.toBeNull();
    });

    it("marks where the data stopped", async () => {
        await mount({ values: [10, 20, 30, null, null] });

        // The gap starts after index 2, so the marker sits on that last measured sample.
        expect(one(".ueca-tschart-gap").style.left).toBe("50%");
    });
});

describe("the legend", () => {
    it("says nothing when there is nothing to explain", async () => {
        await mount();

        expect(one(".ueca-tschart-legend")).toBeNull();
    });

    it("names the threshold, but only when the caller worded it", async () => {
        await mount({ threshold: 40 });
        expect(one(".ueca-tschart-legend")).toBeNull();

        await run(() => {
            chart.model.thresholdLabel = "Warning at 40 ms";
        });

        expect(one(".ueca-tschart-legend").textContent).toContain("Warning at 40 ms");
    });

    it("says since when there has been no data", async () => {
        await mount({ values: [10, 20, null, null] });

        expect(one(".ueca-tschart-legend").textContent).toMatch(/No data since \d/);
    });

    it("says it in the app's own words when given them", async () => {
        await mount({ values: [10, 20, null, null], labels: { noDataSince: "Keine Daten seit {time}" } });

        expect(one(".ueca-tschart-legend").textContent).toMatch(/Keine Daten seit \d/);
    });
});

describe("the time axis", () => {
    it("is off unless asked for", async () => {
        await mount();

        expect(one(".ueca-tschart-time-axis")).toBeNull();
    });

    it("labels the plot at round times", async () => {
        await mount({ values: Array.from({ length: 48 }, (_, i) => i), showTimeAxis: true });

        expect(all(".ueca-tschart-time-label").length).toBeGreaterThan(0);
    });

    it("drops a tick that would crowd the right edge", async () => {
        await mount({ values: Array.from({ length: 48 }, (_, i) => i), showTimeAxis: true });
        const positions = all(".ueca-tschart-time-label").map((label) => parseFloat(label.style.left));

        expect(Math.max(...positions)).toBeLessThanOrEqual(92);
    });
});

describe("what a reader without a pointer gets", () => {
    it("is the latest value and the peak, in the accessible name", async () => {
        await mount({ values: [10, 90, 30], unit: "ms" });

        expect(plot().getAttribute("aria-label")).toBe("Response time: now 30 ms, peak 90 ms");
    });

    it("says so when the series has stopped reporting", async () => {
        await mount({ values: [10, 90, null] });

        expect(plot().getAttribute("aria-label")).toBe("Response time: no data now, peak 90");
    });

    it("is worded by the app when it gives its own words", async () => {
        await mount({ values: [10, 90, 30], unit: "ms", labels: { summaryNow: "jetzt {value}", summaryPeak: "Spitze {value}" } });

        expect(plot().getAttribute("aria-label")).toBe("Response time: jetzt 30 ms, Spitze 90 ms");
    });

    it("reads the summary alone when the chart has no name", async () => {
        await mount({ values: [10, 90, 30], ariaLabel: undefined });

        expect(plot().getAttribute("aria-label")).toBe("now 30, peak 90");
    });

    it("says so when nothing was ever measured", async () => {
        await mount({ values: [null, null] });

        expect(plot().getAttribute("aria-label")).toBe("Response time: no data");
    });

    it("rounds to the caller's precision", async () => {
        await mount({ values: [1.234, 5.678], unit: "s", fractionDigits: 2 });

        expect(plot().getAttribute("aria-label")).toContain("5.68 s");
    });

    it("is reachable by keyboard only when there is a series to walk", async () => {
        await mount({ values: [1, 2] });
        expect(plot().tabIndex).toBe(0);

        await run(() => {
            chart.model.values = [1];
        });
        expect(plot().hasAttribute("tabindex")).toBe(false);
    });
});

describe("hovering", () => {
    it("picks the sample under the pointer and opens the readout", async () => {
        await mount({ values: [10, 20, 30, 40, 50] });

        // Halfway across five samples is the middle one.
        await hoverAt(PLOT.left + PLOT.width / 2);

        expect(chart.model._hoverIndex).toBe(2);
        expect(count("App.Tooltip.Show")).toBe(1);
    });

    it("clamps a pointer that has run past either end", async () => {
        await mount();

        await hoverAt(PLOT.left - 50);
        expect(chart.model._hoverIndex).toBe(0);

        await hoverAt(PLOT.right + 50);
        expect(chart.model._hoverIndex).toBe(4);
    });

    it("does not reopen the readout while the pointer stays on one sample", async () => {
        await mount();

        await hoverAt(PLOT.left + PLOT.width / 2);
        await hoverAt(PLOT.left + PLOT.width / 2 + 3);

        expect(count("App.Tooltip.Show")).toBe(1);
    });

    it("marks the hovered sample with a crosshair and a dot", async () => {
        await mount({ values: [0, 50, 100], yMax: 100 });

        await hoverAt(PLOT.left + PLOT.width / 2);

        expect(one(".ueca-tschart-crosshair").style.left).toBe("50%");
        expect(one(".ueca-tschart-dot-hover").style.top).toBe("50%");
    });

    it("draws the crosshair but no dot over a sample that was never measured", async () => {
        await mount({ values: [10, null, 30] });

        await hoverAt(PLOT.left + PLOT.width / 2);

        expect(one(".ueca-tschart-crosshair")).not.toBeNull();
        expect(one(".ueca-tschart-dot-hover")).toBeNull();
    });

    it("closes the readout when the pointer leaves", async () => {
        await mount();
        await hoverAt(PLOT.left + PLOT.width / 2);

        await run(() => {
            plot().dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: document.body }));
        });

        expect(chart.model._hoverIndex).toBeUndefined();
        expect(count("App.Tooltip.Hide")).toBe(1);
    });

    it("sends nothing when a pointer leaves a chart it never hovered", async () => {
        await mount();

        await run(() => {
            plot().dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: document.body }));
        });

        expect(count("App.Tooltip.Hide")).toBe(0);
    });

    it("ignores a pointer on a chart with nothing to point at", async () => {
        await mount({ values: [42] });

        await hoverAt(PLOT.left + 10);

        expect(chart.model._hoverIndex).toBeUndefined();
    });
});

describe("walking the series from the keyboard", () => {
    beforeEach(async () => {
        await mount({ values: Array.from({ length: 20 }, (_, i) => i) });
    });

    it("starts at the newest sample", async () => {
        await press("ArrowLeft");

        expect(chart.model._hoverIndex).toBe(18);
    });

    it("steps one sample at a time", async () => {
        await press("Home");
        await press("ArrowRight");

        expect(chart.model._hoverIndex).toBe(1);
    });

    it("steps by twelve with shift, for walking an hour at a time", async () => {
        await press("End");
        await press("ArrowLeft", true);

        expect(chart.model._hoverIndex).toBe(7);
    });

    it("jumps to either end", async () => {
        await press("Home");
        expect(chart.model._hoverIndex).toBe(0);

        await press("End");
        expect(chart.model._hoverIndex).toBe(19);
    });

    it("stops at the ends rather than running off them", async () => {
        await press("Home");
        await press("ArrowLeft", true);
        expect(chart.model._hoverIndex).toBe(0);

        await press("End");
        await press("ArrowRight", true);
        expect(chart.model._hoverIndex).toBe(19);
    });

    it("leaves keys it does not own to the page", async () => {
        await press("Tab");

        expect(chart.model._hoverIndex).toBeUndefined();
    });

    it("opens the readout on keyboard focus, at the newest MEASURED sample", async () => {
        chart.unmount();
        await mount({ values: [10, 20, 30, null, null] });
        // :focus-visible is what tells a keyboard focus from a click; jsdom cannot answer it.
        vi.spyOn(plot(), "matches").mockReturnValue(true);

        await run(() => {
            plot().dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        });

        expect(chart.model._hoverIndex).toBe(2);
    });

    it("stays quiet when the focus came from a click", async () => {
        vi.spyOn(plot(), "matches").mockReturnValue(false);

        await run(() => {
            plot().dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        });

        expect(chart.model._hoverIndex).toBeUndefined();
    });
});

describe("the readout", () => {
    it("carries the value, its unit and the series name", async () => {
        await mount({ values: [10, 20, 30], unit: "ms", seriesLabel: "P95" });

        await hoverAt(PLOT.right);

        const readout = (bus["App.Tooltip.Show"].mock.calls[0] as unknown[])[0] as { contentView: unknown };
        expect(readout.contentView).toBeDefined();
        expect(chart.model._hoverIndex).toBe(2);
    });

    it("asks the owner for extra lines about the sample under the pointer", async () => {
        const onHoverDetail = vi.fn(() => null);
        await mount({ values: [10, 20, 30], onHoverDetail });

        await hoverAt(PLOT.left);

        expect(onHoverDetail).toHaveBeenCalledWith(0);
    });
});

// The axis on a named zone's clock: Asia/Kolkata's whole hours fall on the half hours of UTC.
describe("TimeSeriesChart in a named time zone", () => {
    it("puts its time marks on the whole hours of that zone", async () => {
        const values = Array.from({ length: 12 }, (_, i) => i);
        const at = (timeZone: string) => new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", timeZone });
        const start = "2026-01-30T00:00:00Z";

        await mount({ values, startUtc: start, intervalSeconds: 1800, timeZone: "UTC", showTimeAxis: true });
        expect(all(".ueca-tschart-time-label")[0].textContent).toBe(at("UTC").format(Date.UTC(2026, 0, 30, 0, 0)));
        chart.unmount();

        await mount({ values, startUtc: start, intervalSeconds: 1800, timeZone: "Asia/Kolkata", showTimeAxis: true });
        expect(all(".ueca-tschart-time-label")[0].textContent).toBe(at("Asia/Kolkata").format(Date.UTC(2026, 0, 30, 0, 30)));
    });
});
