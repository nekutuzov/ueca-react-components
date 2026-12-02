import * as UECA from "ueca-react";
import { UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase, asyncSafe } from "ueca-react-components";
import {
    areaPath, clockLabel, formatValue, lastMeasuredIndex, linePath, niceScale, parseUtc, sampleTimeLabel, segments,
    timeTicks, trailingGapStart, yOf
} from "./timeSeriesScale";
import "./timeSeriesChart.css";

// One measured series over time: an area under a line, on a value axis that starts at zero, with an
// optional warning threshold. Plain SVG — no charting library.
//
// The plot scales to its box (preserveAspectRatio="none", strokes that do not scale), and every label
// and marker is HTML positioned in percent, so nothing has to measure the chart to draw it. The hover
// readout is the app's one tooltip, driven like any other.

// The chart's own words, for an app in another language. Any left out keep their English default;
// {time} and {value} are filled in.
type TimeSeriesChartLabels = {
    // The readout of a sample nothing measured.
    noData: string;
    // The legend of a feed that stopped.
    noDataSince: string;
    // The readout's day, before the clock time.
    today: string;
    yesterday: string;
    // The accessible summary, after ariaLabel.
    summaryNoData: string;
    summaryNow: string;
    summaryNoDataNow: string;
    summaryPeak: string;
};

const DEFAULT_LABELS: TimeSeriesChartLabels = {
    noData: "No data",
    noDataSince: "No data since {time}",
    today: "Today",
    yesterday: "Yesterday",
    summaryNoData: "no data",
    summaryNow: "now {value}",
    summaryNoDataNow: "no data now",
    summaryPeak: "peak {value}"
};

type TimeSeriesChartStruct = UIBaseStruct<{
    props: {
        // Oldest first; null where nothing was measured, which breaks the line.
        values: (number | null)[];
        // When values[0] was taken, in UTC (ISO; one without a zone is read as UTC too), and the
        // spacing between samples.
        startUtc: string;
        // The IANA time zone the axis, the readout and "Today" go by ("UTC" for a server's clock);
        // the browser's own when unset.
        timeZone: string;
        intervalSeconds: number;
        // Top of the value axis. Left unset it fits the data and the threshold to a round number.
        yMax: number;
        // Gridline values. Left unset they come with the fitted axis.
        yTicks: number[];
        showYAxis: boolean;
        showTimeAxis: boolean;
        threshold: number;
        thresholdLabel: string;
        unit: string;
        fractionDigits: number;
        // Names the series in the readout, after the value ("812 ms P95").
        seriesLabel: string;
        // The plot's own height, a time axis adding its band below; "fill" takes the height the
        // chart's container gives it instead.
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
        // Further lines for the readout of the sample at `index`, under its value.
        onHoverDetail: (index: number) => React.ReactNode;
    };
}>;

type TimeSeriesChartParams = UIBaseParams<TimeSeriesChartStruct>;
type TimeSeriesChartModel = UIBaseModel<TimeSeriesChartStruct>;

function useTimeSeriesChart(params?: TimeSeriesChartParams): TimeSeriesChartModel {
    const struct: TimeSeriesChartStruct = {
        props: {
            id: useTimeSeriesChart.name,
            values: [],
            startUtc: undefined,
            timeZone: undefined,
            intervalSeconds: 300,
            yMax: undefined,
            yTicks: undefined,
            showYAxis: false,
            showTimeAxis: false,
            threshold: undefined,
            thresholdLabel: undefined,
            unit: "",
            fractionDigits: 0,
            seriesLabel: undefined,
            plotHeight: 160,
            ariaLabel: undefined,
            labels: undefined,
            _hoverIndex: undefined
        },

        methods: {
            _PlotView: () => {
                const values = model.values ?? [];
                const scale = _scale();
                const gap = trailingGapStart(values);
                const last = lastMeasuredIndex(values);
                return (
                    <div className="ueca-tschart-body" style={{ height: model.plotHeight === "fill" ? undefined : model.plotHeight }}>
                        {model.showYAxis &&
                            <div className="ueca-tschart-y-axis" aria-hidden={true}>
                                {scale.ticks.map(tick => (
                                    <span key={tick} className="ueca-tschart-y-label" style={{ top: `${yOf(tick, scale.max)}%` }}>
                                        {formatValue(tick, "", model.fractionDigits)}
                                    </span>
                                ))}
                            </div>
                        }
                        <div
                            className="ueca-tschart-plot"
                            role="img"
                            aria-label={_summary()}
                            tabIndex={values.length > 1 ? 0 : undefined}
                            onPointerMove={_onPointerMove}
                            onPointerLeave={_endHover}
                            onFocus={_onFocus}
                            onBlur={_endHover}
                            onKeyDown={_onKeyDown}
                        >
                            {scale.ticks.map(tick => (
                                <span key={tick} className="ueca-tschart-grid" style={{ top: `${yOf(tick, scale.max)}%` }} />
                            ))}
                            {values.length > 1 &&
                                <svg className="ueca-tschart-svg" viewBox={`0 0 ${values.length - 1} 100`} preserveAspectRatio="none" aria-hidden={true}>
                                    {segments(values).map(segment => (
                                        <g key={segment[0][0]}>
                                            <path className="ueca-tschart-area" d={areaPath(segment, scale.max)} />
                                            <path className="ueca-tschart-line" d={linePath(segment, scale.max)} vectorEffect="non-scaling-stroke" />
                                        </g>
                                    ))}
                                </svg>
                            }
                            {model.threshold !== undefined &&
                                <span className="ueca-tschart-threshold" style={{ top: `${yOf(model.threshold, scale.max)}%` }} />
                            }
                            {gap > 0 &&
                                <span className="ueca-tschart-gap" style={{ left: `${_xOf(gap - 1)}%` }} />
                            }
                            {last === values.length - 1 && values.length > 1 &&
                                <span className="ueca-tschart-dot" style={{ left: "100%", top: `${yOf(values[last], scale.max)}%` }} />
                            }
                            <model._HoverView />
                        </div>
                    </div>
                );
            },

            // Its own boundary: the hover index changes on every pointer move, and nothing else
            // has to re-render for it.
            _HoverView: () => {
                const index = model._hoverIndex;
                const value = model.values?.[index];
                if (index === undefined) {
                    return null;
                }
                return (
                    <>
                        <span className="ueca-tschart-crosshair" style={{ left: `${_xOf(index)}%` }} />
                        {value !== null && value !== undefined &&
                            <span className="ueca-tschart-dot ueca-tschart-dot-hover" style={{ left: `${_xOf(index)}%`, top: `${yOf(value, _scale().max)}%` }} />
                        }
                    </>
                );
            },

            _TimeAxisView: () => {
                const values = model.values ?? [];
                const ticks = timeTicks(parseUtc(model.startUtc), model.intervalSeconds * 1000, values.length, model.timeZone);
                return (
                    <div className={"ueca-tschart-time-axis" + (model.showYAxis ? " ueca-tschart-offset" : "")} aria-hidden={true}>
                        {/* The newest tick is left out when it would crowd the right edge. */}
                        {ticks.filter(tick => _xOf(tick.index) <= 92).map(tick => (
                            <span key={tick.index} className="ueca-tschart-time-label" style={{ left: `${_xOf(tick.index)}%` }}>
                                {tick.label}
                            </span>
                        ))}
                    </div>
                );
            },

            // What the dashed line and the shaded stretch mean, in words, under the plot. Kept off the
            // plot on purpose: Chrome painted the series over any text laid on it, halo and all.
            _LegendView: () => {
                const values = model.values ?? [];
                const gap = trailingGapStart(values);
                const showThreshold = model.threshold !== undefined && !!model.thresholdLabel;
                if (!showThreshold && gap <= 0) {
                    return null;
                }
                return (
                    <div className={"ueca-tschart-legend" + (model.showYAxis ? " ueca-tschart-offset" : "")}>
                        {showThreshold &&
                            <span className="ueca-tschart-legend-item">
                                <span className="ueca-tschart-legend-threshold" />
                                {model.thresholdLabel}
                            </span>
                        }
                        {gap > 0 &&
                            <span className="ueca-tschart-legend-item">
                                <span className="ueca-tschart-legend-gap" />
                                {_text().noDataSince.replace("{time}", clockLabel(_timeOf(gap), model.timeZone))}
                            </span>
                        }
                    </div>
                );
            }
        },

        View: () => (
            <div id={model.htmlId()} className={"ueca-tschart" + (model.plotHeight === "fill" ? " ueca-tschart-fill" : "")}>
                <model._PlotView />
                {model.showTimeAxis && <model._TimeAxisView />}
                <model._LegendView />
            </div>
        )
    };

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    function _scale(): { max: number; ticks: number[] } {
        if (model.yMax !== undefined) {
            return { max: model.yMax, ticks: model.yTicks ?? [0, model.yMax / 2, model.yMax] };
        }
        const measured = (model.values ?? []).filter((value): value is number => value !== null && value !== undefined);
        const fitted = niceScale(Math.max(...measured, model.threshold ?? 0) * 1.1);
        return { max: fitted.max, ticks: model.yTicks ?? fitted.ticks };
    }

    function _xOf(index: number): number {
        const count = model.values?.length ?? 0;
        return count > 1 ? index / (count - 1) * 100 : 0;
    }

    function _timeOf(index: number): number {
        return parseUtc(model.startUtc) + index * model.intervalSeconds * 1000;
    }

    function _text(): TimeSeriesChartLabels {
        return { ...DEFAULT_LABELS, ...model.labels };
    }

    // The accessible name carries what a sighted reader takes in at a glance.
    function _summary(): string {
        const text = _text();
        // An unnamed chart reads its summary alone, without a leading ": ".
        const name = model.ariaLabel ? `${model.ariaLabel}: ` : "";
        const measured = (model.values ?? []).filter((value): value is number => value !== null && value !== undefined);
        if (!measured.length) {
            return `${name}${text.summaryNoData}`;
        }
        const newest = model.values[model.values.length - 1];
        const now = newest === null || newest === undefined
            ? text.summaryNoDataNow
            : text.summaryNow.replace("{value}", _format(newest));
        return `${name}${now}, ${text.summaryPeak.replace("{value}", _format(Math.max(...measured)))}`;
    }

    function _format(value: number): string {
        return formatValue(value, model.unit, model.fractionDigits);
    }

    function _onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
        const count = model.values?.length ?? 0;
        if (count < 2) {
            return;
        }
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        _hover(Math.round(ratio * (count - 1)), e.currentTarget);
    }

    // Keyboard focus shows what hovering shows, starting from the newest sample.
    function _onFocus(e: React.FocusEvent<HTMLDivElement>) {
        if (!e.currentTarget.matches(":focus-visible")) {
            return;
        }
        _hover(Math.max(lastMeasuredIndex(model.values ?? []), 0), e.currentTarget);
    }

    function _onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
        const count = model.values?.length ?? 0;
        const current = model._hoverIndex ?? count - 1;
        const step = e.shiftKey ? 12 : 1;
        const targets: Record<string, number> = {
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

    function _hover(index: number, plot: HTMLElement) {
        if (index === model._hoverIndex) {
            return;
        }
        model._hoverIndex = index;
        const rect = plot.getBoundingClientRect();
        const value = model.values[index];
        const top = value === null || value === undefined
            ? rect.top + rect.height / 2
            : rect.top + yOf(value, _scale().max) / 100 * rect.height;
        const anchor = { top, left: rect.left + _xOf(index) / 100 * rect.width, width: 0, height: 0 };
        asyncSafe(() => model.showTooltip(anchor, _readoutView(index), { delay: 0, placement: "top" }));
    }

    function _endHover() {
        if (model._hoverIndex === undefined) {
            return;
        }
        model._hoverIndex = undefined;
        asyncSafe(() => model.hideTooltip());
    }

    function _readoutView(index: number): React.ReactNode {
        const value = model.values[index];
        const text = _text();
        return (
            <div className="ueca-tschart-readout">
                <div className="ueca-tschart-readout-time">{sampleTimeLabel(_timeOf(index), Date.now(), text, model.timeZone)}</div>
                <div>
                    <span className="ueca-tschart-readout-value">{value === null || value === undefined ? text.noData : _format(value)}</span>
                    {model.seriesLabel && <span> {model.seriesLabel}</span>}
                </div>
                {model.onHoverDetail?.(index)}
            </div>
        );
    }
}

const TimeSeriesChart = UECA.getFC(useTimeSeriesChart);

export { TimeSeriesChartLabels, TimeSeriesChartParams, TimeSeriesChartModel, useTimeSeriesChart, TimeSeriesChart };
