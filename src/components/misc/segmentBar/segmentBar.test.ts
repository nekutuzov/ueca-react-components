import { describe, expect, it } from "vitest";
import { SegmentBar, SegmentBarParams, SegmentBarSegment } from "ueca-react-components";
import { mount as mountUeca, MountResult, takeUecaErrors } from "ueca-react-components/testing";

// A whole split into parts, as one bar plus a legend. The asymmetry between the two is the point: a
// part with nothing in it draws NO segment (a zero-width stripe is a rendering artefact) but keeps
// its legend row, because "0 critical" is worth reading.

const SEGMENTS: SegmentBarSegment[] = [
    { key: "ok", label: "Healthy", value: 12, intent: "success" },
    { key: "warn", label: "Degraded", value: 3, intent: "warning" },
    { key: "bad", label: "Critical", value: 0, intent: "error" }
];

let segmentBar: MountResult<typeof SegmentBar>;

async function mount(params?: SegmentBarParams): Promise<void> {
    segmentBar = await mountUeca(SegmentBar, { segments: SEGMENTS, ...params });
}

function stripes(): HTMLElement[] {
    return [...segmentBar.container.querySelectorAll(".ueca-segment-bar-segment")] as HTMLElement[];
}

function legendRows(): HTMLElement[] {
    return [...segmentBar.container.querySelectorAll(".ueca-segment-bar-legend-item")] as HTMLElement[];
}

function track(): HTMLElement {
    return segmentBar.container.querySelector(".ueca-segment-bar-track");
}

describe("the bar", () => {
    it("draws only the parts that have something in them", async () => {
        await mount();

        expect(stripes()).toHaveLength(2);
        expect(stripes()[0].className).toContain("ueca-segment-bar-success");
        expect(stripes()[1].className).toContain("ueca-segment-bar-warning");
    });

    it("sizes each stripe by its share, through flex-grow rather than a computed width", async () => {
        await mount();

        expect(stripes()[0].style.flexGrow).toBe("12");
        expect(stripes()[1].style.flexGrow).toBe("3");
    });

    it("draws nothing at all when every part is empty", async () => {
        await mount({ segments: [{ key: "ok", label: "Healthy", value: 0, intent: "success" }] });

        expect(stripes()).toHaveLength(0);
    });

    it("survives having no segments at all", async () => {
        await mount({ segments: undefined });

        expect(stripes()).toHaveLength(0);
        expect(takeUecaErrors()).toEqual([]);
    });
});

describe("the legend", () => {
    it("keeps a row for a part with nothing in it, because a zero is information", async () => {
        await mount();

        expect(legendRows()).toHaveLength(3);
        expect(legendRows()[2].textContent).toContain("Critical");
        expect(legendRows()[2].textContent).toContain("0");
    });

    it("can be turned off without costing the bar its accessible name", async () => {
        await mount({ showLegend: false });

        expect(legendRows()).toHaveLength(0);
        expect(track().getAttribute("aria-label")).toContain("Healthy 12");
    });

    it("is hidden from screen readers, because the track already says the same thing", async () => {
        await mount();
        const legend = segmentBar.container.querySelector(".ueca-segment-bar-legend");

        expect(legend.getAttribute("aria-hidden")).toBe("true");
    });
});

describe("what a screen reader gets", () => {
    it("is every part with its count, zeros included", async () => {
        await mount();

        expect(track().getAttribute("aria-label")).toBe("Healthy 12, Degraded 3, Critical 0");
    });

    it("puts the caller's label in front of the counts", async () => {
        await mount({ ariaLabel: "Sites by health" });

        expect(track().getAttribute("aria-label")).toBe("Sites by health: Healthy 12, Degraded 3, Critical 0");
    });
});
