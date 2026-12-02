import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type TimeSeriesChartLabels = {
    noData: string;
    noDataSince: string;
    today: string;
    yesterday: string;
    summaryNoData: string;
    summaryNow: string;
    summaryNoDataNow: string;
    summaryPeak: string;
};
type TimeSeriesChartStruct = UIBaseStruct<{
    props: {
        values: (number | null)[];
        startUtc: string;
        timeZone: string;
        intervalSeconds: number;
        yMax: number;
        yTicks: number[];
        showYAxis: boolean;
        showTimeAxis: boolean;
        threshold: number;
        thresholdLabel: string;
        unit: string;
        fractionDigits: number;
        seriesLabel: string;
        plotHeight: number | "fill";
        ariaLabel: string;
        labels: Partial<TimeSeriesChartLabels>;
        _hoverIndex: number;
    };
    methods: {
        _PlotView: () => React.JSX.Element;
        _HoverView: () => React.JSX.Element;
        _TimeAxisView: () => React.JSX.Element;
        _LegendView: () => React.JSX.Element;
    };
    events: {
        onHoverDetail: (index: number) => React.ReactNode;
    };
}>;
type TimeSeriesChartParams = UIBaseParams<TimeSeriesChartStruct>;
type TimeSeriesChartModel = UIBaseModel<TimeSeriesChartStruct>;
declare function useTimeSeriesChart(params?: TimeSeriesChartParams): TimeSeriesChartModel;
declare const TimeSeriesChart: (params: UECA.ComponentElementParams<TimeSeriesChartStruct, UECA.BusMessages>) => UECA.ReactElement;
export { TimeSeriesChartLabels, TimeSeriesChartParams, TimeSeriesChartModel, useTimeSeriesChart, TimeSeriesChart };
