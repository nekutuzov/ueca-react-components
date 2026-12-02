import { ChartDatum } from "./chartTypes";

// The part of Plotly the chart uses, and the one place that loads it.
//
// plotly.js-cartesian-dist-min is an optional peer, imported the first time a chart draws: a screen
// without a chart never downloads it, and an app that draws no chart need not install it. The import
// is a literal, so the app's bundler finds the package and splits it into a chunk of its own. Later
// charts get the same module from the module registry at once.

const PLOTLY_PACKAGE = "plotly.js-cartesian-dist-min";

// One point under a click, as Plotly reports it.
type PlotlyPoint = {
    x?: ChartDatum;
    y?: ChartDatum;
    z?: ChartDatum;
    label?: ChartDatum;
    value?: number;
    curveNumber: number;
    pointNumber: number;
    customdata?: unknown;
    data?: { name?: string };
};

type PlotlyClickEvent = { points?: PlotlyPoint[] };

// The element Plotly draws in. Plotly gives it `on` for its events once it has drawn.
type PlotlyElement = HTMLDivElement & {
    on?: (event: "plotly_click", handler: (event: PlotlyClickEvent) => void) => void;
};

type PlotlyApi = {
    // Draws the figure, or brings an existing plot up to date with it.
    react: (element: HTMLElement, data: object[], layout: object, config: object) => Promise<unknown>;
    // Removes the plot and its listeners from the element.
    purge: (element: HTMLElement) => void;
    Plots: {
        // Fits the plot to its element's current size.
        resize: (element: HTMLElement) => Promise<unknown>;
    };
};

async function loadPlotly(): Promise<PlotlyApi> {
    const module: { default?: unknown } = await import("plotly.js-cartesian-dist-min");
    // The bundle is UMD: a bundler hands over module.exports as the default export.
    return (module.default ?? module) as PlotlyApi;
}

export { PLOTLY_PACKAGE, PlotlyPoint, PlotlyClickEvent, PlotlyElement, PlotlyApi, loadPlotly };
