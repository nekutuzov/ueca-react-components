import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { isValidDate, addDays, startOfWeek, DAYS_IN_WEEK, parseAnyDateTime, parseBy, parseDateTime, dateTimePattern, formatBy, formatHasSeconds, formatIsTwelveHour, monthLabel, weekdayInitials, monthWeeks, isDayInRange, isSameDay, dayLabel, MONTH_NAMES, startOfDay, withTimePart, clampDateTime, withDatePart, isSameMonth, addMonths, formatDateTime, startOfMonth, daysInMonth } from "./dateTimeFormat.js";
/* empty css                   */
import { usePopover } from "../../popups/popover/popover.js";
import { useTextField } from "../textField/textField.js";
import { useEditBase } from "../../base/editBase.js";
import { fieldLabelText } from "../../misc/fieldLabel/fieldLabel.js";
import { Icon } from "../../misc/icon/icon.js";
import { asyncSafe } from "../../../foundation/utils.js";
const YEARS_IN_DECADE = 10;
const YEARS_IN_PAGE = YEARS_IN_DECADE + 2;
const MONTH_COLUMNS = 3;
const YEAR_COLUMNS = 4;
const REPEAT_DELAY_MS = 400;
const REPEAT_INTERVAL_MS = 80;
const DAY_STEPS = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7
};
const UNIT_RANGE = {
  hour: 24,
  minute: 60,
  second: 60
};
const SEGMENT_STEPS = {
  ArrowUp: 1,
  ArrowDown: -1,
  PageUp: 10,
  PageDown: -10
};
const MONTHS_IN_YEAR = 12;
const CALENDAR_PANEL_WIDTH = 256;
const MIN_TIME_PANEL_WIDTH = 176;
const SEGMENT_WIDTH = 40;
const SEPARATOR_WIDTH = 9;
const MERIDIEM_WIDTH = 33;
const ROW_GAP = 4;
const PANEL_PADDING = 16;
const PANEL_SLACK = 8;
function useDateTimePicker(params) {
  const struct = {
    props: {
      id: useDateTimePicker.name,
      value: void 0,
      mode: "date",
      format: void 0,
      labelView: void 0,
      ariaLabel: void 0,
      placeholder: void 0,
      disabled: false,
      readOnly: false,
      required: false,
      error: false,
      helperTextView: void 0,
      fullWidth: true,
      min: void 0,
      max: void 0,
      secondsShown: false,
      firstDayOfWeek: 1,
      clearable: true,
      _text: "",
      _viewMonthAt: void 0,
      _focusedDayAt: void 0,
      _level: "days",
      __rootRef: { current: null },
      __toggleRef: { current: null },
      __repeat: {}
    },
    children: {
      input: useTextField({
        // Two-way, and the setter does more than store: typing is what makes a reported
        // error stale, so it is cleared here rather than on a commit the user has not
        // reached yet.
        value: UECA.bind(() => model._text, (text) => {
          model._text = text;
          model.resetValidationErrors();
        }),
        labelView: () => model.labelView,
        ariaLabel: () => model.ariaLabel,
        placeholder: () => model.placeholder ?? _format(),
        disabled: () => model.disabled,
        readOnly: () => model.readOnly,
        required: () => model.required,
        fullWidth: () => model.fullWidth,
        extent: () => model.extent,
        error: () => model.error || !model.isValid(),
        helperTextView: () => model.isValid() ? model.helperTextView : model.getValidationError(),
        endView: () => _ToggleView(),
        onBlur: () => _commit(),
        // With the panel open Enter belongs to the focused day, and the root's key handler
        // has it — committing here as well would apply the typed text underneath.
        onEnter: () => {
          if (!model.popover.open) {
            _commit();
          }
        }
      }),
      popover: usePopover({
        placement: "bottom",
        className: "ueca-datetimepicker-popover",
        // A mousedown on the toggle is not an outside click: without this the panel would
        // close before the toggle's own click ran, and the button could never shut it.
        onGetTrigger: () => model.__toggleRef.current,
        onClose: () => _stopRepeat(),
        contentView: () => /* @__PURE__ */ jsx(model._PanelView, {})
      })
    },
    methods: {
      open: () => {
        _open();
      },
      close: () => {
        model.popover.close();
      },
      valueAsDate: () => _valueDate(),
      setValueAsDate: (value) => {
        _applyDate(value);
      },
      _PanelView: () => /* @__PURE__ */ jsxs(
        "div",
        {
          className: "ueca-dtp-panel",
          style: { width: _panelWidth() },
          role: "group",
          "aria-label": _panelLabel(),
          children: [
            _showsCalendar() && /* @__PURE__ */ jsx(model._CalendarView, {}),
            _showsTime() && /* @__PURE__ */ jsx(model._TimeView, {}),
            /* @__PURE__ */ jsxs("div", { className: "ueca-dtp-footer", children: [
              model.clearable && /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  className: "ueca-dtp-action",
                  disabled: !model.value,
                  onMouseDown: _keepFocus,
                  onClick: () => _clear(),
                  children: "Clear"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  className: "ueca-dtp-action ueca-dtp-action-accent",
                  onMouseDown: _keepFocus,
                  onClick: () => _setToNow(),
                  children: _nowLabel()
                }
              )
            ] })
          ]
        }
      ),
      // Three levels over one view month: days, the months of its year, and a page of
      // years. The heading is the way up — stepping a year at a time through ‹ › is no way
      // to reach a birth date — and picking at any level drops back to the one below it.
      _CalendarView: () => /* @__PURE__ */ jsxs("div", { className: "ueca-dtp-calendar", children: [
        /* @__PURE__ */ jsxs("div", { className: "ueca-dtp-month", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              tabIndex: -1,
              className: "ueca-dtp-month-step",
              "aria-label": `Previous ${_levelUnit()}`,
              onMouseDown: (e) => _startRepeat(e, () => _stepLevel(-1)),
              onMouseUp: _stopRepeat,
              onMouseLeave: _stopRepeat,
              children: /* @__PURE__ */ jsx(Icon, { name: "chevronLeft", size: "sm" })
            }
          ),
          model._level === "years" ? /* @__PURE__ */ jsx("span", { className: "ueca-dtp-month-label", "aria-live": "polite", children: _levelLabel() }) : /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              tabIndex: -1,
              className: "ueca-dtp-month-label ueca-dtp-month-label-action",
              "aria-label": `${_levelLabel()}, choose ${model._level === "days" ? "a month" : "a year"}`,
              onMouseDown: _keepFocus,
              onClick: () => _drillUp(),
              children: _levelLabel()
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              tabIndex: -1,
              className: "ueca-dtp-month-step",
              "aria-label": `Next ${_levelUnit()}`,
              onMouseDown: (e) => _startRepeat(e, () => _stepLevel(1)),
              onMouseUp: _stopRepeat,
              onMouseLeave: _stopRepeat,
              children: /* @__PURE__ */ jsx(Icon, { name: "chevronRight", size: "sm" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "ueca-dtp-levels", children: [
          model._level === "days" && _DayGridView(),
          model._level === "months" && _ChoiceGridView("months"),
          model._level === "years" && _ChoiceGridView("years")
        ] })
      ] }),
      // The panel counts the way the FORMAT counts: a 12-hour field gets 1–12 and the AM/PM
      // control that makes those hours mean anything, and the seconds column appears only
      // where seconds are part of the value.
      _TimeView: () => /* @__PURE__ */ jsxs("div", { className: "ueca-dtp-time", role: "group", "aria-label": "Time", children: [
        _SegmentView("hour"),
        /* @__PURE__ */ jsx("span", { className: "ueca-dtp-time-separator", "aria-hidden": "true", children: ":" }),
        _SegmentView("minute"),
        _hasSeconds() && /* @__PURE__ */ jsx("span", { className: "ueca-dtp-time-separator", "aria-hidden": "true", children: ":" }),
        _hasSeconds() && _SegmentView("second"),
        _isTwelveHour() && _MeridiemView()
      ] })
    },
    events: {
      onInternalValidate: async () => {
        const fieldName = fieldLabelText(model.labelView) || model.placeholder || "This field";
        const text = model._text?.trim() ?? "";
        if (!text) {
          return model.required ? `${fieldName} cannot be empty` : void 0;
        }
        const parsed = _read(text);
        if (!parsed) {
          return `${fieldName} must look like ${_format()}`;
        }
        if (isValidDate(_minDate()) && parsed < _minDate()) {
          return `${fieldName} cannot be earlier than ${_displayed(_minDate())}`;
        }
        if (isValidDate(_maxDate()) && parsed > _maxDate()) {
          return `${fieldName} cannot be later than ${_displayed(_maxDate())}`;
        }
      },
      // The owner setting the value from outside is what this is for: the box follows it.
      onChangeValue: () => {
        _showValue();
        model.resetValidationErrors();
      },
      // A field that changes what it EDITS re-reads what it is holding, and drops whatever
      // the new mode cannot say — a datetime that becomes a date loses its clock.
      onChangeMode: () => {
        _recanonicalizeValue();
      },
      onChangeSecondsShown: () => {
        _recanonicalizeValue();
      },
      // A field that changes how it PRESENTS restyles the box and leaves the value alone —
      // except that a format naming seconds is itself a request for them, which the value
      // has to answer.
      onChangeFormat: () => {
        _recanonicalizeValue();
      }
    },
    init: () => {
      _recanonicalizeValue();
    },
    unmount: () => {
      _stopRepeat();
    },
    // Reads NOTHING that changes while the panel is open — see the note in select.tsx: a main
    // View that re-renders would re-create <model.popover.View />, and React would unmount and
    // remount the panel, replaying its fade-in on every arrow key.
    View: () => /* @__PURE__ */ jsxs(
      "div",
      {
        id: model.htmlId(),
        ref: model.__rootRef,
        className: "ueca-datetimepicker" + (model.fullWidth ? " ueca-datetimepicker-fullwidth" : ""),
        style: { width: model.fullWidth ? "100%" : model.extent?.width },
        onKeyDown: _handleKeyDown,
        onBlur: _handleBlur,
        children: [
          /* @__PURE__ */ jsx(model.input.View, {}),
          /* @__PURE__ */ jsx(model.popover.View, {})
        ]
      }
    )
  };
  const model = useEditBase(struct, params);
  return model;
  function _dayId(day) {
    return `${model.htmlId()}-day-${formatDateTime(day, "date", false)}`;
  }
  function _showsCalendar() {
    return model.mode !== "time";
  }
  function _showsTime() {
    return model.mode !== "date";
  }
  function _isEditable() {
    return !model.disabled && !model.readOnly;
  }
  function _format() {
    return model.format || dateTimePattern(model.mode, model.secondsShown);
  }
  function _hasSeconds() {
    return model.secondsShown || formatHasSeconds(_format());
  }
  function _isTwelveHour() {
    return formatIsTwelveHour(_format());
  }
  function _canonical(value) {
    return formatDateTime(value, model.mode, _hasSeconds());
  }
  function _displayed(value) {
    return formatBy(value, _format());
  }
  function _valueDate() {
    return parseDateTime(model.value, model.mode);
  }
  function _read(text) {
    return parseBy(text, _format(), _valueDate()) ?? parseDateTime(text, model.mode, _valueDate());
  }
  function _showValue() {
    const value = _valueDate();
    model._text = isValidDate(value) ? _displayed(value) : model.value ?? "";
  }
  function _recanonicalizeValue() {
    const parsed = parseAnyDateTime(model.value);
    const canonical = isValidDate(parsed) ? _canonical(parsed) || void 0 : void 0;
    if (canonical !== void 0 && canonical !== model.value) {
      model.value = canonical;
    }
    _showValue();
  }
  function _minDate() {
    return parseAnyDateTime(model.min);
  }
  function _maxDate() {
    return parseAnyDateTime(model.max);
  }
  function _panelWidth() {
    if (_showsCalendar()) {
      return CALENDAR_PANEL_WIDTH;
    }
    const segments = _hasSeconds() ? 3 : 2;
    const meridiem = _isTwelveHour() ? 1 : 0;
    const children = segments + (segments - 1) + meridiem;
    const row = segments * SEGMENT_WIDTH + (segments - 1) * SEPARATOR_WIDTH + meridiem * MERIDIEM_WIDTH + (children - 1) * ROW_GAP;
    return Math.max(MIN_TIME_PANEL_WIDTH, PANEL_PADDING + row + PANEL_SLACK);
  }
  function _panelLabel() {
    return model.mode === "time" ? "Choose a time" : "Choose a date";
  }
  function _nowLabel() {
    return model.mode === "date" ? "Today" : "Now";
  }
  function _baseDate() {
    const value = _valueDate();
    if (isValidDate(value)) {
      return value;
    }
    return clampDateTime(startOfDay(/* @__PURE__ */ new Date()), _minDate(), _maxDate());
  }
  function _viewMonth() {
    return model._viewMonthAt != null ? new Date(model._viewMonthAt) : startOfMonth(_baseDate());
  }
  function _setViewMonth(month) {
    model._viewMonthAt = startOfMonth(month).getTime();
  }
  function _focusedDay() {
    return model._focusedDayAt != null ? new Date(model._focusedDayAt) : startOfDay(_baseDate());
  }
  function _setFocusedDay(day) {
    model._focusedDayAt = startOfDay(day).getTime();
  }
  function _dayClass(day) {
    return "ueca-dtp-day" + (isSameMonth(day, _viewMonth()) ? "" : " ueca-outside") + (isSameDay(day, /* @__PURE__ */ new Date()) ? " ueca-today" : "") + (isSameDay(day, _valueDate()) ? " ueca-selected" : "") + (isSameDay(day, _focusedDay()) ? " ueca-focused" : "");
  }
  function _keepFocus(e) {
    e.preventDefault();
  }
  function _ToggleView() {
    const label = _toggleLabel();
    return /* @__PURE__ */ jsx(
      "button",
      {
        ref: model.__toggleRef,
        type: "button",
        className: "ueca-dtp-toggle",
        ...model.tooltipProps(label),
        "aria-label": label,
        "aria-haspopup": "dialog",
        "aria-expanded": model.popover.open,
        disabled: !_isEditable(),
        onClick: () => _toggle(),
        children: /* @__PURE__ */ jsx(Icon, { name: model.mode === "time" ? "clock" : "calendar", size: "md" })
      }
    );
  }
  function _toggleLabel() {
    if (model.popover.open) {
      return model.mode === "time" ? "Hide the clock" : "Hide the calendar";
    }
    return model.mode === "time" ? "Choose a time" : "Choose a date";
  }
  function _SegmentView(unit) {
    return /* @__PURE__ */ jsxs("span", { className: "ueca-dtp-segment", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          tabIndex: -1,
          className: "ueca-dtp-segment-step",
          "aria-label": `Increment ${unit}`,
          disabled: !_isEditable(),
          onMouseDown: (e) => _startRepeat(e, () => _stepTime(unit, 1)),
          onMouseUp: _stopRepeat,
          onMouseLeave: _stopRepeat,
          children: /* @__PURE__ */ jsx(Icon, { name: "chevronUp", size: "xs" })
        }
      ),
      /* @__PURE__ */ jsx(
        "span",
        {
          className: "ueca-dtp-segment-value",
          role: "spinbutton",
          tabIndex: _isEditable() ? 0 : -1,
          "aria-label": _segmentLabel(unit),
          "aria-valuenow": _segmentValue(unit),
          "aria-valuemin": _segmentMin(unit),
          "aria-valuemax": _segmentMax(unit),
          "aria-valuetext": _segmentText(unit),
          onKeyDown: (e) => _handleSegmentKeyDown(unit, e),
          children: _segmentText(unit)
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          tabIndex: -1,
          className: "ueca-dtp-segment-step",
          "aria-label": `Decrement ${unit}`,
          disabled: !_isEditable(),
          onMouseDown: (e) => _startRepeat(e, () => _stepTime(unit, -1)),
          onMouseUp: _stopRepeat,
          onMouseLeave: _stopRepeat,
          children: /* @__PURE__ */ jsx(Icon, { name: "chevronDown", size: "xs" })
        }
      )
    ] }, unit);
  }
  function _MeridiemView() {
    const meridiem = formatBy(_baseDate(), "A");
    return /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: "ueca-dtp-meridiem",
        "aria-label": meridiem === "AM" ? "Morning, switch to afternoon" : "Afternoon, switch to morning",
        disabled: !_isEditable(),
        onMouseDown: _keepFocus,
        onClick: () => _toggleMeridiem(),
        children: meridiem
      }
    );
  }
  function _segmentLabel(unit) {
    return unit.charAt(0).toUpperCase() + unit.slice(1);
  }
  function _segmentText(unit) {
    return formatBy(_baseDate(), _segmentToken(unit, true));
  }
  function _segmentValue(unit) {
    return Number(formatBy(_baseDate(), _segmentToken(unit, false)));
  }
  function _segmentToken(unit, padded) {
    switch (unit) {
      case "hour":
        return _isTwelveHour() ? padded ? "hh" : "h" : padded ? "HH" : "H";
      case "minute":
        return padded ? "mm" : "m";
      default:
        return padded ? "ss" : "s";
    }
  }
  function _segmentMin(unit) {
    return unit === "hour" && _isTwelveHour() ? 1 : 0;
  }
  function _segmentMax(unit) {
    return unit === "hour" && _isTwelveHour() ? 12 : UNIT_RANGE[unit] - 1;
  }
  function _open() {
    if (!_isEditable() || model.popover.open) {
      return;
    }
    const root = model.__rootRef.current;
    const toggle = model.__toggleRef.current;
    if (root && toggle) {
      const field = root.getBoundingClientRect();
      const trigger = toggle.getBoundingClientRect();
      model.popover.anchor = {
        top: trigger.top,
        left: field.left,
        width: _panelWidth(),
        height: trigger.height
      };
    }
    const base = _baseDate();
    _setViewMonth(base);
    _setFocusedDay(base);
    model._level = "days";
    model.popover.open = true;
  }
  function _toggle() {
    if (model.popover.open) {
      model.popover.close();
      return;
    }
    _open();
  }
  function _levelUnit() {
    switch (model._level) {
      case "days":
        return "month";
      case "months":
        return "year";
      default:
        return "years";
    }
  }
  function _levelLabel() {
    switch (model._level) {
      case "days":
        return monthLabel(_viewMonth());
      case "months":
        return String(_viewMonth().getFullYear());
      default: {
        const decade = _decadeStart();
        return `${decade} – ${decade + YEARS_IN_DECADE - 1}`;
      }
    }
  }
  function _stepLevel(delta) {
    switch (model._level) {
      case "days":
        _shiftMonth(delta);
        break;
      case "months":
        _shiftMonth(delta * MONTHS_IN_YEAR);
        break;
      default:
        _shiftMonth(delta * MONTHS_IN_YEAR * YEARS_IN_DECADE);
        break;
    }
  }
  function _drillUp() {
    model._level = model._level === "days" ? "months" : "years";
  }
  function _decadeStart() {
    return Math.floor(_viewMonth().getFullYear() / YEARS_IN_DECADE) * YEARS_IN_DECADE;
  }
  function _yearPageStart() {
    return _decadeStart() - 1;
  }
  function _isOutsideDecade(year) {
    return year < _decadeStart() || year >= _decadeStart() + YEARS_IN_DECADE;
  }
  function _ChoiceGridView(level) {
    const months = level === "months";
    const cells = months ? MONTH_NAMES.map((name, index) => ({ key: index, label: name.slice(0, 3), month: index, year: _viewMonth().getFullYear() })) : Array.from({ length: YEARS_IN_PAGE }, (_, i) => {
      const year = _yearPageStart() + i;
      return { key: year, label: String(year), month: _viewMonth().getMonth(), year };
    });
    return /* @__PURE__ */ jsx(
      "div",
      {
        className: `ueca-dtp-choice-grid ueca-dtp-choice-grid-${level}`,
        style: { gridTemplateColumns: `repeat(${months ? MONTH_COLUMNS : YEAR_COLUMNS}, 1fr)` },
        role: "grid",
        "aria-label": months ? "Choose a month" : "Choose a year",
        children: cells.map((cell) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            role: "gridcell",
            tabIndex: -1,
            className: _choiceClass(level, cell.year, cell.month),
            "aria-label": months ? `${MONTH_NAMES[cell.month]} ${cell.year}` : cell.label,
            "aria-selected": _marksValue(level, cell.year, cell.month),
            onMouseDown: _keepFocus,
            onClick: () => _pickChoice(level, cell.year, cell.month),
            children: cell.label
          },
          cell.key
        ))
      }
    );
  }
  function _marksValue(level, year, month) {
    const value = _valueDate();
    if (!isValidDate(value)) {
      return false;
    }
    return value.getFullYear() === year && (level === "years" || value.getMonth() === month);
  }
  function _marksToday(level, year, month) {
    const today = /* @__PURE__ */ new Date();
    return today.getFullYear() === year && (level === "years" || today.getMonth() === month);
  }
  function _choiceClass(level, year, month) {
    return "ueca-dtp-choice" + (level === "years" && _isOutsideDecade(year) ? " ueca-outside" : "") + (_marksToday(level, year, month) ? " ueca-today" : "") + (_marksValue(level, year, month) ? " ueca-selected" : "");
  }
  function _pickChoice(level, year, month) {
    const target = new Date(year, month, 1);
    _setViewMonth(target);
    _setFocusedDay(new Date(year, month, Math.min(_focusedDay().getDate(), daysInMonth(year, month))));
    model._level = level === "months" ? "days" : "months";
  }
  function _startRepeat(e, step) {
    e.preventDefault();
    if (e.button !== 0) {
      return;
    }
    _stopRepeat();
    step();
    model.__repeat.delay = setTimeout(() => {
      model.__repeat.tick = setInterval(step, REPEAT_INTERVAL_MS);
    }, REPEAT_DELAY_MS);
  }
  function _stopRepeat() {
    clearTimeout(model.__repeat.delay);
    clearInterval(model.__repeat.tick);
    model.__repeat.delay = void 0;
    model.__repeat.tick = void 0;
  }
  function _DayGridView() {
    return /* @__PURE__ */ jsxs("div", { className: "ueca-dtp-grid", role: "grid", "aria-label": monthLabel(_viewMonth()), children: [
      /* @__PURE__ */ jsx("div", { className: "ueca-dtp-week", role: "row", children: weekdayInitials(model.firstDayOfWeek).map((day) => /* @__PURE__ */ jsx("span", { role: "columnheader", className: "ueca-dtp-weekday", children: day }, day)) }),
      monthWeeks(_viewMonth(), model.firstDayOfWeek).map((week) => /* @__PURE__ */ jsx("div", { className: "ueca-dtp-week", role: "row", children: week.map((day) => /* @__PURE__ */ jsx(
        "button",
        {
          id: _dayId(day),
          type: "button",
          role: "gridcell",
          tabIndex: -1,
          className: _dayClass(day),
          "aria-label": dayLabel(day),
          "aria-selected": isSameDay(day, _valueDate()),
          "aria-current": isSameDay(day, /* @__PURE__ */ new Date()) ? "date" : void 0,
          disabled: !isDayInRange(day, _minDate(), _maxDate()),
          onMouseDown: _keepFocus,
          onClick: () => _clickDay(day),
          children: day.getDate()
        },
        day.getTime()
      )) }, week[0].getTime()))
    ] });
  }
  function _shiftMonth(delta) {
    _setViewMonth(addMonths(_viewMonth(), delta));
    _setFocusedDay(addMonths(_focusedDay(), delta));
  }
  function _moveFocus(next) {
    _setFocusedDay(next);
    if (!isSameMonth(_focusedDay(), _viewMonth())) {
      _setViewMonth(_focusedDay());
    }
  }
  function _chooseDay(day) {
    if (!_isEditable() || !isDayInRange(day, _minDate(), _maxDate())) {
      return;
    }
    _setFocusedDay(day);
    _applyDate(clampDateTime(withDatePart(_baseDate(), day), _minDate(), _maxDate()));
  }
  function _clickDay(day) {
    _chooseDay(day);
    if (model.mode === "date") {
      model.popover.close();
    }
  }
  function _stepTime(unit, delta) {
    if (!_isEditable()) {
      return;
    }
    const base = _baseDate();
    const hours = base.getHours();
    const minutes = base.getMinutes();
    const seconds = base.getSeconds();
    let next;
    switch (unit) {
      case "hour":
        next = withTimePart(base, _wrap(hours + delta, UNIT_RANGE.hour), minutes, seconds);
        break;
      case "minute":
        next = withTimePart(base, hours, _wrap(minutes + delta, UNIT_RANGE.minute), seconds);
        break;
      default:
        next = withTimePart(base, hours, minutes, _wrap(seconds + delta, UNIT_RANGE.second));
        break;
    }
    _applyDate(clampDateTime(next, _minDate(), _maxDate()));
  }
  function _wrap(value, range) {
    return (value % range + range) % range;
  }
  function _toggleMeridiem() {
    if (!_isEditable()) {
      return;
    }
    const base = _baseDate();
    const next = withTimePart(
      base,
      _wrap(base.getHours() + 12, UNIT_RANGE.hour),
      base.getMinutes(),
      base.getSeconds()
    );
    _applyDate(clampDateTime(next, _minDate(), _maxDate()));
  }
  function _setToNow() {
    if (!_isEditable()) {
      return;
    }
    const now = /* @__PURE__ */ new Date();
    const next = model.mode === "date" ? startOfDay(now) : withTimePart(now, now.getHours(), now.getMinutes(), _hasSeconds() ? now.getSeconds() : 0);
    _moveFocus(next);
    _applyDate(clampDateTime(next, _minDate(), _maxDate()));
    if (model.mode === "date") {
      model.popover.close();
    }
  }
  function _clear() {
    if (!_isEditable()) {
      return;
    }
    _applyDate(void 0);
    model.popover.close();
  }
  function _commit() {
    if (!_isEditable()) {
      return;
    }
    const text = model._text?.trim() ?? "";
    if (!text) {
      _applyDate(void 0);
      return;
    }
    const parsed = _read(text);
    if (!parsed) {
      asyncSafe(() => model.validate());
      return;
    }
    _applyDate(clampDateTime(parsed, _minDate(), _maxDate()));
  }
  function _applyDate(next) {
    const value = _canonical(next) || void 0;
    const changed = value !== model.value;
    model.value = value;
    model._text = _displayed(next);
    model.resetValidationErrors();
    if (changed && model.onChange) {
      asyncSafe(() => model.onChange(value, model));
    }
  }
  function _handleKeyDown(e) {
    if (!_isEditable()) {
      return;
    }
    if (e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      if (e.key === "ArrowDown") {
        _open();
      } else {
        model.popover.close();
      }
      return;
    }
    if (!model.popover.open) {
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (_showsCalendar()) {
        _chooseDay(_focusedDay());
      }
      model.popover.close();
      return;
    }
    if (!_showsCalendar()) {
      return;
    }
    model._level = "days";
    if (e.key in DAY_STEPS) {
      e.preventDefault();
      _moveFocus(addDays(_focusedDay(), DAY_STEPS[e.key]));
      return;
    }
    if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      const step = e.key === "PageUp" ? -1 : 1;
      _shiftMonth(e.shiftKey ? step * MONTHS_IN_YEAR : step);
      return;
    }
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const weekStart = startOfWeek(_focusedDay(), model.firstDayOfWeek);
      _moveFocus(e.key === "Home" ? weekStart : addDays(weekStart, DAYS_IN_WEEK - 1));
    }
  }
  function _handleSegmentKeyDown(unit, e) {
    if (!_isEditable() || !(e.key in SEGMENT_STEPS)) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    _stepTime(unit, SEGMENT_STEPS[e.key]);
  }
  function _handleBlur(e) {
    if (!model.popover.open) {
      return;
    }
    if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) {
      return;
    }
    model.popover.close();
  }
}
const DateTimePicker = UECA.getFC(useDateTimePicker);
function useTimePicker(params) {
  return useDateTimePicker({ mode: "time", ...params });
}
const TimePicker = UECA.getFC(useTimePicker);
export {
  DateTimePicker,
  TimePicker,
  useDateTimePicker,
  useTimePicker
};
//# sourceMappingURL=dateTimePicker.js.map
