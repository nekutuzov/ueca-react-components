import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, within } from "@testing-library/react";
import { AppAlertManager, appMessageBus } from "ueca-react-components";
import { mount, settle } from "ueca-react-components/testing";

function container() {
    return document.getElementById("alerts");
}

// The toasts in stacking order, as their Alert elements.
function alertElements() {
    return Array.from(container().querySelectorAll<HTMLElement>(".ueca-alert"));
}

// The toasts' messages in stacking order. An alert's own text starts with its severity word.
function alertMessages(): string[] {
    return alertElements().map((a) => a.querySelector(".ueca-alert-message").textContent);
}

// snackbar.css, read from disk because Vitest empties every CSS import. The test tsconfig carries no
// Node typings, so the little of the API used is typed here.
declare const process: {
    getBuiltinModule(id: "node:fs"): { readFileSync(path: string, encoding: "utf8"): string };
    getBuiltinModule(id: "node:module"): { createRequire(url: string): { resolve(id: string): string } };
};

// The package's Snackbar, the one the alert manager renders, found by the package's name: this
// repository here, the installed package in an app that ejected this folder.
function snackbarCss(): string {
    const manifest = process.getBuiltinModule("node:module").createRequire(import.meta.url).resolve("ueca-react-components/package.json");
    return process.getBuiltinModule("node:fs").readFileSync(`${manifest.replace(/package\.json$/, "")}src/components/flyouts/snackbar/snackbar.css`, "utf8");
}

function snackbarOf(text: string) {
    return screen.getByText(text).closest<HTMLElement>(".ueca-snackbar");
}

describe("AppAlertManager", () => {
    it.each([
        ["Alert.Success", "success"],
        ["Alert.Information", "info"],
        ["Alert.Warning", "warning"],
        ["Alert.Error", "error"]
    ] as const)("%s shows a %s toast with the message", async (message, severity) => {
        await mount(AppAlertManager, { id: "alerts" });

        await act(async () => { await appMessageBus.unicast(message, { message: "Something happened" }); });

        const alert = screen.getByText("Something happened").closest(".ueca-alert");
        expect(alert).toHaveClass("ueca-alert-filled", `ueca-alert-${severity}`);
        // Rendered inline in the manager's own stack rather than portalled to a screen corner.
        expect(snackbarOf("Something happened")).toHaveClass("ueca-snackbar-relative");
        expect(container()).toContainElement(alert as HTMLElement);
    });

    it("renders a message given as JSX", async () => {
        await mount(AppAlertManager, { id: "alerts" });

        await act(async () => { await appMessageBus.unicast("Alert.Success", { message: <b data-testid="rich">Saved</b> }); });

        expect(within(container()).getByTestId("rich")).toHaveTextContent("Saved");
    });

    // A screen reader announces what is added to a live region it already knows; a region that
    // arrives with its content goes unheard. So the stack is that region from the start, and each
    // toast is added to it.
    describe("announcement", () => {
        it("is a polite live region before any alert arrives", async () => {
            await mount(AppAlertManager, { id: "alerts" });

            expect(screen.getByRole("status")).toBe(container());
            expect(container()).toHaveAttribute("aria-live", "polite");
            expect(container()).toBeEmptyDOMElement();
        });

        // Atomic, every arrival would read the whole stack out again.
        it("adds each toast to that same region, to be read on its own", async () => {
            await mount(AppAlertManager, { id: "alerts" });
            const region = container();

            await act(async () => {
                await appMessageBus.unicast("Alert.Information", { message: "first" });
                await appMessageBus.unicast("Alert.Success", { message: "second" });
            });

            expect(container()).toBe(region);
            expect(region).toHaveAttribute("aria-atomic", "false");
            expect(region).toContainElement(snackbarOf("first"));
            expect(region).toContainElement(snackbarOf("second"));
        });

        it.each([
            ["Alert.Success", "status"],
            ["Alert.Information", "status"],
            ["Alert.Warning", "status"],
            ["Alert.Error", "alert"]
        ] as const)("announces %s as a %s", async (message, role) => {
            await mount(AppAlertManager, { id: "alerts" });

            await act(async () => { await appMessageBus.unicast(message, { message: "Something happened" }); });

            expect(snackbarOf("Something happened")).toHaveAttribute("role", role);
        });

        // The colour and the icon say "error" to the eye alone.
        it("speaks a toast's severity before its message, in the words of its labels", async () => {
            const { model } = await mount(AppAlertManager, { id: "alerts" });

            await act(async () => { await appMessageBus.unicast("Alert.Error", { message: "Upload failed" }); });
            expect(screen.getByRole("alert")).toHaveTextContent("Error: Upload failed");

            model.labels = { error: "Erreur" };
            await settle();

            expect(screen.getByRole("alert")).toHaveTextContent("Erreur: Upload failed");
        });
    });

    describe("position", () => {
        it("stacks at the top right by default", async () => {
            await mount(AppAlertManager, { id: "alerts" });

            expect(container()).toHaveStyle({
                position: "fixed", display: "flex", flexDirection: "column", gap: "8px", zIndex: "1400",
                top: "24px", right: "24px", alignItems: "flex-end"
            });
            expect(container().style.bottom).toBe("");
            expect(container().style.left).toBe("");
        });

        it.each([
            ["top", "left", { top: "24px", left: "24px", alignItems: "flex-start" }],
            ["top", "right", { top: "24px", right: "24px", alignItems: "flex-end" }],
            ["bottom", "left", { bottom: "24px", left: "24px", alignItems: "flex-start" }],
            ["bottom", "right", { bottom: "24px", right: "24px", alignItems: "flex-end" }]
        ] as const)("anchors %s %s", async (vertical, horizontal, expected) => {
            await mount(AppAlertManager, { id: "alerts", anchorOrigin: { vertical, horizontal } });

            expect(container()).toHaveStyle(expected);
            expect(container().style.transform).toBe("");
            expect(container().style[vertical === "top" ? "bottom" : "top"]).toBe("");
            expect(container().style[horizontal === "left" ? "right" : "left"]).toBe("");
        });

        it.each(["top", "bottom"] as const)("centres horizontally at the %s", async (vertical) => {
            await mount(AppAlertManager, { id: "alerts", anchorOrigin: { vertical, horizontal: "center" } });

            expect(container()).toHaveStyle({ [vertical]: "24px", left: "50%", transform: "translateX(-50%)", alignItems: "center" });
            expect(container().style.right).toBe("");
        });

        it("moves when anchorOrigin is reassigned", async () => {
            const { model } = await mount(AppAlertManager, { id: "alerts" });

            model.anchorOrigin = { vertical: "bottom", horizontal: "left" };
            await settle();

            expect(container()).toHaveStyle({ bottom: "24px", left: "24px" });
            expect(container().style.top).toBe("");
        });
    });

    describe("stack", () => {
        // The newest nearest the edge the stack hangs from: at the default top anchor, on top. It came
        // in under the older ones, away from where the eye was.
        it("stacks alerts newest first at a top anchor, under increasing ids", async () => {
            await mount(AppAlertManager, { id: "alerts" });

            await act(async () => {
                await appMessageBus.unicast("Alert.Information", { message: "first" });
                await appMessageBus.unicast("Alert.Warning", { message: "second" });
                await appMessageBus.unicast("Alert.Error", { message: "third" });
            });

            expect(alertMessages()).toEqual(["third", "second", "first"]);
            expect(snackbarOf("first").id).toBe("alerts.alert1.snackbar");
            expect(snackbarOf("third").id).toBe("alerts.alert3.snackbar");
        });

        it("removes an alert when it is closed and keeps the others", async () => {
            const { model } = await mount(AppAlertManager, { id: "alerts" });
            await act(async () => {
                model.addAlert("first", "info");
                model.addAlert("second", "success");
            });

            fireEvent.click(within(screen.getByText("first").closest(".ueca-alert")).getByRole("button", { name: "Close" }));
            await settle();

            expect(screen.queryByText("first")).toBeNull();
            expect(alertMessages()).toEqual(["second"]);
            expect(model._alerts.map((a) => a.message)).toEqual(["second"]);
        });

        // Positions double as ids and React keys, so a new alert numbers on from the LAST one
        // still showing; an id still in use is never handed out twice.
        it("numbers a new alert after the last one still showing", async () => {
            const { model } = await mount(AppAlertManager, { id: "alerts" });
            await act(async () => {
                model.addAlert("first", "info");
                model.addAlert("second", "info");
            });
            fireEvent.click(within(screen.getByText("first").closest(".ueca-alert")).getByRole("button", { name: "Close" }));
            await settle();

            await act(async () => { model.addAlert("third", "info"); });

            expect(model._alerts.map((a) => a.position)).toEqual([2, 3]);
            expect(snackbarOf("third").id).toBe("alerts.alert3.snackbar");
            expect(alertMessages()).toEqual(["third", "second"]);
        });

        it("stacks alerts in arrival order at a bottom anchor, the newest at the bottom", async () => {
            await mount(AppAlertManager, { id: "alerts", anchorOrigin: { vertical: "bottom", horizontal: "right" } });

            await act(async () => {
                await appMessageBus.unicast("Alert.Information", { message: "first" });
                await appMessageBus.unicast("Alert.Warning", { message: "second" });
            });

            expect(alertMessages()).toEqual(["first", "second"]);
        });

        // Every stacked toast slid in from the right, a sideways swoop at a centred or a left anchor.
        it.each([
            ["top", "right", "right"],
            ["top", "center", "top"],
            ["bottom", "center", "bottom"],
            ["bottom", "left", "left"]
        ] as const)("brings a toast in at a %s %s anchor from the %s", async (vertical, horizontal, edge) => {
            await mount(AppAlertManager, { id: "alerts", anchorOrigin: { vertical, horizontal } });

            expect(container()).toHaveAttribute("data-enter-from", edge);
        });

        it("has an entrance for each edge a stack names", () => {
            const css = snackbarCss();

            for (const [edge, keyframes] of [["top", "snackbarInFromTop"], ["bottom", "snackbarInFromBelow"], ["left", "slideInFromLeft"]]) {
                expect(css).toMatch(new RegExp(`\\[data-enter-from="${edge}"\\] \\.ueca-snackbar-relative\\.ueca-snackbar-transition \\{\\s*animation: ${keyframes} `));
            }
            expect(css).toContain("@keyframes snackbarInFromTop");
            expect(css).toContain("@keyframes snackbarInFromBelow");
        });

        it("starts numbering from 1 again once the stack has emptied", async () => {
            const { model } = await mount(AppAlertManager, { id: "alerts" });
            await act(async () => { model.addAlert("first", "info"); });
            fireEvent.click(screen.getByRole("button", { name: "Close" }));
            await settle();

            await act(async () => { model.addAlert("again", "info"); });

            expect(model._alerts.map((a) => a.position)).toEqual([1]);
        });

        // Only an arriving toast animates in; the ones already showing must not replay their
        // entrance every time another alert joins the stack.
        it("animates only the alert that has just arrived", async () => {
            await mount(AppAlertManager, { id: "alerts" });

            await act(async () => { await appMessageBus.unicast("Alert.Information", { message: "first" }); });
            expect(snackbarOf("first")).toHaveClass("ueca-snackbar-transition");

            await act(async () => { await appMessageBus.unicast("Alert.Information", { message: "second" }); });
            expect(snackbarOf("first")).not.toHaveClass("ueca-snackbar-transition");
            expect(snackbarOf("second")).toHaveClass("ueca-snackbar-transition");
        });

        it("drops an alert from the stack when it auto-hides", async () => {
            const { model } = await mount(AppAlertManager, { id: "alerts" });
            vi.useFakeTimers();

            await act(async () => { model.addAlert("fleeting", "success"); });
            await act(async () => { await vi.advanceTimersByTimeAsync(3900); });
            expect(screen.getByText("fleeting")).toBeInTheDocument();

            await act(async () => { await vi.advanceTimersByTimeAsync(200); });
            expect(screen.queryByText("fleeting")).toBeNull();
            expect(model._alerts).toEqual([]);
        });

        // Regression: an alert closed and replaced within four seconds hands its id — and so its
        // cached toast model — to the next one, and the first alert's timer used to close the second
        // early. Copying code twice in the Playground did exactly this.
        it("gives an alert shown under a reused id its full four seconds", async () => {
            const { model } = await mount(AppAlertManager, { id: "alerts" });
            vi.useFakeTimers();

            await act(async () => { model.addAlert("first", "success"); });
            await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
            fireEvent.click(screen.getByRole("button", { name: "Close" }));
            await act(async () => { await vi.advanceTimersByTimeAsync(0); });
            await act(async () => { model.addAlert("second", "success"); });
            expect(snackbarOf("second").id).toBe("alerts.alert1.snackbar");

            // Four and a half seconds after the first alert opened, three and a half after the second.
            await act(async () => { await vi.advanceTimersByTimeAsync(3500); });
            expect(screen.getByText("second")).toBeInTheDocument();

            await act(async () => { await vi.advanceTimersByTimeAsync(600); });
            expect(screen.queryByText("second")).toBeNull();
        });
    });
});
