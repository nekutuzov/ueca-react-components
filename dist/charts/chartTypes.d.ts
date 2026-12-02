type ChartTrace = {
    type?: string;
    name?: string;
    [attribute: string]: unknown;
};
type ChartLayout = {
    [attribute: string]: unknown;
};
type ChartConfig = {
    [option: string]: unknown;
};
type ChartDatum = string | number | Date | null;
type ChartPoint = {
    x: ChartDatum;
    y: ChartDatum;
    z?: ChartDatum;
    label?: ChartDatum;
    value?: number;
    curveNumber: number;
    pointNumber: number;
    traceName: string;
    customdata: unknown;
};
type ChartLabels = {
    loading: string;
    missing: string;
};
export { ChartTrace, ChartLayout, ChartConfig, ChartDatum, ChartPoint, ChartLabels };
