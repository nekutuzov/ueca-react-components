import * as UECA from "ueca-react";
import { asyncSafe, UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase } from "ueca-react-components";
import { ChartConfig, ChartLabels, ChartLayout, ChartPoint, ChartTrace } from "./chartTypes";
import { chartThemeLayout, mergeUnder, plainCopy } from "./chartTheme";
import { loadPlotly, PLOTLY_PACKAGE, PlotlyApi, PlotlyClickEvent, PlotlyElement } from "./plotly";
import "./chart.css";

// A Plotly figure, themed and sized like the rest of the app.
//
// The figure is plain Plotly data (chartTypes.ts): the chart adds the theme, as a layout template the
// figure's own layout overrides, and draws it with plotly.js-cartesian-dist-min, which it loads the
// first time it draws. It draws again when data, layout or config is assigned, when <html data-theme>
// changes, and on redraw(); it fits its element whenever that changes size.
//
// Plotly owns the plot element: React renders it empty and never touches it again, and Plotly is
// handed copies, because it writes into what it is given.

const DEFAULT_LABELS: ChartLabels = {
    loading: "Loading chart...",
    missing: `The chart cannot be drawn: the ${PLOTLY_PACKAGE} package could not be loaded.`
};

// Plotly defaults an application does not want: Plotly's logo in the mode bar, and, since Plotly 4, a
// mode bar button that uploads the figure, data and all, to Plotly's cloud.
const DEFAULT_CONFIG: ChartConfig = {
    displaylogo: false,
    showSendToCloud: false
};

const DEFAULT_HEIGHT = 320;

type ChartStatus = "loading" | "ready" | "missing";

type ChartStruct = UIBaseStruct<{
    props: {
        data: ChartTrace[];
        layout: ChartLayout;
        config: ChartConfig;
        // Pixels, or "fill" to take the height the container gives.
        height: number | "fill";
        ariaLabel: string;
        labels: Partial<ChartLabels>;
        _status: ChartStatus;
        __plotRef: React.RefObject<PlotlyElement>;
        __plotly: PlotlyApi;
        // The element Plotly last drew in: the one to purge, and the one its click handler is on.
        __plotted: PlotlyElement;
        __resizeObserver: ResizeObserver;
        __themeObserver: MutationObserver;
    };

    methods: {
        // Draws the figure again. For a figure changed in place: assigning data, layout or config
        // redraws by itself.
        redraw: () => Promise<void>;
    };

    events: {
        onPointClick: (point: ChartPoint, source: ChartModel) => UECA.MaybePromise;
    };
}>;

type ChartParams = UIBaseParams<ChartStruct>;
type ChartModel = UIBaseModel<ChartStruct>;

function useChart(params?: ChartParams): ChartModel {
    const struct: ChartStruct = {
        props: {
            id: useChart.name,
            data: [],
            layout: undefined,
            config: undefined,
            height: DEFAULT_HEIGHT,
            ariaLabel: undefined,
            labels: undefined,
            _status: "loading",
            __plotRef: { current: null },
            __plotly: undefined,
            __plotted: undefined,
            __resizeObserver: undefined,
            __themeObserver: undefined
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
            // Not awaited: an owner's own mount hook, chained after this one, need not wait for Plotly.
            _requestPlot();
        },

        unmount: async () => {
            model.__resizeObserver?.disconnect();
            model.__resizeObserver = undefined;
            model.__themeObserver?.disconnect();
            model.__themeObserver = undefined;
            if (model.__plotted) {
                model.__plotly?.purge(model.__plotted);
                model.__plotted = undefined;
            }
        },

        View: () => {
            const fill = model.height === "fill";
            const status = model._status;
            return (
                <div
                    id={model.htmlId()}
                    className={"ueca-chart" + (fill ? " ueca-chart-fill" : "")}
                    style={fill ? undefined : { height: model.height ?? DEFAULT_HEIGHT }}
                    role="figure"
                    aria-label={model.ariaLabel}
                    aria-busy={status === "loading"}
                >
                    <div ref={model.__plotRef} className="ueca-chart-plot" />
                    {status === "ready" ? null : (
                        <div
                            className={"ueca-chart-status" + (status === "loading" ? " ueca-chart-loading" : "")}
                            role="status"
                        >
                            {_label(status === "loading" ? "loading" : "missing")}
                        </div>
                    )}
                </div>
            );
        }
    };

    const model = useUIBase(struct, params);
    return model;

    // A draw started by something that cannot wait for it: an observer, an assigned property.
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
            // Unmounted while Plotly drew.
            plotly.purge(plot);
            return;
        }
        if (model.__plotted !== plot) {
            plot.on?.("plotly_click", (event) => _pointClicked(event));
            model.__plotted = plot;
        }
    }

    async function _load(): Promise<PlotlyApi> {
        if (model._status === "missing") {
            return undefined;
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

    // The figure's layout over the theme's template. A layout whose template is null or false asks
    // for Plotly's own look, and gets it.
    function _layout(root: HTMLElement): ChartLayout {
        const layout = plainCopy(model.layout ?? {});
        if ("template" in layout && !layout.template) {
            return layout;
        }
        const template = (layout.template ?? {}) as ChartLayout;
        return {
            ...layout,
            template: { ...template, layout: mergeUnder(chartThemeLayout(root), template.layout) }
        };
    }

    function _config(): ChartConfig {
        return mergeUnder(DEFAULT_CONFIG, plainCopy(model.config ?? {}));
    }

    function _resize() {
        const plot = model.__plotted;
        // A hidden chart (an inactive tab) has no size to fit; it fits when it shows again.
        if (!plot?.clientWidth || !plot.clientHeight) {
            return;
        }
        model.__plotly.Plots.resize(plot).catch(_report);
    }

    // With several points under the click ("x unified" hover), the first one is reported.
    function _pointClicked(event: PlotlyClickEvent) {
        const point = event?.points?.[0];
        if (!point) {
            return;
        }
        const clicked: ChartPoint = {
            x: point.x,
            y: point.y,
            curveNumber: point.curveNumber,
            pointNumber: point.pointNumber,
            traceName: point.data?.name,
            customdata: point.customdata
        };
        if (point.z !== undefined) {
            clicked.z = point.z;
        }
        if (point.label !== undefined) {
            clicked.label = point.label;
        }
        if (point.value !== undefined) {
            clicked.value = point.value;
        }
        // Plotly's click callback awaits nothing: asyncSafe carries a possibly async handler.
        asyncSafe(() => model.onPointClick?.(clicked, model));
    }

    function _label(key: keyof ChartLabels): string {
        return model.labels?.[key] ?? DEFAULT_LABELS[key];
    }

    // Where UECA sends any error nobody handled.
    function _report(error: Error) {
        const handler = UECA.globalSettings.errorHandler;
        if (!handler) {
            throw error;
        }
        handler(error);
    }
}

const Chart = UECA.getFC(useChart);

export { ChartModel, ChartParams, useChart, Chart };
