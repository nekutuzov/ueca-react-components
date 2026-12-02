import { describe, expect, it } from "vitest";
import {
    areaPath, clockLabel, formatValue, lastMeasuredIndex, linePath, niceScale, parseUtc, sampleTimeLabel, segments,
    timeTicks, trailingGapStart, yOf
} from "./timeSeriesScale";

const FIVE_MINUTES = 5 * 60 * 1000;

describe("niceScale", () => {
    it("tops the axis at a round step above the largest value", () => {
        expect(niceScale(1234)).toEqual({ max: 1500, ticks: [0, 500, 1000, 1500] });
        expect(niceScale(87)).toEqual({ max: 100, ticks: [0, 50, 100] });
    });

    // An empty or all-zero series still needs an axis to draw nothing on.
    it("gives a flat series an axis of its own", () => {
        expect(niceScale(0)).toEqual({ max: 1, ticks: [0, 1] });
        expect(niceScale(Number.NaN)).toEqual({ max: 1, ticks: [0, 1] });
    });
});

describe("segments", () => {
    // "Not measured" and "measured zero" are different facts, so a null breaks the line.
    it("breaks the line at every gap instead of dropping it to zero", () => {
        expect(segments([1, null, 2, 3, null])).toEqual([[[0, 1]], [[2, 2], [3, 3]]]);
        expect(segments([null, null])).toEqual([]);
    });
});

describe("paths", () => {
    it("places y at 0 for the axis top and 100 for the baseline, clamping outside values", () => {
        expect(yOf(25, 100)).toBe(75);
        expect(yOf(150, 100)).toBe(0);
        expect(yOf(-5, 100)).toBe(100);
    });

    it("closes the area down to the baseline under the line", () => {
        const segment: [number, number][] = [[2, 50], [3, 100]];

        expect(linePath(segment, 100)).toBe("M2,50L3,0");
        expect(areaPath(segment, 100)).toBe("M2,50L3,0L3,100L2,100Z");
    });

    // A single sample between two gaps would otherwise draw nothing at all.
    it("draws a lone sample as a short flat stub", () => {
        expect(linePath([[4, 50]], 100)).toBe("M3.5,50L4.5,50");
    });
});

describe("timeTicks", () => {
    it("marks every six hours across a day, on whole local hours", () => {
        const start = new Date(2026, 8, 13, 10, 55).getTime();

        const ticks = timeTicks(start, FIVE_MINUTES, 288);

        expect(ticks.map(tick => new Date(start + tick.index * FIVE_MINUTES).getHours())).toEqual([12, 18, 0, 6]);
        expect(ticks.every(tick => new Date(start + tick.index * FIVE_MINUTES).getMinutes() === 0)).toBe(true);
    });

    it("marks every hour across a short window", () => {
        const start = new Date(2026, 8, 13, 9, 30).getTime();

        const ticks = timeTicks(start, FIVE_MINUTES, 36);

        expect(ticks.map(tick => new Date(start + tick.index * FIVE_MINUTES).getHours())).toEqual([10, 11, 12]);
    });
});

describe("gaps", () => {
    it("finds the run of nulls that reaches the newest sample, and only that one", () => {
        expect(trailingGapStart([1, 2, null, null])).toBe(2);
        expect(trailingGapStart([1, null, 2])).toBe(-1);
        expect(trailingGapStart([null, null])).toBe(0);
        expect(lastMeasuredIndex([1, 2, null])).toBe(1);
        expect(lastMeasuredIndex([null])).toBe(-1);
    });
});

describe("labels", () => {
    it("says today or yesterday rather than a date when it can", () => {
        const now = new Date(2026, 8, 14, 12, 0).getTime();

        expect(sampleTimeLabel(new Date(2026, 8, 14, 9, 25).getTime(), now)).toMatch(/^Today /);
        expect(sampleTimeLabel(new Date(2026, 8, 13, 18, 40).getTime(), now)).toMatch(/^Yesterday /);
        expect(sampleTimeLabel(new Date(2026, 8, 10, 18, 40).getTime(), now)).not.toMatch(/^(Today|Yesterday) /);
    });

    it("sets a percent against its number and gives any other unit a space", () => {
        expect(formatValue(41.26, "%", 0)).toBe("41%");
        expect(formatValue(1234, "ms", 0)).toBe(`${(1234).toLocaleString()} ms`);
        expect(formatValue(7, "", 0)).toBe("7");
    });
});

// A server's clock, or any zone an app names, in place of the browser's. Each case pairs UTC with
// Asia/Kolkata (UTC+5:30), whose whole hours fall on the half hours of UTC, so the result does not
// depend on the zone the tests run in.
describe("a named time zone", () => {
    const HALF_HOUR = 30 * 60 * 1000;
    const start = Date.UTC(2026, 0, 30, 0, 0);

    it("ticks on the whole hours of the zone's clock", () => {
        expect(timeTicks(start, HALF_HOUR, 12, "UTC").map((tick) => tick.index)).toEqual([0, 2, 4, 6, 8, 10]);
        expect(timeTicks(start, HALF_HOUR, 12, "Asia/Kolkata").map((tick) => tick.index)).toEqual([1, 3, 5, 7, 9, 11]);
    });

    it("labels a time on the zone's clock", () => {
        const at = Date.UTC(2026, 0, 30, 6, 5);
        const inZone = (timeZone: string) => new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", timeZone }).format(at);

        expect(clockLabel(at, "UTC")).toBe(inZone("UTC"));
        expect(clockLabel(at, "Asia/Kolkata")).toBe(inZone("Asia/Kolkata"));
    });

    // 23:00 UTC on the 29th is the morning of the 30th in Kolkata, where it is now 06:30.
    it("says today or yesterday by the zone's calendar", () => {
        const now = Date.UTC(2026, 0, 30, 1, 0);
        const lateEvening = Date.UTC(2026, 0, 29, 23, 0);

        expect(sampleTimeLabel(lateEvening, now, undefined, "UTC")).toMatch(/^Yesterday /);
        expect(sampleTimeLabel(lateEvening, now, undefined, "Asia/Kolkata")).toMatch(/^Today /);
        expect(sampleTimeLabel(Date.UTC(2026, 0, 27, 12, 0), now, undefined, "UTC")).not.toMatch(/^(Today|Yesterday) /);
    });
});

// startUtc means UTC. Date.parse reads a zoneless ISO time as local, which moved the whole axis by the
// browser's offset from UTC.
describe("parseUtc", () => {
    it("reads a time without a zone as UTC", () => {
        expect(parseUtc("2026-11-04T20:47:12")).toBe(Date.UTC(2026, 10, 4, 20, 47, 12));
        expect(parseUtc("2026-11-04T20:47")).toBe(Date.UTC(2026, 10, 4, 20, 47));
        expect(parseUtc("2026-11-04T20:47:12.250")).toBe(Date.UTC(2026, 10, 4, 20, 47, 12, 250));
    });

    it("keeps the zone a time names", () => {
        expect(parseUtc("2026-11-04T20:47:12Z")).toBe(Date.UTC(2026, 10, 4, 20, 47, 12));
        expect(parseUtc("2026-11-04T20:47:12-05:00")).toBe(Date.UTC(2026, 10, 5, 1, 47, 12));
    });

    it.each([undefined, "", "not a time"])("has no moment for %j", (value) => {
        expect(parseUtc(value)).toBeNaN();
    });
});
