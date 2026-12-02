import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Alert, SeverityIcon } from "ueca-react-components";
import { mount, settle } from "ueca-react-components/testing";

function alert(): HTMLElement {
    return document.getElementById("alert");
}

// The glyph a SeverityIcon draws on its own for the same severity.
async function referenceGlyph(severity: "success" | "info" | "warning" | "error"): Promise<string> {
    await mount(SeverityIcon, { id: `ref-${severity}`, severity });
    return document.getElementById(`ref-${severity}`).querySelector("svg").outerHTML;
}

// Stylesheets are read from disk because Vitest empties every CSS import. The test tsconfig carries no
// Node typings, so the one Node API used is typed here.
declare const process: { getBuiltinModule(id: "node:fs"): { readFileSync(path: string, encoding: "utf8"): string } };

// The declarations of alert.css's rule for exactly this selector, comments dropped.
function ruleDeclarations(selector: string): Record<string, string> {
    const dir = (import.meta as ImportMeta & { dirname: string }).dirname;
    const css = process.getBuiltinModule("node:fs").readFileSync(`${dir}/alert.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const body = css.split("}").map((chunk) => chunk.split("{")).find(([prelude]) => prelude.trim() === selector)?.[1] ?? "";
    return Object.fromEntries(body.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
        const colon = d.indexOf(":");
        return [d.slice(0, colon).trim(), d.slice(colon + 1).trim()];
    }));
}

describe("Alert", () => {
    it("renders a standard info alert with its message and no close button by default", async () => {
        await mount(Alert, { id: "alert", children: "Heads up" });

        expect(alert()).toHaveClass("ueca-alert", "ueca-alert-standard", "ueca-alert-info");
        expect(alert().querySelector(".ueca-alert-message")).toHaveTextContent("Heads up");
        expect(alert().querySelector(".ueca-alert-icon svg")).not.toBeNull();
        expect(alert().querySelector(".ueca-alert-action")).toBeNull();
        expect(within(alert()).queryByRole("button")).toBeNull();
    });

    it.each(["standard", "filled", "outlined"] as const)("reflects the %s variant in its classes", async (variant) => {
        await mount(Alert, { id: "alert", variant, severity: "warning", children: "Hi" });

        expect(alert()).toHaveClass(`ueca-alert-${variant}`, "ueca-alert-warning");
    });

    it.each(["success", "info", "warning", "error"] as const)("wears the %s severity's class and glyph", async (severity) => {
        await mount(Alert, { id: "alert", severity, children: "Hi" });

        expect(alert()).toHaveClass(`ueca-alert-${severity}`);
        expect(alert().querySelector(".ueca-alert-icon svg").outerHTML).toBe(await referenceGlyph(severity));
    });

    // The icon and the colour show the severity to the eye alone, so a screen reader hears it as a
    // word before the message.
    it.each([
        ["success", "Success"],
        ["info", "Information"],
        ["warning", "Warning"],
        ["error", "Error"]
    ] as const)("speaks the %s severity before its message", async (severity, word) => {
        await mount(Alert, { id: "alert", severity, children: "Saved" });

        expect(alert().querySelector(".ueca-alert-icon .ueca-alert-severity")).toHaveTextContent(`${word}:`);
        expect(alert()).toHaveTextContent(`${word}: Saved`);
        expect(alert().querySelector(".ueca-alert-message")).toHaveTextContent(/^Saved$/);
    });

    it("takes its severity words from labels, keeping the English default for any left out", async () => {
        const { model } = await mount(Alert, { id: "alert", severity: "error", children: "Échec", labels: { error: "Erreur" } });
        expect(alert()).toHaveTextContent("Erreur: Échec");

        model.severity = "warning";
        await settle();

        expect(alert()).toHaveTextContent("Warning: Échec");
    });

    // Clipped to nothing, not `display: none` or `visibility: hidden`, which hide it from a screen
    // reader as well.
    it("hides the severity word from the eye only", () => {
        expect(ruleDeclarations(".ueca-alert-severity")).toEqual({
            position: "absolute",
            width: "1px",
            height: "1px",
            margin: "-1px",
            padding: "0",
            border: "0",
            overflow: "hidden",
            "clip-path": "inset(50%)",
            "white-space": "nowrap"
        });
    });

    // The word is absolutely placed, so its containing block has to be the alert. Otherwise it is
    // placed against the page, and an alert down a scrolled panel stretched the document.
    it("is the containing block of its clipped severity word", () => {
        expect(ruleDeclarations(".ueca-alert").position).toBe("relative");
    });

    it("follows runtime changes to its severity, variant and message", async () => {
        const { model } = await mount(Alert, { id: "alert", children: "Loading" });

        model.severity = "error";
        model.variant = "outlined";
        model.children = <strong>Failed</strong>;
        await settle();

        expect(alert()).toHaveClass("ueca-alert-outlined", "ueca-alert-error");
        expect(alert()).not.toHaveClass("ueca-alert-standard", "ueca-alert-info");
        expect(within(alert()).getByText("Failed").tagName).toBe("STRONG");
        expect(alert().querySelector(".ueca-alert-icon svg").outerHTML).toBe(await referenceGlyph("error"));
    });

    it("offers a small close button only when there is an onClose, raising it with its model", async () => {
        const onClose = vi.fn();
        const { model } = await mount(Alert, { id: "alert", children: "Saved", onClose });

        const close = within(alert().querySelector(".ueca-alert-action") as HTMLElement).getByRole("button", { name: "Close" });
        expect(close).toHaveClass("ueca-icon-button-small");

        await userEvent.click(close);

        expect(onClose).toHaveBeenCalledExactlyOnceWith(model);
        // The alert does not dismiss itself — its owner decides.
        expect(screen.getByText("Saved")).toBeInTheDocument();
    });
});
