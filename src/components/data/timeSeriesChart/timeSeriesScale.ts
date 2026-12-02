// The pure half of TimeSeriesChart — axis fitting, path geometry, time ticks and labels — kept apart
// so it can be tested without a DOM.

type TimeTick = {
    index: number;
    label: string;
};

type Segment = [index: number, value: number][];

const HOUR_MS = 60 * 60 * 1000;

// Built once per time zone: toLocaleString(undefined, options) constructs a formatter on every call.
// No zone is the browser's own. `fields` reads a moment's clock in the zone, as getHours() does in the
// browser's.
type ZoneFormats = { clock: Intl.DateTimeFormat; day: Intl.DateTimeFormat; fields: Intl.DateTimeFormat };

const _zoneFormats = new Map<string, ZoneFormats>();

function _formats(timeZone?: string): ZoneFormats {
    const key = timeZone ?? "";
    let formats = _zoneFormats.get(key);
    if (!formats) {
        const zone = timeZone ? { timeZone } : {};
        formats = {
            clock: new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", ...zone }),
            day: new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", ...zone }),
            fields: new Intl.DateTimeFormat("en-US", {
                year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
                hourCycle: "h23", ...zone
            })
        };
        _zoneFormats.set(key, formats);
    }
    return formats;
}

type Clock = { year: number; month: number; day: number; hours: number; minutes: number; seconds: number };

// A moment's calendar and clock in the zone; the browser's own without one.
function _clock(timeMs: number, timeZone?: string): Clock {
    if (!timeZone) {
        const time = new Date(timeMs);
        return {
            year: time.getFullYear(), month: time.getMonth() + 1, day: time.getDate(),
            hours: time.getHours(), minutes: time.getMinutes(), seconds: time.getSeconds()
        };
    }
    const parts = _formats(timeZone).fields.formatToParts(timeMs);
    const field = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
    return {
        year: field("year"), month: field("month"), day: field("day"),
        hours: field("hour") % 24, minutes: field("minute"), seconds: field("second")
    };
}

// Whole days from one calendar day to another (-1 is the day before).
function _daysBetween(from: Clock, to: Clock): number {
    return Math.round((Date.UTC(to.year, to.month - 1, to.day) - Date.UTC(from.year, from.month - 1, from.day)) / 86400000);
}

// A round axis top at or above `max`, with evenly spaced gridlines under it. The step is 1, 2 or 5
// times a power of ten, so the labels read as round numbers.
// An ISO date-time with no zone designator, which Date.parse reads as LOCAL time.
const ZONELESS_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

// The moment a UTC time names, in epoch ms (NaN when there is none, as Date.parse). A server that
// writes its times without a zone ("2026-11-04T20:47:12") still means UTC by `startUtc`; read as
// local, the axis moved by the browser's offset from UTC. A time with a zone keeps it.
function parseUtc(value: string): number {
    return Date.parse(ZONELESS_DATE_TIME.test(value ?? "") ? value + "Z" : value);
}

function niceScale(max: number, tickCount = 3): { max: number; ticks: number[] } {
    if (!(max > 0)) {
        return { max: 1, ticks: [0, 1] };
    }
    const rough = max / tickCount;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
    const step = [1, 2, 5, 10].map(factor => factor * magnitude).find(candidate => candidate >= rough);
    const top = Math.ceil(max / step) * step;
    const ticks: number[] = [];
    for (let tick = 0; tick <= top + step / 2; tick += step) {
        ticks.push(Math.round(tick * 1e6) / 1e6);
    }
    return { max: top, ticks };
}

// Contiguous runs of measured samples. A null breaks the line instead of dropping it to zero: "not
// measured" and "measured nothing" are different facts.
function segments(values: (number | null)[]): Segment[] {
    const result: Segment[] = [];
    let current: Segment = [];
    values.forEach((value, index) => {
        if (value === null || value === undefined || Number.isNaN(value)) {
            if (current.length) {
                result.push(current);
            }
            current = [];
            return;
        }
        current.push([index, value]);
    });
    if (current.length) {
        result.push(current);
    }
    return result;
}

// Path data in the plot's own coordinates: x is the sample index, y runs 0 (top of the axis) to 100
// (the baseline). A lone sample becomes a short flat stub, so it still shows.
function linePath(segment: Segment, yMax: number): string {
    if (segment.length === 1) {
        const [index, value] = segment[0];
        return `M${index - 0.5},${yOf(value, yMax)}L${index + 0.5},${yOf(value, yMax)}`;
    }
    return segment.map(([index, value], position) => `${position ? "L" : "M"}${index},${yOf(value, yMax)}`).join("");
}

function areaPath(segment: Segment, yMax: number): string {
    const first = segment[0][0] - (segment.length === 1 ? 0.5 : 0);
    const last = segment[segment.length - 1][0] + (segment.length === 1 ? 0.5 : 0);
    return `${linePath(segment, yMax)}L${last},100L${first},100Z`;
}

// Clamped, so a spike above a fixed axis top runs along the top edge rather than out of the plot.
function yOf(value: number, yMax: number): number {
    const ratio = Math.min(Math.max(value / yMax, 0), 1);
    return Math.round((1 - ratio) * 10000) / 100;
}

// Ticks on whole hours of the zone's clock (the browser's without one), spaced for the window: hourly
// up to 6 hours, every 6 hours up to two days, then daily at midnight.
function timeTicks(startMs: number, intervalMs: number, count: number, timeZone?: string): TimeTick[] {
    const windowHours = count * intervalMs / HOUR_MS;
    const stepHours = windowHours <= 6 ? 1 : windowHours <= 48 ? 6 : 24;
    const formats = _formats(timeZone);
    const ticks: TimeTick[] = [];
    for (let index = 0; index < count; index++) {
        const timeMs = startMs + index * intervalMs;
        const clock = _clock(timeMs, timeZone);
        if (clock.minutes !== 0 || clock.seconds !== 0 || clock.hours % stepHours !== 0) {
            continue;
        }
        ticks.push({ index, label: (stepHours === 24 ? formats.day : formats.clock).format(timeMs) });
    }
    return ticks;
}

// "Today 09:25", "Yesterday 18:40", otherwise the date as well, on the zone's calendar. `days` words
// the first two.
function sampleTimeLabel(timeMs: number, nowMs: number, days = { today: "Today", yesterday: "Yesterday" }, timeZone?: string): string {
    const formats = _formats(timeZone);
    const clock = formats.clock.format(timeMs);
    const daysAgo = -_daysBetween(_clock(nowMs, timeZone), _clock(timeMs, timeZone));
    if (daysAgo === 0) {
        return `${days.today} ${clock}`;
    }
    if (daysAgo === 1) {
        return `${days.yesterday} ${clock}`;
    }
    return `${formats.day.format(timeMs)} ${clock}`;
}

function clockLabel(timeMs: number, timeZone?: string): string {
    return _formats(timeZone).clock.format(timeMs);
}

// Where a run of nulls reaching the newest sample begins — a feed that stopped, as opposed to a
// sample missed in passing — or -1 when the newest sample was measured.
function trailingGapStart(values: (number | null)[]): number {
    let start = -1;
    for (let index = values.length - 1; index >= 0; index--) {
        if (values[index] !== null && values[index] !== undefined) {
            break;
        }
        start = index;
    }
    return start;
}

function lastMeasuredIndex(values: (number | null)[]): number {
    for (let index = values.length - 1; index >= 0; index--) {
        if (values[index] !== null && values[index] !== undefined) {
            return index;
        }
    }
    return -1;
}

// A percent sits against its number; any other unit takes a space.
function formatValue(value: number, unit: string, fractionDigits: number): string {
    const number = value.toLocaleString(undefined, { maximumFractionDigits: fractionDigits });
    if (!unit) {
        return number;
    }
    return unit === "%" ? `${number}%` : `${number} ${unit}`;
}

export {
    TimeTick, Segment, parseUtc, niceScale, segments, linePath, areaPath, yOf, timeTicks, sampleTimeLabel, clockLabel,
    trailingGapStart, lastMeasuredIndex, formatValue
};
