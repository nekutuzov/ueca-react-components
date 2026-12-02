const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAY_INITIALS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const DAYS_IN_WEEK = 7;
const WEEKS_IN_GRID = 6;
const DATE_PATTERN = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/;
const TIME_PATTERN = /^(\d{1,2})(?:[:.](\d{1,2}))?(?:[:.](\d{1,2}))?\s*([ap]\.?m?\.?)?$/i;
function isValidDate(value) {
  return value instanceof Date && !Number.isNaN(value.getTime());
}
function startOfDay(value) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}
function startOfMonth(value) {
  return new Date(value.getFullYear(), value.getMonth(), 1);
}
function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}
function addDays(value, days) {
  const next = new Date(value.getTime());
  next.setDate(next.getDate() + days);
  return next;
}
function addMonths(value, months) {
  const next = new Date(value.getFullYear(), value.getMonth() + months, 1);
  next.setDate(Math.min(value.getDate(), daysInMonth(next.getFullYear(), next.getMonth())));
  next.setHours(value.getHours(), value.getMinutes(), value.getSeconds(), 0);
  return next;
}
function isSameDay(a, b) {
  if (!isValidDate(a) || !isValidDate(b)) {
    return false;
  }
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function isSameMonth(a, b) {
  if (!isValidDate(a) || !isValidDate(b)) {
    return false;
  }
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}
function withDatePart(time, day) {
  const base = isValidDate(time) ? time : startOfDay(day);
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    base.getHours(),
    base.getMinutes(),
    base.getSeconds(),
    0
  );
}
function withTimePart(day, hours, minutes, seconds) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes, seconds, 0);
}
function monthLabel(value) {
  return `${MONTH_NAMES[value.getMonth()]} ${value.getFullYear()}`;
}
function dayLabel(value) {
  return `${WEEKDAY_NAMES[value.getDay()]}, ${value.getDate()} ${MONTH_NAMES[value.getMonth()]} ${value.getFullYear()}`;
}
function weekdayInitials(firstDayOfWeek) {
  const start = _normalizeWeekStart(firstDayOfWeek);
  return Array.from({ length: DAYS_IN_WEEK }, (_, i) => WEEKDAY_INITIALS[(start + i) % DAYS_IN_WEEK]);
}
function monthGrid(viewMonth, firstDayOfWeek) {
  const origin = startOfWeek(startOfMonth(viewMonth), firstDayOfWeek);
  return Array.from({ length: WEEKS_IN_GRID * DAYS_IN_WEEK }, (_, i) => startOfDay(addDays(origin, i)));
}
function monthWeeks(viewMonth, firstDayOfWeek) {
  const days = monthGrid(viewMonth, firstDayOfWeek);
  return Array.from({ length: WEEKS_IN_GRID }, (_, week) => days.slice(week * DAYS_IN_WEEK, (week + 1) * DAYS_IN_WEEK));
}
function startOfWeek(value, firstDayOfWeek) {
  const start = _normalizeWeekStart(firstDayOfWeek);
  const lead = (value.getDay() - start + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  return startOfDay(addDays(value, -lead));
}
function isDayInRange(day, min, max) {
  if (isValidDate(min) && startOfDay(day) < startOfDay(min)) {
    return false;
  }
  if (isValidDate(max) && startOfDay(day) > startOfDay(max)) {
    return false;
  }
  return true;
}
function clampDateTime(value, min, max) {
  if (!isValidDate(value)) {
    return value;
  }
  if (isValidDate(min) && value < min) {
    return new Date(min.getTime());
  }
  if (isValidDate(max) && value > max) {
    return new Date(max.getTime());
  }
  return value;
}
function dateTimePattern(mode, secondsShown) {
  const time = secondsShown ? "HH:mm:ss" : "HH:mm";
  switch (mode) {
    case "date":
      return "YYYY-MM-DD";
    case "time":
      return time;
    default:
      return `YYYY-MM-DD ${time}`;
  }
}
function formatDateTime(value, mode, secondsShown) {
  return formatBy(value, dateTimePattern(mode, secondsShown));
}
function parseDateTime(text, mode, base) {
  const trimmed = text?.trim();
  if (!trimmed) {
    return void 0;
  }
  switch (mode) {
    case "date":
      return _parseDate(trimmed);
    case "time": {
      const time = _parseTime(trimmed);
      const day = isValidDate(base) ? base : /* @__PURE__ */ new Date();
      return time && withTimePart(day, time.hours, time.minutes, time.seconds);
    }
    default: {
      const parts = trimmed.split(/[\sT]+/);
      const day = _parseDate(parts[0]);
      if (!day) {
        return void 0;
      }
      if (parts.length === 1) {
        return isValidDate(base) ? withDatePart(base, day) : day;
      }
      const time = _parseTime(parts.slice(1).join(" "));
      return time && withTimePart(day, time.hours, time.minutes, time.seconds);
    }
  }
}
function parseAnyDateTime(text, base) {
  return parseDateTime(text, "datetime", base) ?? parseDateTime(text, "time", base);
}
const FORMAT_TOKENS = /\[([^\]]*)\]|YYYY|YY|MMMM|MMM|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|A|a/g;
const SHORT_YEAR_PIVOT = 69;
function parseFormat(pattern) {
  const parts = [];
  let at = 0;
  const tokens = new RegExp(FORMAT_TOKENS.source, "g");
  for (let match = tokens.exec(pattern ?? ""); match; match = tokens.exec(pattern)) {
    if (match.index > at) {
      parts.push({ kind: "literal", text: pattern.slice(at, match.index) });
    }
    parts.push(match[1] !== void 0 ? { kind: "literal", text: match[1] } : { kind: "token", token: match[0] });
    at = match.index + match[0].length;
  }
  if (at < (pattern?.length ?? 0)) {
    parts.push({ kind: "literal", text: pattern.slice(at) });
  }
  return parts;
}
function formatTokens(pattern) {
  return parseFormat(pattern).filter((p) => p.kind === "token").map((p) => p.token);
}
function formatHasSeconds(pattern) {
  return formatTokens(pattern).some((t) => t === "ss" || t === "s");
}
function formatIsTwelveHour(pattern) {
  return formatTokens(pattern).some((t) => t === "hh" || t === "h");
}
function formatBy(value, pattern) {
  if (!isValidDate(value)) {
    return "";
  }
  return parseFormat(pattern).map((part) => part.kind === "literal" ? part.text : _writeToken(value, part.token)).join("");
}
function parseBy(text, pattern, base) {
  const trimmed = text?.trim();
  if (!trimmed) {
    return void 0;
  }
  const parts = parseFormat(pattern);
  const tokens = parts.filter((p) => p.kind === "token").map((p) => p.token);
  if (!tokens.length) {
    return void 0;
  }
  const source = parts.map((part) => part.kind === "literal" ? _literalSource(part.text) : _tokenSource(part.token)).join("");
  const match = new RegExp(`^\\s*${source}\\s*$`, "i").exec(trimmed);
  if (!match) {
    return void 0;
  }
  const read = {};
  if (!tokens.every((token, index) => _readToken(read, token, match[index + 1]))) {
    return void 0;
  }
  return _buildDate(read, base);
}
function _normalizeWeekStart(firstDayOfWeek) {
  const start = Math.trunc(firstDayOfWeek ?? 1);
  return (start % DAYS_IN_WEEK + DAYS_IN_WEEK) % DAYS_IN_WEEK;
}
function _pad(value, width = 2) {
  return String(value).padStart(width, "0");
}
function _twelveHour(hours) {
  return hours % 12 || 12;
}
function _writeToken(value, token) {
  switch (token) {
    case "YYYY":
      return _pad(value.getFullYear(), 4);
    case "YY":
      return _pad(value.getFullYear() % 100);
    case "MMMM":
      return MONTH_NAMES[value.getMonth()];
    case "MMM":
      return MONTH_NAMES[value.getMonth()].slice(0, 3);
    case "MM":
      return _pad(value.getMonth() + 1);
    case "M":
      return String(value.getMonth() + 1);
    case "DD":
      return _pad(value.getDate());
    case "D":
      return String(value.getDate());
    case "HH":
      return _pad(value.getHours());
    case "H":
      return String(value.getHours());
    case "hh":
      return _pad(_twelveHour(value.getHours()));
    case "h":
      return String(_twelveHour(value.getHours()));
    case "mm":
      return _pad(value.getMinutes());
    case "m":
      return String(value.getMinutes());
    case "ss":
      return _pad(value.getSeconds());
    case "s":
      return String(value.getSeconds());
    case "A":
      return value.getHours() < 12 ? "AM" : "PM";
    default:
      return value.getHours() < 12 ? "am" : "pm";
  }
}
function _tokenSource(token) {
  switch (token) {
    case "YYYY":
      return "(\\d{4})";
    case "YY":
      return "(\\d{2})";
    case "MMMM":
    case "MMM":
      return "([A-Za-z]+)";
    case "A":
    case "a":
      return "([AaPp])\\.?[Mm]?\\.?";
    default:
      return "(\\d{1,2})";
  }
}
function _literalSource(text) {
  return text.split("").map((ch) => {
    if (/\s/.test(ch)) {
      return "\\s*";
    }
    if (/[-/.]/.test(ch)) {
      return "[-/.]";
    }
    return ch.replace(/[\\^$*+?.()|[\]{}]/, "\\$&");
  }).join("");
}
function _readToken(read, token, text) {
  switch (token) {
    case "YYYY":
      read.year = Number(text);
      break;
    case "YY": {
      const short = Number(text);
      read.year = short < SHORT_YEAR_PIVOT ? 2e3 + short : 1900 + short;
      break;
    }
    case "MMMM":
    case "MMM":
      read.month = _readMonthName(text);
      if (read.month == null) {
        return false;
      }
      break;
    case "MM":
    case "M":
      read.month = Number(text);
      break;
    case "DD":
    case "D":
      read.day = Number(text);
      break;
    case "hh":
    case "h":
      read.twelveHour = true;
      read.hours = Number(text);
      break;
    case "HH":
    case "H":
      read.hours = Number(text);
      break;
    case "mm":
    case "m":
      read.minutes = Number(text);
      break;
    case "ss":
    case "s":
      read.seconds = Number(text);
      break;
    default:
      read.meridiem = text.toLowerCase();
      break;
  }
  return true;
}
function _readMonthName(text) {
  const wanted = text.toLowerCase();
  const index = MONTH_NAMES.findIndex((name) => name.toLowerCase().startsWith(wanted));
  return index < 0 ? void 0 : index + 1;
}
function _buildDate(read, base) {
  const fallback = isValidDate(base) ? base : void 0;
  const year = read.year ?? fallback?.getFullYear() ?? (/* @__PURE__ */ new Date()).getFullYear();
  const month = read.month ?? (fallback ? fallback.getMonth() + 1 : (/* @__PURE__ */ new Date()).getMonth() + 1);
  const day = read.day ?? fallback?.getDate() ?? (/* @__PURE__ */ new Date()).getDate();
  if (month == null || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month - 1)) {
    return void 0;
  }
  let hours = read.hours ?? fallback?.getHours() ?? 0;
  const minutes = read.minutes ?? (read.hours != null ? 0 : fallback?.getMinutes() ?? 0);
  const seconds = read.seconds ?? (read.hours != null ? 0 : fallback?.getSeconds() ?? 0);
  if (minutes > 59 || seconds > 59) {
    return void 0;
  }
  if (read.meridiem) {
    if (hours < 1 || hours > 12) {
      return void 0;
    }
    hours = hours % 12 + (read.meridiem === "p" ? 12 : 0);
  } else if (hours > 23 || read.twelveHour && hours > 12) {
    return void 0;
  }
  return new Date(year, month - 1, day, hours, minutes, seconds, 0);
}
function _parseDate(text) {
  const match = DATE_PATTERN.exec(text);
  if (!match) {
    return void 0;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month - 1)) {
    return void 0;
  }
  return new Date(year, month - 1, day);
}
function _parseTime(text) {
  const match = TIME_PATTERN.exec(text);
  if (!match) {
    return void 0;
  }
  let hours = Number(match[1]);
  const minutes = match[2] ? Number(match[2]) : 0;
  const seconds = match[3] ? Number(match[3]) : 0;
  const meridiem = match[4]?.[0].toLowerCase();
  if (minutes > 59 || seconds > 59) {
    return void 0;
  }
  if (meridiem) {
    if (hours < 1 || hours > 12) {
      return void 0;
    }
    hours = hours % 12 + (meridiem === "p" ? 12 : 0);
  } else if (hours > 23) {
    return void 0;
  }
  return { hours, minutes, seconds };
}
export {
  DAYS_IN_WEEK,
  MONTH_NAMES,
  WEEKDAY_INITIALS,
  WEEKDAY_NAMES,
  WEEKS_IN_GRID,
  addDays,
  addMonths,
  clampDateTime,
  dateTimePattern,
  dayLabel,
  daysInMonth,
  formatBy,
  formatDateTime,
  formatHasSeconds,
  formatIsTwelveHour,
  formatTokens,
  isDayInRange,
  isSameDay,
  isSameMonth,
  isValidDate,
  monthGrid,
  monthLabel,
  monthWeeks,
  parseAnyDateTime,
  parseBy,
  parseDateTime,
  parseFormat,
  startOfDay,
  startOfMonth,
  startOfWeek,
  weekdayInitials,
  withDatePart,
  withTimePart
};
//# sourceMappingURL=dateTimeFormat.js.map
