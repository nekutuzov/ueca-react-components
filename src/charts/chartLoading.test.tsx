import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { Chart } from "ueca-react-components/charts";
import { mount } from "ueca-react-components/testing";

// An app without plotly.js-cartesian-dist-min: the import fails, here once the test lets it. A file of
// its own, because a module mock is set up once per file and chart.test.tsx needs Plotly to load.
//
// One chart at a time: while this factory waits, Vitest hands a second, concurrent import the real
// module.
const gate = vi.hoisted(() => {
    let open: () => void;
    const opened = new Promise<void>((resolve) => { open = resolve; });
    return { opened, open: () => open() };
});

vi.mock("plotly.js-cartesian-dist-min", async () => {
    await gate.opened;
    throw new Error("Cannot find package 'plotly.js-cartesian-dist-min'");
});

describe("Chart without Plotly", () => {
    it("shows a loading line while Plotly loads, then says which package it lacks", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => { });
        const data = [{ type: "bar", x: ["Jan"], y: [3] }];

        await mount(Chart, { id: "revenue", data, ariaLabel: "Revenue", labels: { loading: "Chargement" } });
        const revenue = screen.getByRole("figure", { name: "Revenue" });
        expect(revenue).toHaveAttribute("aria-busy", "true");
        expect(within(revenue).getByRole("status")).toHaveTextContent("Chargement");
        expect(within(revenue).getByRole("status")).toHaveClass("ueca-chart-loading");

        gate.open();

        await vi.waitFor(() => expect(revenue).toHaveAttribute("aria-busy", "false"));
        const message = within(revenue).getByRole("status");
        expect(message).toHaveTextContent("The chart cannot be drawn: the plotly.js-cartesian-dist-min package could not be loaded.");
        expect(message).not.toHaveClass("ueca-chart-loading");
        expect(revenue.querySelector(".ueca-chart-plot")).toBeEmptyDOMElement();
        expect(warn).toHaveBeenCalledWith('Chart "revenue": plotly.js-cartesian-dist-min could not be loaded.', expect.any(Error));

        // A chart opened later meets the same failure, in its own words.
        await mount(Chart, { id: "cost", data, ariaLabel: "Cost", labels: { missing: "Pas de graphique" } });
        const cost = screen.getByRole("figure", { name: "Cost" });
        await vi.waitFor(() => expect(cost).toHaveAttribute("aria-busy", "false"));
        expect(within(cost).getByRole("status")).toHaveTextContent("Pas de graphique");
    });
});
