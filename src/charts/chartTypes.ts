// The figure a Chart draws, in Plotly's own terms (https://plotly.com/javascript/reference/): traces,
// a layout and a config as plain data. They are typed loosely on purpose. The entry then depends on
// no Plotly type package, and a figure that arrives as JSON (a configured screen, a server reply)
// fits as it is. Anything Plotly accepts may go in.

// One trace: `type` picks the kind ("scatter", "bar", "pie", "histogram", "heatmap", "box"...), the
// rest are that kind's attributes (x, y, mode, marker, customdata...).
type ChartTrace = { type?: string; name?: string; [attribute: string]: unknown };

// Titles, axes, legend, margins... Whatever it sets wins over the theme's defaults.
type ChartLayout = { [attribute: string]: unknown };

// Plotly's options for the plot as a whole: the mode bar, scroll zoom, static plots...
type ChartConfig = { [option: string]: unknown };

// A value on an axis, as the trace gave it.
type ChartDatum = string | number | Date | null;

// The point a click landed on. x and y are its coordinates; a pie slice has label and value instead,
// and a heatmap cell adds z. curveNumber is the trace's index in `data`, pointNumber the point's index
// in the trace's arrays (so the row it was made from), and customdata the trace's customdata entry
// for it.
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

// The chart's own words, for an app in another language.
type ChartLabels = {
    // Shown while Plotly loads, after a short delay so a quick load shows nothing.
    loading: string;
    // Shown in place of the figure when Plotly cannot be loaded.
    missing: string;
};

export { ChartTrace, ChartLayout, ChartConfig, ChartDatum, ChartPoint, ChartLabels };
