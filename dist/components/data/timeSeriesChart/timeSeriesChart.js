import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { trailingGapStart, clockLabel, timeTicks, parseUtc, yOf, lastMeasuredIndex, formatValue, segments, areaPath, linePath, niceScale, sampleTimeLabel } from "./timeSeriesScale.js";
/* empty css                    */
import { useUIBase } from "../../base/uiBase.js";
import { asyncSafe } from "../../../foundation/utils.js";
const DEFAULT_LABELS = {
  noData: "No data",
  noDataSince: "No data since {time}",
  today: "Today",
  yesterday: "Yesterday",
  summaryNoData: "no data",
  summaryNow: "now {value}",
  summaryNoDataNow: "no data now",
  summaryPeak: "peak {value}"
};
function useTimeSeriesChart(params) {
  const struct = {
    props: {
      id: useTimeSeriesChart.name,
      values: [],
      startUtc: void 0,
      timeZone: void 0,
      intervalSeconds: 300,
      yMax: void 0,
      yTicks: void 0,
      showYAxis: false,
      showTimeAxis: false,
      threshold: void 0,
      thresholdLabel: void 0,
      unit: "",
      fractionDigits: 0,
      seriesLabel: void 0,
      plotHeight: 160,
      ariaLabel: void 0,
      labels: void 0,
      _hoverIndex: void 0
    },
    methods: {
      _PlotView: () => {
        const values = model.values ?? [];
        const scale = _scale();
        const gap = trailingGapStart(values);
        const last = lastMeasuredIndex(values);
        return /* @__PURE__ */ jsxs("div", { className: "ueca-tschart-body", style: { height: model.plotHeight === "fill" ? void 0 : model.plotHeight }, children: [
          model.showYAxis && /* @__PURE__ */ jsx("div", { className: "ueca-tschart-y-axis", "aria-hidden": true, children: scale.ticks.map((tick) => /* @__PURE__ */ jsx("span", { className: "ueca-tschart-y-label", style: { top: `${yOf(tick, scale.max)}%` }, children: formatValue(tick, "", model.fractionDigits) }, tick)) }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              className: "ueca-tschart-plot",
              role: "img",
              "aria-label": _summary(),
              tabIndex: values.length > 1 ? 0 : void 0,
              onPointerMove: _onPointerMove,
              onPointerLeave: _endHover,
              onFocus: _onFocus,
              onBlur: _endHover,
              onKeyDown: _onKeyDown,
              children: [
                scale.ticks.map((tick) => /* @__PURE__ */ jsx("span", { className: "ueca-tschart-grid", style: { top: `${yOf(tick, scale.max)}%` } }, tick)),
                values.length > 1 && /* @__PURE__ */ jsx("svg", { className: "ueca-tschart-svg", viewBox: `0 0 ${values.length - 1} 100`, preserveAspectRatio: "none", "aria-hidden": true, children: segments(values).map((segment) => /* @__PURE__ */ jsxs("g", { children: [
                  /* @__PURE__ */ jsx("path", { className: "ueca-tschart-area", d: areaPath(segment, scale.max) }),
                  /* @__PURE__ */ jsx("path", { className: "ueca-tschart-line", d: linePath(segment, scale.max), vectorEffect: "non-scaling-stroke" })
                ] }, segment[0][0])) }),
                model.threshold !== void 0 && /* @__PURE__ */ jsx("span", { className: "ueca-tschart-threshold", style: { top: `${yOf(model.threshold, scale.max)}%` } }),
                gap > 0 && /* @__PURE__ */ jsx("span", { className: "ueca-tschart-gap", style: { left: `${_xOf(gap - 1)}%` } }),
                last === values.length - 1 && values.length > 1 && /* @__PURE__ */ jsx("span", { className: "ueca-tschart-dot", style: { left: "100%", top: `${yOf(values[last], scale.max)}%` } }),
                /* @__PURE__ */ jsx(model._HoverView, {})
              ]
            }
          )
        ] });
      },
      // Its own boundary: the hover index changes on every pointer move, and nothing else
      // has to re-render for it.
      _HoverView: () => {
        const index = model._hoverIndex;
        const value = model.values?.[index];
        if (index === void 0) {
          return null;
        }
        return /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("span", { className: "ueca-tschart-crosshair", style: { left: `${_xOf(index)}%` } }),
          value !== null && value !== void 0 && /* @__PURE__ */ jsx("span", { className: "ueca-tschart-dot ueca-tschart-dot-hover", style: { left: `${_xOf(index)}%`, top: `${yOf(value, _scale().max)}%` } })
        ] });
      },
      _TimeAxisView: () => {
        const values = model.values ?? [];
        const ticks = timeTicks(parseUtc(model.startUtc), model.intervalSeconds * 1e3, values.length, model.timeZone);
        return /* @__PURE__ */ jsx("div", { className: "ueca-tschart-time-axis" + (model.showYAxis ? " ueca-tschart-offset" : ""), "aria-hidden": true, children: ticks.filter((tick) => _xOf(tick.index) <= 92).map((tick) => /* @__PURE__ */ jsx("span", { className: "ueca-tschart-time-label", style: { left: `${_xOf(tick.index)}%` }, children: tick.label }, tick.index)) });
      },
      // What the dashed line and the shaded stretch mean, in words, under the plot. Kept off the
      // plot on purpose: Chrome painted the series over any text laid on it, halo and all.
      _LegendView: () => {
        const values = model.values ?? [];
        const gap = trailingGapStart(values);
        const showThreshold = model.threshold !== void 0 && !!model.thresholdLabel;
        if (!showThreshold && gap <= 0) {
          return null;
        }
        return /* @__PURE__ */ jsxs("div", { className: "ueca-tschart-legend" + (model.showYAxis ? " ueca-tschart-offset" : ""), children: [
          showThreshold && /* @__PURE__ */ jsxs("span", { className: "ueca-tschart-legend-item", children: [
            /* @__PURE__ */ jsx("span", { className: "ueca-tschart-legend-threshold" }),
            model.thresholdLabel
          ] }),
          gap > 0 && /* @__PURE__ */ jsxs("span", { className: "ueca-tschart-legend-item", children: [
            /* @__PURE__ */ jsx("span", { className: "ueca-tschart-legend-gap" }),
            _text().noDataSince.replace("{time}", clockLabel(_timeOf(gap), model.timeZone))
          ] })
        ] });
      }
    },
    View: () => /* @__PURE__ */ jsxs("div", { id: model.htmlId(), className: "ueca-tschart" + (model.plotHeight === "fill" ? " ueca-tschart-fill" : ""), children: [
      /* @__PURE__ */ jsx(model._PlotView, {}),
      model.showTimeAxis && /* @__PURE__ */ jsx(model._TimeAxisView, {}),
      /* @__PURE__ */ jsx(model._LegendView, {})
    ] })
  };
  const model = useUIBase(struct, params);
  return model;
  function _scale() {
    if (model.yMax !== void 0) {
      return { max: model.yMax, ticks: model.yTicks ?? [0, model.yMax / 2, model.yMax] };
    }
    const measured = (model.values ?? []).filter((value) => value !== null && value !== void 0);
    const fitted = niceScale(Math.max(...measured, model.threshold ?? 0) * 1.1);
    return { max: fitted.max, ticks: model.yTicks ?? fitted.ticks };
  }
  function _xOf(index) {
    const count = model.values?.length ?? 0;
    return count > 1 ? index / (count - 1) * 100 : 0;
  }
  function _timeOf(index) {
    return parseUtc(model.startUtc) + index * model.intervalSeconds * 1e3;
  }
  function _text() {
    return { ...DEFAULT_LABELS, ...model.labels };
  }
  function _summary() {
    const text = _text();
    const name = model.ariaLabel ? `${model.ariaLabel}: ` : "";
    const measured = (model.values ?? []).filter((value) => value !== null && value !== void 0);
    if (!measured.length) {
      return `${name}${text.summaryNoData}`;
    }
    const newest = model.values[model.values.length - 1];
    const now = newest === null || newest === void 0 ? text.summaryNoDataNow : text.summaryNow.replace("{value}", _format(newest));
    return `${name}${now}, ${text.summaryPeak.replace("{value}", _format(Math.max(...measured)))}`;
  }
  function _format(value) {
    return formatValue(value, model.unit, model.fractionDigits);
  }
  function _onPointerMove(e) {
    const count = model.values?.length ?? 0;
    if (count < 2) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    _hover(Math.round(ratio * (count - 1)), e.currentTarget);
  }
  function _onFocus(e) {
    if (!e.currentTarget.matches(":focus-visible")) {
      return;
    }
    _hover(Math.max(lastMeasuredIndex(model.values ?? []), 0), e.currentTarget);
  }
  function _onKeyDown(e) {
    const count = model.values?.length ?? 0;
    const current = model._hoverIndex ?? count - 1;
    const step = e.shiftKey ? 12 : 1;
    const targets = {
      ArrowLeft: current - step,
      ArrowRight: current + step,
      Home: 0,
      End: count - 1
    };
    if (!(e.key in targets) || count < 2) {
      return;
    }
    e.preventDefault();
    _hover(Math.min(Math.max(targets[e.key], 0), count - 1), e.currentTarget);
  }
  function _hover(index, plot) {
    if (index === model._hoverIndex) {
      return;
    }
    model._hoverIndex = index;
    const rect = plot.getBoundingClientRect();
    const value = model.values[index];
    const top = value === null || value === void 0 ? rect.top + rect.height / 2 : rect.top + yOf(value, _scale().max) / 100 * rect.height;
    const anchor = { top, left: rect.left + _xOf(index) / 100 * rect.width, width: 0, height: 0 };
    asyncSafe(() => model.showTooltip(anchor, _readoutView(index), { delay: 0, placement: "top" }));
  }
  function _endHover() {
    if (model._hoverIndex === void 0) {
      return;
    }
    model._hoverIndex = void 0;
    asyncSafe(() => model.hideTooltip());
  }
  function _readoutView(index) {
    const value = model.values[index];
    const text = _text();
    return /* @__PURE__ */ jsxs("div", { className: "ueca-tschart-readout", children: [
      /* @__PURE__ */ jsx("div", { className: "ueca-tschart-readout-time", children: sampleTimeLabel(_timeOf(index), Date.now(), text, model.timeZone) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("span", { className: "ueca-tschart-readout-value", children: value === null || value === void 0 ? text.noData : _format(value) }),
        model.seriesLabel && /* @__PURE__ */ jsxs("span", { children: [
          " ",
          model.seriesLabel
        ] })
      ] }),
      model.onHoverDetail?.(index)
    ] });
  }
}
const TimeSeriesChart = UECA.getFC(useTimeSeriesChart);
export {
  TimeSeriesChart,
  useTimeSeriesChart
};
//# sourceMappingURL=timeSeriesChart.js.map
