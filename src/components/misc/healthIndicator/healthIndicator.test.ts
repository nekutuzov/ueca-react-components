import { describe, expect, it } from "vitest";
import { HealthIndicator, HealthIndicatorParams, HealthIndicatorStatus, FaceBlankIcon, FaceFrownIcon, FaceMehIcon, FaceSmileIcon, GlyphProps } from "ueca-react-components";
import { act, render } from "@testing-library/react";
import { mount as mountUeca, MountResult, settle } from "ueca-react-components/testing";

// A state of health as a face beside its word. The word is not decoration: the face and the colour
// both carry the state, and neither is readable without sight of it — so a status that rendered its
// face and no label would be unreadable to a screen reader and to anyone colour-blind.

let indicator: MountResult<typeof HealthIndicator>;

async function run(action: () => void | Promise<void>): Promise<void> {
    await act(async () => { await action(); });
    await settle();
}

async function mount(params?: HealthIndicatorParams): Promise<HTMLElement> {
    indicator = await mountUeca(HealthIndicator, params);
    return indicator.container.querySelector(".ueca-health-indicator") as HTMLElement;
}

function labelText(): string {
    return indicator.container.querySelector(".ueca-health-indicator-label").textContent;
}

// The glyph itself, compared by its drawing: the inside of the face's SVG.
function face(): string {
    return indicator.container.querySelector(".ueca-health-indicator-face svg").innerHTML;
}

function drawing(glyph: (props?: GlyphProps) => React.ReactNode): string {
    const { container, unmount } = render(glyph() as React.ReactElement);
    const html = container.querySelector("svg").innerHTML;
    unmount();
    return html;
}

describe("the word beside the face", () => {
    const words: [HealthIndicatorStatus, string][] = [
        ["ok", "Healthy"],
        ["warning", "Degraded"],
        ["critical", "Critical"],
        ["unknown", "Unknown"]
    ];

    it.each(words)("says %s as %s", async (status, word) => {
        await mount({ status });

        expect(labelText()).toBe(word);
    });

    it("gives way to a caller's own wording", async () => {
        await mount({ status: "warning", labelView: "3 of 14 sites degraded" });

        expect(labelText()).toBe("3 of 14 sites degraded");
    });

    it("takes an app's own word for each status, keeping the defaults it leaves out", async () => {
        await mount({ status: "ok", labels: { ok: "Gesund" } });
        expect(labelText()).toBe("Gesund");

        await run(() => {
            indicator.model.status = "critical";
        });
        expect(labelText()).toBe("Critical");
    });

    it("falls back to Unknown when nothing has been reported yet", async () => {
        await mount();

        expect(labelText()).toBe("Unknown");
    });
});

describe("the rest of the card", () => {
    it("carries the state and the size as classes, so the CSS owns the paint", async () => {
        const root = await mount({ status: "critical", size: "medium" });

        expect(root.className).toContain("ueca-health-indicator-critical");
        expect(root.className).toContain("ueca-health-indicator-medium");
    });

    it("is large unless told otherwise", async () => {
        const root = await mount({ status: "ok" });

        expect(root.className).toContain("ueca-health-indicator-large");
    });

    it("shows detail lines only when there are any", async () => {
        await mount({ status: "ok" });
        expect(indicator.container.querySelector(".ueca-health-indicator-detail")).toBeNull();

        await run(() => {
            indicator.model.detailView = "Checked a minute ago";
        });

        expect(indicator.container.querySelector(".ueca-health-indicator-detail").textContent).toBe("Checked a minute ago");
    });

    it("changes the face's SHAPE with the state, not only its colour", async () => {
        // A smile, a flat mouth, a frown, or no mouth at all. Swapping only the colour would leave the
        // state unreadable without it.
        await mount({ status: "ok" });
        expect(face()).toBe(drawing(FaceSmileIcon));

        await run(() => {
            indicator.model.status = "critical";
        });
        expect(face()).toBe(drawing(FaceFrownIcon));

        await run(() => {
            indicator.model.status = "warning";
        });
        expect(face()).toBe(drawing(FaceMehIcon));

        await run(() => {
            indicator.model.status = "unknown";
        });
        expect(face()).toBe(drawing(FaceBlankIcon));
    });
});
