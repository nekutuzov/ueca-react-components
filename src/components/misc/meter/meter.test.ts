import { describe, expect, it } from "vitest";
import { Meter, MeterParams } from "ueca-react-components";
import { act } from "@testing-library/react";
import { mount as mountUeca, MountResult, settle } from "ueca-react-components/testing";

// A measurement against its limit. The only arithmetic is the clamp, and it is load-bearing: a
// server reporting 104% of a quota, or a negative delta, would otherwise paint a fill wider than
// its track and spill out of the card.

let meter: MountResult<typeof Meter>;

async function run(action: () => void | Promise<void>): Promise<void> {
    await act(async () => { await action(); });
    await settle();
}

async function mount(params?: MeterParams): Promise<HTMLElement> {
    meter = await mountUeca(Meter, params);
    return meter.container.querySelector(".ueca-meter") as HTMLElement;
}

function fill(): HTMLElement {
    return meter.container.querySelector(".ueca-meter-fill") as HTMLElement;
}

describe("the fill", () => {
    it("is the value as a percentage of the track", async () => {
        await mount({ value: 62.5 });

        expect(fill().style.width).toBe("62.5%");
    });

    it("never overflows the track, whatever the server reports", async () => {
        const root = await mount({ value: 140 });

        expect(fill().style.width).toBe("100%");
        expect(root.getAttribute("aria-valuenow")).toBe("100");
    });

    it("never goes negative", async () => {
        await mount({ value: -20 });

        expect(fill().style.width).toBe("0%");
    });

    it("reads as empty when there is no value yet", async () => {
        const root = await mount();

        expect(fill().style.width).toBe("0%");
        expect(root.getAttribute("aria-valuenow")).toBe("0");
    });
});

describe("what a screen reader gets", () => {
    it("is a meter with its range and a rounded current value", async () => {
        const root = await mount({ value: 62.4, ariaLabel: "Disk D: in use" });

        expect(root.getAttribute("role")).toBe("meter");
        expect(root.getAttribute("aria-valuemin")).toBe("0");
        expect(root.getAttribute("aria-valuemax")).toBe("100");
        expect(root.getAttribute("aria-valuenow")).toBe("62");
        expect(root.getAttribute("aria-label")).toBe("Disk D: in use");
    });

    it("carries severity as a class, so the colour is never the only signal", async () => {
        const root = await mount({ value: 95, intent: "error" });

        expect(root.className).toContain("ueca-meter-error");
    });

    it("re-renders on a new value", async () => {
        await mount({ value: 10 });

        await run(() => {
            meter.model.value = 80;
        });

        expect(fill().style.width).toBe("80%");
    });
});
