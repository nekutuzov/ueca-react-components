import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { Chart, ChartLayout, ChartTrace } from "ueca-react-components/charts";
import { AbortExecutionException } from "ueca-react-components";
import { mount, ResizeObserverStub, settle, stubMessages } from "ueca-react-components/testing";

// Plotly stands in as three spies. Like the real one, `react` gives the element it draws in an `on`
// for Plotly's events; the test keeps the handlers on the element to fire them.
type PlotElement = HTMLDivElement & { handlers?: Record<string, (event: unknown) => void> };

const plotly = vi.hoisted(() => ({
    react: vi.fn(async (element: PlotElement, _data: object[], _layout: object, _config: object) => {
        element.handlers ??= {};
        (element as PlotElement & { on: unknown }).on = (event: string, handler: (event: unknown) => void) => {
            element.handlers[event] = handler;
        };
    }),
    purge: vi.fn((_element: HTMLElement) => { }),
    Plots: { resize: vi.fn(async (_element: HTMLElement) => { }) }
}));

vi.mock("plotly.js-cartesian-dist-min", () => ({ default: plotly }));

// The theme the tests draw in. A real theme writes these in themes.css; colours come back from the
// browser in rgb() form.
const TOKENS: Record<string, string> = {
    "--ueca-font-ui": "Test Sans, sans-serif",
    "--ueca-text-xs": "12px",
    "--ueca-ink": "#112233",
    "--ueca-ink-dim": "#445566",
    "--ueca-border": "#778899",
    "--ueca-chart-grid": "#aabbcc",
    "--ueca-chart-axis-ink": "#445566",
    "--ueca-chart-line": "#0000ff",
    "--ueca-warning": "#ff8800",
    "--ueca-secondary": "#00aa00",
    "--ueca-error": "#ff0000",
    "--ueca-accent": "#0000ff",
    "--ueca-success": "#00aa00",
    "--ueca-info": "#0000ff"
};

const DATA: ChartTrace[] = [{ type: "bar", name: "Revenue", x: ["Jan", "Feb"], y: [3, 5] }];

function setTokens(tokens: Record<string, string>) {
    for (const [name, value] of Object.entries(tokens)) {
        document.documentElement.style.setProperty(name, value);
    }
}

function plotElement(id: string): PlotElement {
    return document.getElementById(id).querySelector(".ueca-chart-plot");
}

// The arguments of Plotly's latest draw.
function lastDraw() {
    const [element, data, layout, config] = plotly.react.mock.lastCall;
    return { element, data: data as ChartTrace[], layout: layout as ChartLayout & Record<string, any>, config };
}

async function drawn(times = 1) {
    await vi.waitFor(() => expect(plotly.react).toHaveBeenCalledTimes(times));
    await settle();
}

describe("Chart", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        setTokens(TOKENS);
    });

    afterEach(() => {
        document.documentElement.removeAttribute("style");
    });

    it("draws the figure once Plotly has loaded, with the theme under the given layout", async () => {
        const layout = { title: { text: "Revenue" }, xaxis: { title: { text: "Month" } } };
        await mount(Chart, { id: "revenue", data: DATA, layout });
        await drawn();

        const draw = lastDraw();
        expect(draw.element).toBe(plotElement("revenue"));
        expect(draw.data).toEqual(DATA);
        expect(draw.layout.title).toEqual({ text: "Revenue" });
        expect(draw.layout.xaxis).toEqual({ title: { text: "Month" } });

        const theme = draw.layout.template.layout;
        expect(theme.font).toEqual({ family: "Test Sans, sans-serif", size: 12, color: "rgb(17, 34, 51)" });
        expect(theme.paper_bgcolor).toBe("rgba(0, 0, 0, 0)");
        expect(theme.plot_bgcolor).toBe("rgba(0, 0, 0, 0)");
        // The data ink first; the accent, success and info repeat colours already in it.
        expect(theme.colorway).toEqual(["rgb(0, 0, 255)", "rgb(255, 136, 0)", "rgb(0, 170, 0)", "rgb(255, 0, 0)"]);
        expect(theme.xaxis).toMatchObject({
            gridcolor: "rgb(170, 187, 204)",
            linecolor: "rgb(119, 136, 153)",
            tickfont: { color: "rgb(68, 85, 102)" }
        });
        expect(theme.yaxis).toEqual(theme.xaxis);
        expect(theme.modebar).toEqual({ bgcolor: "rgba(0, 0, 0, 0)", color: "rgb(68, 85, 102)", activecolor: "rgb(0, 0, 255)" });

        expect(draw.config).toEqual({ displaylogo: false, showSendToCloud: false });
        expect(screen.queryByRole("status")).toBeNull();
    });

    it("lets the caller's layout, template and config win over the defaults", async () => {
        const layout = {
            paper_bgcolor: "white",
            colorway: ["#123456"],
            template: { layout: { font: { size: 20 } }, data: { bar: [{ opacity: 0.5 }] } }
        };
        await mount(Chart, { id: "revenue", data: DATA, layout, config: { displaylogo: true, displayModeBar: false } });
        await drawn();

        const draw = lastDraw();
        expect(draw.layout.paper_bgcolor).toBe("white");
        expect(draw.layout.colorway).toEqual(["#123456"]);
        expect(draw.layout.template.data).toEqual({ bar: [{ opacity: 0.5 }] });
        expect(draw.layout.template.layout.font).toEqual({ family: "Test Sans, sans-serif", size: 20, color: "rgb(17, 34, 51)" });
        expect(draw.config).toEqual({ displaylogo: true, showSendToCloud: false, displayModeBar: false });
    });

    it("leaves the theme out when the layout turns the template off", async () => {
        await mount(Chart, { id: "revenue", data: DATA, layout: { template: null } });
        await drawn();

        expect(lastDraw().layout).toEqual({ template: null });
    });

    it("leaves out what the theme does not define, keeping Plotly's own default", async () => {
        document.documentElement.removeAttribute("style");
        await mount(Chart, { id: "revenue", data: DATA });
        await drawn();

        const theme = lastDraw().layout.template.layout;
        expect(theme.font).toBeUndefined();
        expect(theme.colorway).toBeUndefined();
        expect(theme.xaxis).toEqual({ automargin: true });
        expect(theme.paper_bgcolor).toBe("rgba(0, 0, 0, 0)");
    });

    it("hands Plotly copies, so what Plotly writes never reaches the model", async () => {
        plotly.react.mockImplementationOnce(async (_element, data: any[], layout: any) => {
            data[0].uid = "plotly-uid";
            data[0].y.push(99);
            layout.xaxis = { range: [0, 1], autorange: false };
        });
        const { model } = await mount(Chart, { id: "revenue", data: DATA, layout: { title: { text: "Revenue" } } });
        await drawn();

        expect(model.data[0].uid).toBeUndefined();
        expect(model.data[0].y).toEqual([3, 5]);
        expect(model.layout).toEqual({ title: { text: "Revenue" } });
        expect(plotly.react).toHaveBeenCalledOnce();
    });

    it("draws again when the data, the layout or the config is assigned", async () => {
        const { model } = await mount(Chart, { id: "revenue", data: DATA });
        await drawn();

        model.data = [{ type: "scatter", x: [1, 2], y: [4, 1] }];
        await drawn(2);
        expect(lastDraw().data).toEqual([{ type: "scatter", x: [1, 2], y: [4, 1] }]);

        model.layout = { showlegend: false };
        await drawn(3);
        expect(lastDraw().layout.showlegend).toBe(false);

        model.config = { staticPlot: true };
        await drawn(4);
        expect(lastDraw().config).toEqual({ displaylogo: false, showSendToCloud: false, staticPlot: true });
        expect(lastDraw().element).toBe(plotElement("revenue"));
    });

    it("follows a figure passed in JSX as it changes", async () => {
        const { update } = await mount(Chart, { id: "revenue", data: DATA });
        await drawn();

        await update({ id: "revenue", data: [{ type: "pie", labels: ["A", "B"], values: [1, 2] }] });
        await drawn(2);

        expect(lastDraw().data).toEqual([{ type: "pie", labels: ["A", "B"], values: [1, 2] }]);
    });

    it("draws again on redraw() after the figure changed in place", async () => {
        const { model } = await mount(Chart, { id: "revenue", data: [{ type: "bar", x: ["Jan"], y: [3] }] });
        await drawn();

        (model.data[0].y as number[]).push(4);
        (model.data[0].x as string[]).push("Feb");
        await model.redraw();

        expect(plotly.react).toHaveBeenCalledTimes(2);
        expect(lastDraw().data).toEqual([{ type: "bar", x: ["Jan", "Feb"], y: [3, 4] }]);
    });

    it("draws again in the new theme's colours when <html data-theme> changes", async () => {
        await mount(Chart, { id: "revenue", data: DATA });
        await drawn();

        setTokens({ "--ueca-ink": "#ffffff", "--ueca-chart-grid": "#202020" });
        document.documentElement.setAttribute("data-theme", "ueca-dark");
        await drawn(2);

        const theme = lastDraw().layout.template.layout;
        expect(theme.font.color).toBe("rgb(255, 255, 255)");
        expect(theme.xaxis.gridcolor).toBe("rgb(32, 32, 32)");
    });

    describe("a click on a point", () => {
        it("reports the point with its trace's name and its customdata", async () => {
            const onPointClick = vi.fn();
            const { model } = await mount(Chart, { id: "revenue", data: DATA, onPointClick });
            await drawn();

            plotElement("revenue").handlers.plotly_click({
                points: [
                    { x: "Feb", y: 5, curveNumber: 0, pointNumber: 1, customdata: { id: 7 }, data: { name: "Revenue" } },
                    { x: "Feb", y: 2, curveNumber: 1, pointNumber: 1, data: { name: "Cost" } }
                ]
            });

            expect(onPointClick).toHaveBeenCalledOnce();
            expect(onPointClick.mock.calls[0][0]).toStrictEqual({
                x: "Feb", y: 5, curveNumber: 0, pointNumber: 1, traceName: "Revenue", customdata: { id: 7 }
            });
            expect(onPointClick.mock.calls[0][1]).toBe(model);
        });

        it("reports a pie slice's label and value", async () => {
            const onPointClick = vi.fn();
            await mount(Chart, { id: "share", data: [{ type: "pie", labels: ["A", "B"], values: [1, 2] }], onPointClick });
            await drawn();

            plotElement("share").handlers.plotly_click({
                points: [{ label: "B", value: 2, curveNumber: 0, pointNumber: 1, data: {} }]
            });

            expect(onPointClick.mock.calls[0][0]).toStrictEqual({
                x: undefined, y: undefined, label: "B", value: 2, curveNumber: 0, pointNumber: 1,
                traceName: undefined, customdata: undefined
            });
        });

        it("reports nothing when no point is under it", async () => {
            const onPointClick = vi.fn();
            await mount(Chart, { id: "revenue", data: DATA, onPointClick });
            await drawn();

            plotElement("revenue").handlers.plotly_click({ points: [] });

            expect(onPointClick).not.toHaveBeenCalled();
        });

        it("binds its handler once, however often the figure is drawn", async () => {
            const onPointClick = vi.fn();
            const { model } = await mount(Chart, { id: "revenue", data: DATA, onPointClick });
            await drawn();
            const handler = plotElement("revenue").handlers.plotly_click;

            model.data = [{ type: "bar", x: ["Mar"], y: [1] }];
            await drawn(2);

            expect(plotElement("revenue").handlers.plotly_click).toBe(handler);
        });
    });

    describe("its size", () => {
        it("fits the plot to the element whenever the element is resized", async () => {
            await mount(Chart, { id: "revenue", data: DATA });
            await drawn();
            const plot = plotElement("revenue");
            Object.defineProperty(plot, "clientWidth", { configurable: true, value: 480 });
            Object.defineProperty(plot, "clientHeight", { configurable: true, value: 320 });

            ResizeObserverStub.trigger(plot);

            expect(plotly.Plots.resize).toHaveBeenCalledExactlyOnceWith(plot);
        });

        it("leaves a hidden chart alone until it has a size again", async () => {
            await mount(Chart, { id: "revenue", data: DATA });
            await drawn();

            ResizeObserverStub.trigger(plotElement("revenue"));

            expect(plotly.Plots.resize).not.toHaveBeenCalled();
        });

        it("is 320 pixels high unless told otherwise", async () => {
            await mount(Chart, { id: "revenue", data: DATA });

            expect(document.getElementById("revenue").style.height).toBe("320px");
        });

        it("takes the height it is given", async () => {
            const { model } = await mount(Chart, { id: "revenue", data: DATA, height: 240 });
            expect(document.getElementById("revenue").style.height).toBe("240px");

            model.height = "fill";
            await settle();

            const root = document.getElementById("revenue");
            expect(root.style.height).toBe("");
            expect(root).toHaveClass("ueca-chart", "ueca-chart-fill");
        });
    });

    it("is a figure named for assistive technology", async () => {
        await mount(Chart, { id: "revenue", data: DATA, ariaLabel: "Revenue by month" });
        await drawn();

        const figure = screen.getByRole("figure", { name: "Revenue by month" });
        expect(figure).toHaveAttribute("id", "revenue");
        expect(figure).toHaveAttribute("aria-busy", "false");
    });

    it("purges the plot and lets go of its observers when it unmounts", async () => {
        const { unmount } = await mount(Chart, { id: "revenue", data: DATA });
        await drawn();
        const plot = plotElement("revenue");
        expect(ResizeObserverStub.instances.size).toBe(1);

        unmount();
        await settle();

        expect(plotly.purge).toHaveBeenCalledExactlyOnceWith(plot);
        expect(ResizeObserverStub.instances.size).toBe(0);

        document.documentElement.setAttribute("data-theme", "ueca-dark");
        await settle();
        expect(plotly.react).toHaveBeenCalledOnce();
    });

    // Plotly's click callback awaits nothing, so asyncSafe carries the owner's onPointClick: one that
    // fails reaches the app (App.UnhandledException), and the callback stops there. Called bare, an async
    // one failed as an unhandled rejection.
    describe("events that fail", () => {
        it("reports an onPointClick that fails to the app", async () => {
            const error = new Error("refused");
            const bus = await stubMessages({ "App.UnhandledException": vi.fn(async (_error: Error) => { }) });
            await mount(Chart, { id: "revenue", data: DATA, onPointClick: () => { throw error; } });
            await drawn();

            expect(() => plotElement("revenue").handlers.plotly_click({
                points: [{ x: "Feb", y: 5, curveNumber: 0, pointNumber: 1, data: { name: "Revenue" } }]
            })).toThrow(AbortExecutionException);
            await settle();

            expect(bus["App.UnhandledException"]).toHaveBeenCalledOnce();
            expect(bus["App.UnhandledException"].mock.calls[0][0]).toBe(error);
        });
    });
});
