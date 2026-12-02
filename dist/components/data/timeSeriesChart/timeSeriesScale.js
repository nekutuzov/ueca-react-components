const HOUR_MS = 60 * 60 * 1e3;
const _zoneFormats = /* @__PURE__ */ new Map();
function _formats(timeZone) {
  const key = timeZone ?? "";
  let formats = _zoneFormats.get(key);
  if (!formats) {
    const zone = timeZone ? { timeZone } : {};
    formats = {
      clock: new Intl.DateTimeFormat(void 0, { hour: "2-digit", minute: "2-digit", ...zone }),
      day: new Intl.DateTimeFormat(void 0, { day: "numeric", month: "short", ...zone }),
      fields: new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hourCycle: "h23",
        ...zone
      })
    };
    _zoneFormats.set(key, formats);
  }
  return formats;
}
function _clock(timeMs, timeZone) {
  if (!timeZone) {
    const time = new Date(timeMs);
    return {
      year: time.getFullYear(),
      month: time.getMonth() + 1,
      day: time.getDate(),
      hours: time.getHours(),
      minutes: time.getMinutes(),
      seconds: time.getSeconds()
    };
  }
  const parts = _formats(timeZone).fields.formatToParts(timeMs);
  const field = (type) => Number(parts.find((part) => part.type === type)?.value);
  return {
    year: field("year"),
    month: field("month"),
    day: field("day"),
    hours: field("hour") % 24,
    minutes: field("minute"),
    seconds: field("second")
  };
}
function _daysBetween(from, to) {
  return Math.round((Date.UTC(to.year, to.month - 1, to.day) - Date.UTC(from.year, from.month - 1, from.day)) / 864e5);
}
const ZONELESS_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;
function parseUtc(value) {
  return Date.parse(ZONELESS_DATE_TIME.test(value ?? "") ? value + "Z" : value);
}
function niceScale(max, tickCount = 3) {
  if (!(max > 0)) {
    return { max: 1, ticks: [0, 1] };
  }
  const rough = max / tickCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 5, 10].map((factor) => factor * magnitude).find((candidate) => candidate >= rough);
  const top = Math.ceil(max / step) * step;
  const ticks = [];
  for (let tick = 0; tick <= top + step / 2; tick += step) {
    ticks.push(Math.round(tick * 1e6) / 1e6);
  }
  return { max: top, ticks };
}
function segments(values) {
  const result = [];
  let current = [];
  values.forEach((value, index) => {
    if (value === null || value === void 0 || Number.isNaN(value)) {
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
function linePath(segment, yMax) {
  if (segment.length === 1) {
    const [index, value] = segment[0];
    return `M${index - 0.5},${yOf(value, yMax)}L${index + 0.5},${yOf(value, yMax)}`;
  }
  return segment.map(([index, value], position) => `${position ? "L" : "M"}${index},${yOf(value, yMax)}`).join("");
}
function areaPath(segment, yMax) {
  const first = segment[0][0] - (segment.length === 1 ? 0.5 : 0);
  const last = segment[segment.length - 1][0] + (segment.length === 1 ? 0.5 : 0);
  return `${linePath(segment, yMax)}L${last},100L${first},100Z`;
}
function yOf(value, yMax) {
  const ratio = Math.min(Math.max(value / yMax, 0), 1);
  return Math.round((1 - ratio) * 1e4) / 100;
}
function timeTicks(startMs, intervalMs, count, timeZone) {
  const windowHours = count * intervalMs / HOUR_MS;
  const stepHours = windowHours <= 6 ? 1 : windowHours <= 48 ? 6 : 24;
  const formats = _formats(timeZone);
  const ticks = [];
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
function sampleTimeLabel(timeMs, nowMs, days = { today: "Today", yesterday: "Yesterday" }, timeZone) {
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
function clockLabel(timeMs, timeZone) {
  return _formats(timeZone).clock.format(timeMs);
}
function trailingGapStart(values) {
  let start = -1;
  for (let index = values.length - 1; index >= 0; index--) {
    if (values[index] !== null && values[index] !== void 0) {
      break;
    }
    start = index;
  }
  return start;
}
function lastMeasuredIndex(values) {
  for (let index = values.length - 1; index >= 0; index--) {
    if (values[index] !== null && values[index] !== void 0) {
      return index;
    }
  }
  return -1;
}
function formatValue(value, unit, fractionDigits) {
  const number = value.toLocaleString(void 0, { maximumFractionDigits: fractionDigits });
  if (!unit) {
    return number;
  }
  return unit === "%" ? `${number}%` : `${number} ${unit}`;
}
export {
  areaPath,
  clockLabel,
  formatValue,
  lastMeasuredIndex,
  linePath,
  niceScale,
  parseUtc,
  sampleTimeLabel,
  segments,
  timeTicks,
  trailingGapStart,
  yOf
};
//# sourceMappingURL=timeSeriesScale.js.map
