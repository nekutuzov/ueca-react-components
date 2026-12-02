type TimeTick = {
    index: number;
    label: string;
};
type Segment = [index: number, value: number][];
declare function parseUtc(value: string): number;
declare function niceScale(max: number, tickCount?: number): {
    max: number;
    ticks: number[];
};
declare function segments(values: (number | null)[]): Segment[];
declare function linePath(segment: Segment, yMax: number): string;
declare function areaPath(segment: Segment, yMax: number): string;
declare function yOf(value: number, yMax: number): number;
declare function timeTicks(startMs: number, intervalMs: number, count: number, timeZone?: string): TimeTick[];
declare function sampleTimeLabel(timeMs: number, nowMs: number, days?: {
    today: string;
    yesterday: string;
}, timeZone?: string): string;
declare function clockLabel(timeMs: number, timeZone?: string): string;
declare function trailingGapStart(values: (number | null)[]): number;
declare function lastMeasuredIndex(values: (number | null)[]): number;
declare function formatValue(value: number, unit: string, fractionDigits: number): string;
export { TimeTick, Segment, parseUtc, niceScale, segments, linePath, areaPath, yOf, timeTicks, sampleTimeLabel, clockLabel, trailingGapStart, lastMeasuredIndex, formatValue };
