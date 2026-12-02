import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../index';
import { ChartConfig, ChartLabels, ChartLayout, ChartPoint, ChartTrace } from './chartTypes';
import { PlotlyApi, PlotlyElement } from './plotly';
import * as UECA from "ueca-react";
type ChartStatus = "loading" | "ready" | "missing";
type ChartStruct = UIBaseStruct<{
    props: {
        data: ChartTrace[];
        layout: ChartLayout;
        config: ChartConfig;
        height: number | "fill";
        ariaLabel: string;
        labels: Partial<ChartLabels>;
        _status: ChartStatus;
        __plotRef: React.RefObject<PlotlyElement>;
        __plotly: PlotlyApi;
        __plotted: PlotlyElement;
        __resizeObserver: ResizeObserver;
        __themeObserver: MutationObserver;
    };
    methods: {
        redraw: () => Promise<void>;
    };
    events: {
        onPointClick: (point: ChartPoint, source: ChartModel) => UECA.MaybePromise;
    };
}>;
type ChartParams = UIBaseParams<ChartStruct>;
type ChartModel = UIBaseModel<ChartStruct>;
declare function useChart(params?: ChartParams): ChartModel;
declare const Chart: (params: UECA.ComponentElementParams<ChartStruct, UECA.BusMessages>) => UECA.ReactElement;
export { ChartModel, ChartParams, useChart, Chart };
