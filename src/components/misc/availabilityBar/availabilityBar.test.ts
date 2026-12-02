import { describe, expect, it } from "vitest";
import { AvailabilityBar, AvailabilityBarParams } from "ueca-react-components";
import { mount as mountUeca, MountResult, takeUecaErrors } from "ueca-react-components/testing";

// One thin bar per bucket over a window. Two thresholds decide a bucket's colour, and an unchecked
// bucket is its own thing — NOT a zero. Averaging an unchecked bucket in as 0 would report an
// outage for every hour the collector happened to be down, which is the opposite of the truth.

let bar: MountResult<typeof AvailabilityBar>;

async function mount(values: (number | null)[], params?: AvailabilityBarParams): Promise<void> {
    bar = await mountUeca(AvailabilityBar, { values, ...params });
}

function buckets(): string[] {
    return [...bar.container.querySelectorAll(".ueca-availability-bucket")]
        .map((element) => element.className.replace("ueca-availability-bucket ", ""));
}

function summary(): string {
    return (bar.container.querySelector(".ueca-availability") as HTMLElement).getAttribute("aria-label");
}

describe("each bucket's state", () => {
    it("is up at or above 99.9%, partial down to 90%, and down below that", async () => {
        await mount([1, 0.999, 0.95, 0.9, 0.5, 0]);

        expect(buckets()).toEqual([
            "ueca-availability-up",
            "ueca-availability-up",
            "ueca-availability-partial",
            "ueca-availability-partial",
            "ueca-availability-down",
            "ueca-availability-down"
        ]);
    });

    it("is unchecked for a null, which is not the same as being down", async () => {
        await mount([null, undefined, 1]);

        expect(buckets()).toEqual([
            "ueca-availability-unchecked",
            "ueca-availability-unchecked",
            "ueca-availability-up"
        ]);
    });

    it("draws one bar per bucket, in the order given", async () => {
        await mount([1, 0, 1]);

        expect(buckets()).toHaveLength(3);
    });

    it("draws nothing when it has no data yet", async () => {
        await mount(undefined);

        expect(buckets()).toHaveLength(0);
        expect(takeUecaErrors()).toEqual([]);
    });
});

describe("the summary that rides the tooltip and the accessible name", () => {
    it("averages only the buckets that were actually checked", async () => {
        // Half the window unchecked and the rest perfect is 100% available, not 50%.
        await mount([1, null, 1, null]);

        expect(summary()).toBe("Available 100% of the last 24 hours");
    });

    it("rounds a hair under perfect up to 100, rather than printing 99.96", async () => {
        await mount([0.9996, 0.9996]);

        expect(summary()).toBe("Available 100% of the last 24 hours");
    });

    it("keeps one decimal below that, so a real dip is visible", async () => {
        await mount([1, 0.9, 0.9]);

        expect(summary()).toMatch(/^Available 93\.3% of/);
    });

    it("says so plainly when nothing was checked at all", async () => {
        await mount([null, null]);

        expect(summary()).toBe("Not checked in the last 24 hours");
    });

    it("names the window it was given", async () => {
        await mount([1], { windowLabel: "the last 7 days" });

        expect(summary()).toBe("Available 100% of the last 7 days");
    });

    it("is reachable by keyboard, since the tooltip is the only place the number lives", async () => {
        await mount([1]);
        const root = bar.container.querySelector(".ueca-availability") as HTMLElement;

        expect(root.getAttribute("role")).toBe("img");
        expect(root.tabIndex).toBe(0);
    });
});

describe("an app's own words", () => {
    it("word the summary", async () => {
        await mount([1, 0.5], { windowLabel: "den letzten 24 Stunden", labels: { available: "Verfügbar {percent}% in {window}" } });

        expect(summary()).toBe("Verfügbar 75% in den letzten 24 Stunden");
    });

    it("word the summary of a bar nothing checked, keeping the defaults they leave out", async () => {
        await mount([null], { labels: { notChecked: "Nicht geprüft: {window}" } });

        expect(summary()).toBe("Nicht geprüft: the last 24 hours");
    });
});
