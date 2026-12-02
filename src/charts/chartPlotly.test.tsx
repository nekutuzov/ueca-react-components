import { afterEach, describe, expect, it, vi } from "vitest";
import { Chart } from "ueca-react-components/charts";
import { mount, ResizeObserverStub, settle } from "ueca-react-components/testing";

// The real plotly.js-cartesian-dist-min, unmocked: proves that the few functions the chart calls are
// there and take what it hands them. jsdom measures nothing, so the test checks what Plotly records,
// not what it draws.
type PlottedElement = HTMLDivElement & {
    data?: { type?: string }[];
    layout?: Record<string, any>;
    _fullLayout?: Record<string, any>;
    on?: unknown;
};

function plotElement(id: string): PlottedElement {
    return document.getElementById(id).querySelector(".ueca-chart-plot");
}

describe("Chart with the real Plotly", () => {
    afterEach(() => {
        document.documentElement.removeAttribute("style");
    });

    it("draws with the theme, keeps Plotly's writes off the model, redraws, fits and purges", async () => {
        document.documentElement.style.setProperty("--ueca-ink", "#112233");
        const { model, unmount } = await mount(Chart, {
            id: "revenue",
            data: [{ type: "bar", name: "Revenue", x: ["Jan", "Feb"], y: [3, 5] }],
            layout: { title: { text: "Revenue" } }
        });
        const plot = plotElement("revenue");
        await vi.waitFor(() => expect(plot._fullLayout).toBeDefined(), { timeout: 5000 });
        await settle();

        expect(plot.querySelector("svg.main-svg")).not.toBeNull();
        expect(typeof plot.on).toBe("function");
        expect(plot._fullLayout.paper_bgcolor).toBe("rgba(0, 0, 0, 0)");
        expect(plot._fullLayout.font.color).toBe("rgb(17, 34, 51)");
        expect(plot._fullLayout.title.text).toBe("Revenue");
        // Plotly writes the axes it autoscaled back into the layout it was given: its copy, not the model's.
        expect(plot.layout.xaxis.range).toHaveLength(2);
        expect(model.layout).toEqual({ title: { text: "Revenue" } });

        model.data = [{ type: "scatter", mode: "lines", x: [1, 2, 3], y: [2, 1, 3] }];
        await vi.waitFor(() => expect(plot.data[0].type).toBe("scatter"));

        Object.defineProperty(plot, "clientWidth", { configurable: true, value: 480 });
        Object.defineProperty(plot, "clientHeight", { configurable: true, value: 320 });
        ResizeObserverStub.trigger(plot);
        await settle(50);

        unmount();
        await settle();
        expect(plot._fullLayout).toBeUndefined();
    });
});
