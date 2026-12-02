const PAGE_STEP = 10;
const TYPE_AHEAD_RESET_MS = 700;
function firstEnabledIndex(options) {
  return _scanFrom(options, 0, 1);
}
function lastEnabledIndex(options) {
  return _scanFrom(options, options.length - 1, -1);
}
function stepIndex(options, from, delta) {
  if (options.length === 0 || delta === 0) {
    return -1;
  }
  const direction = delta > 0 ? 1 : -1;
  if (from < 0 || from >= options.length) {
    return direction > 0 ? firstEnabledIndex(options) : lastEnabledIndex(options);
  }
  let index = from;
  for (let step = 0; step < Math.abs(delta); step++) {
    const next = _scanFrom(options, index + direction, direction);
    if (next < 0) {
      break;
    }
    index = next;
  }
  return options[index]?.disabled ? _scanFrom(options, index, direction) : index;
}
function typeAheadIndex(options, buffer, from) {
  if (!buffer || options.length === 0) {
    return -1;
  }
  const needle = buffer.toLowerCase();
  const isRepeat = needle.length > 1 && [...needle].every((c) => c === needle[0]);
  const probe = isRepeat ? needle[0] : needle;
  const start = isRepeat || needle.length === 1 ? from + 1 : from;
  for (let offset = 0; offset < options.length; offset++) {
    const index = _wrap(start + offset, options.length);
    const option = options[index];
    if (!option.disabled && option.label.toLowerCase().startsWith(probe)) {
      return index;
    }
  }
  return -1;
}
function nextTypeAheadBuffer(buffer, key, elapsedMs) {
  if (elapsedMs > TYPE_AHEAD_RESET_MS) {
    return key;
  }
  return buffer + key;
}
function isTypeAheadKey(key) {
  return key.length === 1 && key !== "	";
}
function _scanFrom(options, start, direction) {
  for (let i = start; i >= 0 && i < options.length; i += direction) {
    if (!options[i].disabled) {
      return i;
    }
  }
  return -1;
}
function _wrap(index, length) {
  return (index % length + length) % length;
}
export {
  PAGE_STEP,
  TYPE_AHEAD_RESET_MS,
  firstEnabledIndex,
  isTypeAheadKey,
  lastEnabledIndex,
  nextTypeAheadBuffer,
  stepIndex,
  typeAheadIndex
};
//# sourceMappingURL=selectNavigation.js.map
