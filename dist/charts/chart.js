import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { plainCopy, mergeUnder, chartThemeLayout } from "./chartTheme.js";
import { PLOTLY_PACKAGE, loadPlotly } from "./plotly.js";
/* empty css          */
import { useUIBase } from "../components/base/uiBase.js";
import { asyncSafe } from "../foundation/utils.js";
const DEFAULT_LABELS = {
  loading: "Loading chart...",
  missing: `The chart cannot be drawn: the ${PLOTLY_PACKAGE} package could not be loaded.`
};
const DEFAULT_CONFIG = {
  displaylogo: false,
  showSendToCloud: false
};
const DEFAULT_HEIGHT = 320;
function useChart(params) {
  const struct = {
    props: {
      id: useChart.name,
      data: [],
      layout: void 0,
      config: void 0,
      height: DEFAULT_HEIGHT,
      ariaLabel: void 0,
      labels: void 0,
      _status: "loading",
      __plotRef: { current: null },
      __plotly: void 0,
      __plotted: void 0,
      __resizeObserver: void 0,
      __themeObserver: void 0
    },
    methods: {
      redraw: async () => {
        await _plot();
      }
    },
    events: {
      onChangeData: () => _requestPlot(),
      onChangeLayout: () => _requestPlot(),
      onChangeConfig: () => _requestPlot()
    },
    mount: async () => {
      const plot = model.__plotRef.current;
      if (!plot) {
        return;
      }
      model.__resizeObserver = new ResizeObserver(() => _resize());
      model.__resizeObserver.observe(plot);
      model.__themeObserver = new MutationObserver(() => _requestPlot());
      model.__themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      _requestPlot();
    },
    unmount: async () => {
      model.__resizeObserver?.disconnect();
      model.__resizeObserver = void 0;
      model.__themeObserver?.disconnect();
      model.__themeObserver = void 0;
      if (model.__plotted) {
        model.__plotly?.purge(model.__plotted);
        model.__plotted = void 0;
      }
    },
    View: () => {
      const fill = model.height === "fill";
      const status = model._status;
      return /* @__PURE__ */ jsxs(
        "div",
        {
          id: model.htmlId(),
          className: "ueca-chart" + (fill ? " ueca-chart-fill" : ""),
          style: fill ? void 0 : { height: model.height ?? DEFAULT_HEIGHT },
          role: "figure",
          "aria-label": model.ariaLabel,
          "aria-busy": status === "loading",
          children: [
            /* @__PURE__ */ jsx("div", { ref: model.__plotRef, className: "ueca-chart-plot" }),
            status === "ready" ? null : /* @__PURE__ */ jsx(
              "div",
              {
                className: "ueca-chart-status" + (status === "loading" ? " ueca-chart-loading" : ""),
                role: "status",
                children: _label(status === "loading" ? "loading" : "missing")
              }
            )
          ]
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _requestPlot() {
    _plot().catch(_report);
  }
  async function _plot() {
    const plotly = model.__plotly ?? await _load();
    const plot = model.__plotRef.current;
    if (!plotly || !plot) {
      return;
    }
    await plotly.react(plot, plainCopy(model.data ?? []), _layout(plot.parentElement), _config());
    if (!plot.isConnected) {
      plotly.purge(plot);
      return;
    }
    if (model.__plotted !== plot) {
      plot.on?.("plotly_click", (event) => _pointClicked(event));
      model.__plotted = plot;
    }
  }
  async function _load() {
    if (model._status === "missing") {
      return void 0;
    }
    try {
      model.__plotly = await loadPlotly();
      model._status = "ready";
    } catch (error) {
      model._status = "missing";
      console.warn(`Chart "${model.htmlId()}": ${PLOTLY_PACKAGE} could not be loaded.`, error);
    }
    return model.__plotly;
  }
  function _layout(root) {
    const layout = plainCopy(model.layout ?? {});
    if ("template" in layout && !layout.template) {
      return layout;
    }
    const template = layout.template ?? {};
    return {
      ...layout,
      template: { ...template, layout: mergeUnder(chartThemeLayout(root), template.layout) }
    };
  }
  function _config() {
    return mergeUnder(DEFAULT_CONFIG, plainCopy(model.config ?? {}));
  }
  function _resize() {
    const plot = model.__plotted;
    if (!plot?.clientWidth || !plot.clientHeight) {
      return;
    }
    model.__plotly.Plots.resize(plot).catch(_report);
  }
  function _pointClicked(event) {
    const point = event?.points?.[0];
    if (!point) {
      return;
    }
    const clicked = {
      x: point.x,
      y: point.y,
      curveNumber: point.curveNumber,
      pointNumber: point.pointNumber,
      traceName: point.data?.name,
      customdata: point.customdata
    };
    if (point.z !== void 0) {
      clicked.z = point.z;
    }
    if (point.label !== void 0) {
      clicked.label = point.label;
    }
    if (point.value !== void 0) {
      clicked.value = point.value;
    }
    asyncSafe(() => model.onPointClick?.(clicked, model));
  }
  function _label(key) {
    return model.labels?.[key] ?? DEFAULT_LABELS[key];
  }
  function _report(error) {
    const handler = UECA.globalSettings.errorHandler;
    if (!handler) {
      throw error;
    }
    handler(error);
  }
}
const Chart = UECA.getFC(useChart);
export {
  Chart,
  useChart
};
//# sourceMappingURL=chart.js.map
