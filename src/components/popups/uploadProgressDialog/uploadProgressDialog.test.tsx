import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UploadProgressDialog } from "ueca-react-components";
import { mount, settle } from "ueca-react-components/testing";

// The modal progress of one upload, driven by its owner: how far it has come, then that the owner is
// processing the file, and one way out, Cancel, which the × and Escape are too. A stray click on the
// backdrop must not abandon an upload.

function dialog(): HTMLElement {
    return screen.getByRole("dialog");
}

function press(key: string): KeyboardEvent {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    (document.activeElement ?? document.body).dispatchEvent(event);
    return event;
}

describe("UploadProgressDialog", () => {
    it("names the file, its size and how far the upload has come", async () => {
        await mount(UploadProgressDialog, { id: "upload", open: true, fileName: "survey.zip", fileSize: 1.5 * 1024 * 1024, progress: 42.4 });

        expect(within(dialog()).getByText("Uploading file")).toBeInTheDocument();
        expect(within(dialog()).getByText("survey.zip")).toBeInTheDocument();
        expect(within(dialog()).getByText(`${(1.5).toLocaleString()} MB`)).toBeInTheDocument();
        expect(within(dialog()).getByText("Uploading… 42%")).toBeInTheDocument();
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "42");
    });

    it("says Processing over a running bar once the owner has the file", async () => {
        const { model } = await mount(UploadProgressDialog, { id: "upload", open: true, fileName: "survey.zip", progress: 100 });

        model.processing = true;
        await settle();

        expect(within(dialog()).getByText("Processing…")).toBeInTheDocument();
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    });

    it.each([
        ["Cancel", async () => { await userEvent.click(screen.getByRole("button", { name: "Cancel" })); }],
        ["the ×", async () => { await userEvent.click(screen.getByRole("button", { name: "Close" })); }],
        ["Escape", async () => { press("Escape"); }]
    ])("raises onCancel from %s", async (_case, act) => {
        const onCancel = vi.fn();
        await mount(UploadProgressDialog, { id: "upload", open: true, fileName: "survey.zip", onCancel });

        await act();
        await settle();

        expect(onCancel).toHaveBeenCalled();
    });

    it("stays up through a click on the backdrop", async () => {
        const onCancel = vi.fn();
        const { model } = await mount(UploadProgressDialog, { id: "upload", open: true, fileName: "survey.zip", onCancel });

        await userEvent.click(document.querySelector(".ueca-dialog-backdrop"));
        await settle();

        expect(model.open).toBe(true);
        expect(onCancel).not.toHaveBeenCalled();
    });

    it("speaks the app's own words", async () => {
        const { model } = await mount(UploadProgressDialog, {
            id: "upload", open: true, fileName: "survey.zip", progress: 10,
            labels: { title: "Datei wird hochgeladen", uploading: "Hochladen… {percent} %", processing: "Verarbeitung…", cancel: "Abbrechen" }
        });

        expect(within(dialog()).getByText("Datei wird hochgeladen")).toBeInTheDocument();
        expect(within(dialog()).getByText("Hochladen… 10 %")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Abbrechen" })).toBeInTheDocument();

        model.processing = true;
        await settle();
        expect(within(dialog()).getByText("Verarbeitung…")).toBeInTheDocument();
    });
});
