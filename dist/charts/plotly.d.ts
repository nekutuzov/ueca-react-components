import { ChartDatum } from './chartTypes';
declare const PLOTLY_PACKAGE = "plotly.js-cartesian-dist-min";
type PlotlyPoint = {
    x?: ChartDatum;
    y?: ChartDatum;
    z?: ChartDatum;
    label?: ChartDatum;
    value?: number;
    curveNumber: number;
    pointNumber: number;
    customdata?: unknown;
    data?: {
        name?: string;
    };
};
type PlotlyClickEvent = {
    points?: PlotlyPoint[];
};
type PlotlyElement = HTMLDivElement & {
    on?: (event: "plotly_click", handler: (event: PlotlyClickEvent) => void) => void;
};
type PlotlyApi = {
    react: (element: HTMLElement, data: object[], layout: object, config: object) => Promise<unknown>;
    purge: (element: HTMLElement) => void;
    Plots: {
        resize: (element: HTMLElement) => Promise<unknown>;
    };
};
declare function loadPlotly(): Promise<PlotlyApi>;
export { PLOTLY_PACKAGE, PlotlyPoint, PlotlyClickEvent, PlotlyElement, PlotlyApi, loadPlotly };
