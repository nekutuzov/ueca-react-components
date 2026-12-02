import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { Tab } from "ueca-react-components";
import { mount, settle } from "ueca-react-components/testing";

// Selection by click needs a TabsContainer, so clicks are covered in tabsContainer.test.tsx, as is the
// rest of the tabs pattern: the strip's one Tab stop, aria-controls and the arrow keys.
describe("Tab", () => {
    it("is a tab that submits nothing, and says whether it is selected", async () => {
        const { model } = await mount(Tab, { id: "tab", labelView: "General" });

        const tab = screen.getByRole("tab", { name: "General" });
        expect(tab).toHaveAttribute("type", "button");
        expect(tab).toHaveAttribute("aria-selected", "false");

        model.selected = true;
        await settle();

        expect(tab).toHaveAttribute("aria-selected", "true");
        // No container, so no panel to name.
        expect(tab).not.toHaveAttribute("aria-controls");
    });

    it("stays reachable by Tab outside a container, with no strip to rove along", async () => {
        await mount(Tab, { id: "tab", labelView: "General" });

        expect(screen.getByRole("tab")).toHaveAttribute("tabindex", "0");
    });

    it("renders an enabled tab button with its label and no icon", async () => {
        await mount(Tab, { id: "tab", labelView: "General" });

        const button = screen.getByRole("tab", { name: "General" });
        expect(button).toHaveAttribute("id", "tab");
        expect(button).toHaveAttribute("class", "ueca-tab");
        expect(button).toBeEnabled();
        expect(button.querySelector(".ueca-tab-label")).toHaveTextContent("General");
        expect(button.querySelector(".ueca-tab-icon")).toBeNull();
    });

    it.each(["top", "bottom", "start", "end"] as const)("places the icon %s of the label", async (iconPosition) => {
        await mount(Tab, { id: "tab", labelView: "General", iconView: <i data-testid="icon" />, iconPosition });

        const button = screen.getByRole("tab");
        expect(button).toHaveClass(`ueca-icon-${iconPosition}`);
        expect(button.querySelector(".ueca-tab-icon")).toContainElement(screen.getByTestId("icon"));
    });

    it("puts the icon on top by default", async () => {
        await mount(Tab, { id: "tab", labelView: "General", iconView: <i /> });

        expect(screen.getByRole("tab")).toHaveAttribute("class", "ueca-tab ueca-icon-top");
    });

    it("takes no icon position class without an icon", async () => {
        await mount(Tab, { id: "tab", labelView: "General", iconPosition: "end" });

        expect(screen.getByRole("tab")).toHaveAttribute("class", "ueca-tab");
    });

    it("renders an icon-only tab without a label element", async () => {
        await mount(Tab, { id: "tab", iconView: <i data-testid="icon" /> });

        const button = screen.getByRole("tab");
        expect(button.querySelector(".ueca-tab-label")).toBeNull();
        expect(button).toContainElement(screen.getByTestId("icon"));
    });

    it("reflects selected and wrapped in its classes", async () => {
        const { model } = await mount(Tab, { id: "tab", labelView: "A long label that wraps", wrapped: true });
        expect(screen.getByRole("tab")).toHaveAttribute("class", "ueca-tab ueca-wrapped");

        model.selected = true;
        await settle();
        expect(screen.getByRole("tab")).toHaveAttribute("class", "ueca-tab ueca-selected ueca-wrapped");

        model.selected = false;
        model.wrapped = false;
        await settle();
        expect(screen.getByRole("tab")).toHaveAttribute("class", "ueca-tab");
    });

    it("disables its button", async () => {
        const { model } = await mount(Tab, { id: "tab", labelView: "General", disabled: true });
        expect(screen.getByRole("tab")).toBeDisabled();

        model.disabled = false;
        await settle();

        expect(screen.getByRole("tab")).toBeEnabled();
    });

    it("renders nothing while invisible and comes back when made visible", async () => {
        const { model } = await mount(Tab, { id: "tab", labelView: "General", visible: false });
        expect(screen.queryByRole("tab")).toBeNull();

        model.visible = true;
        await settle();

        expect(screen.getByRole("tab", { name: "General" })).toBeInTheDocument();
    });

    it("shows a failed validation as invalid until the errors are reset", async () => {
        const { model } = await mount(Tab, { id: "tab", labelView: "General", onValidate: async () => "Name is required" });
        expect(model.isValid()).toBe(true);

        await model.validate();
        await settle();
        expect(model.getValidationError()).toBe("Name is required");
        expect(screen.getByRole("tab")).toHaveClass("ueca-invalid");

        model.resetValidationErrors();
        await settle();
        expect(screen.getByRole("tab")).not.toHaveClass("ueca-invalid");
    });

    it("identifies itself by tabId, falling back to its id", async () => {
        const { model } = await mount(Tab, { id: "tab", labelView: "General" });
        expect(model.getTabId()).toBe("tab");

        model.tabId = "general";

        expect(model.getTabId()).toBe("general");
    });
});
