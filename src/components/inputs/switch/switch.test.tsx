import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Switch, AbortExecutionException } from "ueca-react-components";
import { mount, settle, stubMessages, takeUecaErrors } from "ueca-react-components/testing";

function toggle(): HTMLInputElement {
    return screen.getByRole("switch");
}

// The <label> that wraps the input carries the control's classes and colour.
function frameOf(id: string): HTMLElement {
    return document.getElementById(id).querySelector("label");
}

describe("Switch", () => {
    it("renders an off, enabled, medium switch in the theme accent by default", async () => {
        await mount(Switch, { id: "refresh" });

        const frame = frameOf("refresh");
        expect(frame).toHaveClass("ueca-switch", "ueca-switch-medium");
        expect(frame).not.toHaveClass("ueca-switch-disabled");
        expect(frame.style.getPropertyValue("--ueca-switch-color")).toBe("var(--ueca-accent)");
        expect(frame.querySelector(".ueca-switch-track > .ueca-switch-thumb")).not.toBeNull();
        expect(frame.querySelector(".ueca-switch-label")).toBeNull();

        expect(toggle()).toHaveAttribute("type", "checkbox");
        expect(toggle()).not.toBeChecked();
        expect(toggle()).toBeEnabled();
        expect(document.querySelector(".ueca-switch-helper-text")).toBeNull();
    });

    // The label wraps the input, so the switch is named by it.
    it("is a switch named by its label", async () => {
        await mount(Switch, { id: "refresh", labelView: "Auto-refresh", checked: true });

        expect(screen.getByRole("switch", { name: "Auto-refresh" })).toBeChecked();
    });

    it("takes its name from ariaLabel without a visible label, and the label's with one", async () => {
        const { model } = await mount(Switch, { id: "s", ariaLabel: "Auto-refresh" });

        expect(screen.getByRole("switch", { name: "Auto-refresh" })).toHaveAttribute("aria-label", "Auto-refresh");

        model.labelView = "Refresh every minute";
        await settle();
        expect(screen.getByRole("switch", { name: "Refresh every minute" })).not.toHaveAttribute("aria-label");
    });

    it.each(["small", "large"] as const)("reflects the %s size in its class", async (size) => {
        await mount(Switch, { id: "s", size });

        expect(frameOf("s")).toHaveClass(`ueca-switch-${size}`);
    });

    it("recolours with a palette colour", async () => {
        await mount(Switch, { id: "s", color: "warning.main" });

        expect(frameOf("s").style.getPropertyValue("--ueca-switch-color")).toBe("var(--ueca-warning)");
    });

    it("toggles on a click on the switch or its label, raising onChange with the new state and the model", async () => {
        const onChange = vi.fn();
        const { model } = await mount(Switch, { id: "s", labelView: "Maintenance mode", onChange });

        await userEvent.click(toggle());
        expect(model.checked).toBe(true);
        expect(onChange).toHaveBeenLastCalledWith(true, model);

        await userEvent.click(screen.getByText("Maintenance mode"));
        expect(model.checked).toBe(false);
        expect(onChange).toHaveBeenLastCalledWith(false, model);
    });

    it("toggles with Space from the keyboard", async () => {
        const { model } = await mount(Switch, { id: "s", labelView: "Maintenance mode" });

        await userEvent.tab();
        await userEvent.keyboard(" ");

        expect(model.checked).toBe(true);
    });

    it("reflects checked assigned at runtime without raising onChange", async () => {
        const onChange = vi.fn();
        const { model } = await mount(Switch, { id: "s", onChange });

        model.checked = true;
        await settle();

        expect(toggle()).toBeChecked();
        expect(onChange).not.toHaveBeenCalled();
    });

    // Regression: the input rendered checked={model.checked} as it was, so an unset value — a binding
    // to a record field not loaded yet, or sent as null — made it an UNCONTROLLED checkbox. React
    // warned, and the switch kept showing its last state, although a Switch has no unset state to show.
    it.each([undefined, null])("shows a checked value that becomes %s as off", async (unset) => {
        const { model } = await mount(Switch, { id: "s", checked: true });

        model.checked = unset;
        await settle();

        expect(toggle()).not.toBeChecked();
    });

    it("cannot be toggled while disabled", async () => {
        const onChange = vi.fn();
        const { model } = await mount(Switch, { id: "s", labelView: "Licensed feature", disabled: true, onChange });

        expect(frameOf("s")).toHaveClass("ueca-switch-disabled");
        expect(toggle()).toBeDisabled();
        await userEvent.click(screen.getByText("Licensed feature"));

        expect(model.checked).toBe(false);
        expect(onChange).not.toHaveBeenCalled();
    });

    it("shows helper text", async () => {
        const { model } = await mount(Switch, { id: "s", helperTextView: "Applies to new sessions" });
        expect(document.querySelector(".ueca-switch-helper-text")).toHaveTextContent("Applies to new sessions");

        model.helperTextView = undefined;
        await settle();

        expect(document.querySelector(".ueca-switch-helper-text")).toBeNull();
    });
});

// Read-only is not disabled: the value shows in full and the control keeps its place in the tab order,
// but neither a click nor Space changes it. TextField, NumberField and Select had it; this did not.
describe("Switch read-only", () => {
    it.each([true, false])("keeps its value (%s) whatever a click or Space does", async (checked) => {
        const onChange = vi.fn();
        const { model } = await mount(Switch, { id: "c", labelView: "Archived", checked, readOnly: true, onChange });
        const control = screen.getByRole("switch");

        await userEvent.click(control);
        control.focus();
        await userEvent.keyboard(" ");
        await settle();

        expect(model.checked).toBe(checked);
        expect((control as HTMLInputElement).checked).toBe(checked);
        expect(onChange).not.toHaveBeenCalled();
    });

    it("says so, and stays focusable and enabled", async () => {
        await mount(Switch, { id: "c", labelView: "Archived", readOnly: true });
        const control = screen.getByRole("switch");

        expect(control).toHaveAttribute("aria-readonly", "true");
        expect(control).toBeEnabled();
        expect(document.getElementById("c").firstElementChild).toHaveClass("ueca-switch-readonly");
        control.focus();
        expect(control).toHaveFocus();
    });

    it("changes again once it is no longer read-only", async () => {
        const { model } = await mount(Switch, { id: "c", labelView: "Archived", readOnly: true });

        model.readOnly = false;
        await settle();
        await userEvent.click(screen.getByRole("switch"));

        expect(model.checked).toBe(true);
        expect(screen.getByRole("switch")).not.toHaveAttribute("aria-readonly");
    });
});

// Raised from raw DOM handlers, which nothing awaits, so asyncSafe carries the owner's handler: one
// that fails reaches the app (App.UnhandledException), and the code that raised it stops there (an
// AbortExecutionException, which the app's error handler ignores). Called bare, an async one failed
// as an unhandled rejection.
describe("Switch events that fail", () => {
    it("reports an onChange that fails to the app", async () => {
        const error = new Error("refused");
        const bus = await stubMessages({ "App.UnhandledException": vi.fn(async (_error: Error) => { }) });
        await mount(Switch, { id: "sw", labelView: "Auto-refresh", onChange: () => { throw error; } });

        await userEvent.click(screen.getByRole("switch"));
        await settle();

        expect(bus["App.UnhandledException"]).toHaveBeenCalledOnce();
        expect(bus["App.UnhandledException"].mock.calls[0][0]).toBe(error);
        expect(takeUecaErrors()).toEqual([expect.any(AbortExecutionException)]);
    });
});
