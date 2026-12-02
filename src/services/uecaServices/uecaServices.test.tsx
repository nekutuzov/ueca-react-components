import { describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";
import { AbortExecutionException, appMessageBus, UecaServices } from "ueca-react-components";
import { mount, settle } from "ueca-react-components/testing";

// The exception dialog: its title and message, once it is showing.
function dialog() {
    const element = document.getElementById("services.dialogManager.activeDialog.dialog");
    return element && {
        title: element.querySelector(".ueca-alert-dialog-title").textContent,
        message: element.querySelector(".ueca-dialog-content-text").textContent
    };
}

describe("UecaServices", () => {
    it("renders the dialogs, toasts and tooltip its services are asked for", async () => {
        await mount(UecaServices, { id: "services" });

        void appMessageBus.unicast("Dialog.Information", { title: "Note", message: "Dialog body" });
        await act(async () => {
            await appMessageBus.unicast("Alert.Success", { message: "Toast body" });
            await appMessageBus.unicast("App.Tooltip.Show", { token: "t", anchor: { top: 10, left: 10, width: 10, height: 10 }, contentView: "Tooltip body", delay: 0 });
        });
        await settle();

        const root = document.getElementById("services");
        expect(dialog()).toEqual({ title: "Note", message: "Dialog body" });
        expect(document.getElementById("services.alertManager")).toHaveTextContent("Toast body");
        expect(document.getElementById("services.tooltipManager")).toHaveTextContent("Tooltip body");
        expect(root).toContainElement(document.getElementById("services.alertManager"));
        expect(root).toContainElement(document.getElementById("services.tooltipManager"));
    });

    // Its hosts are flex children of the shell: the wrapper adds no box.
    it("adds no box of its own around the hosts", async () => {
        await mount(UecaServices, { id: "services" });

        expect(document.getElementById("services")).toHaveStyle({ display: "contents" });
    });

    it("shows the busy spinner", async () => {
        await mount(UecaServices, { id: "services" });
        vi.useFakeTimers();

        await act(async () => { await appMessageBus.unicast("BusyDisplay.Set", true); });
        await act(async () => { await vi.advanceTimersByTimeAsync(300); });

        expect(document.getElementById("services")).toContainElement(document.getElementById("services.busyDisplay.spinner"));
    });

    it("App.SelectFiles picks files through its hidden file input", async () => {
        const bodyOnFocus = document.body.onfocus;
        await mount(UecaServices, { id: "services" });
        const picker = document.getElementById("services.fileSelector") as HTMLInputElement;
        const click = vi.spyOn(picker, "click").mockImplementation(() => { });
        const file = new File(["a,b"], "rows.csv", { type: "text/csv" });

        let picked: File[];
        const selection = appMessageBus.unicast("App.SelectFiles", { fileMask: ".csv", multiselect: true }).then((f) => { picked = f; });
        await settle(10);
        expect(click).toHaveBeenCalledOnce();
        expect(picker.accept).toBe(".csv");
        expect(picker.multiple).toBe(true);

        Object.defineProperty(picker, "files", { configurable: true, value: [file] });
        picker.dispatchEvent(new Event("change"));
        await selection;

        expect(picked).toEqual([file]);
        document.body.onfocus = bodyOnFocus;
    });

    it("shows an unhandled exception in the exception dialog, without waiting for it to close", async () => {
        await mount(UecaServices, { id: "services" });

        await act(async () => { await appMessageBus.unicast("App.UnhandledException", new Error("Disk full")); });
        await settle();

        expect(dialog()).toEqual({ title: "Error", message: "Disk full" });
    });

    // The end of the line for an error: a dialog that fails to show it is logged, not left as a
    // rejection nobody holds, which would come back here through the app's error handler.
    it("logs a failure of the exception dialog itself", async () => {
        await mount(UecaServices, { id: "services" });
        const error = new Error("Disk full");
        const failure = new Error("dialog broken");
        const unicast = appMessageBus.unicast.bind(appMessageBus);
        vi.spyOn(appMessageBus, "unicast").mockImplementation(((message: string, payload: unknown) =>
            message === "Dialog.Exception" ? Promise.reject(failure) : unicast(message as never, payload as never)) as typeof appMessageBus.unicast);
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => { });

        await act(async () => { await appMessageBus.unicast("App.UnhandledException", error); });
        await settle();

        expect(consoleError).toHaveBeenCalledExactlyOnceWith("The exception dialog failed:", failure, "while reporting:", error);
    });

    // AbortExecution is a normal business-logic bail-out, not a failure.
    it("ignores an unhandled AbortExecutionException", async () => {
        await mount(UecaServices, { id: "services" });

        await act(async () => { await appMessageBus.unicast("App.UnhandledException", new AbortExecutionException("Cancelled")); });
        await settle();

        expect(dialog()).toBeNull();
    });

    it("places toasts where it is told, and follows a change", async () => {
        const { model } = await mount(UecaServices, { id: "services", alertAnchorOrigin: { vertical: "bottom", horizontal: "center" } });

        expect(model.alertManager.anchorOrigin).toEqual({ vertical: "bottom", horizontal: "center" });

        model.alertAnchorOrigin = { vertical: "top", horizontal: "left" };
        await settle();

        expect(model.alertManager.anchorOrigin).toEqual({ vertical: "top", horizontal: "left" });
    });

    it("hands the toasts' severity words to the alert manager, and follows a change", async () => {
        const { model } = await mount(UecaServices, { id: "services", alertLabels: { error: "Erreur" } });

        expect(model.alertManager.labels).toEqual({ error: "Erreur" });

        model.alertLabels = { warning: "Avertissement" };
        await settle();

        expect(model.alertManager.labels).toEqual({ warning: "Avertissement" });
    });
});
