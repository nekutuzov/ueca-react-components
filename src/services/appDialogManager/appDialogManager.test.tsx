import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, within } from "@testing-library/react";
import { AppDialogManager, appMessageBus, DetailedError } from "ueca-react-components";
import { mount, settle, stubMessages } from "ueca-react-components/testing";

// The manager renders only the topmost dialog, always as the AlertDialog "activeDialog".
function dialogElement() {
    return document.getElementById("dialogs.activeDialog.dialog");
}

function footerButtons() {
    const actions = dialogElement().querySelector(".ueca-dialog-actions");
    return within(actions as HTMLElement).queryAllByRole("button").map((b) => b.textContent);
}

function titleElement() {
    return dialogElement().querySelector<HTMLElement>(".ueca-alert-dialog-title");
}

function button(name: string) {
    return within(dialogElement()).getByRole("button", { name });
}

// Sends a message whose promise settles only when the dialog is answered, and hands back a probe
// for it. The promise is awaited later; act() lets the dialog render in the meantime.
async function open<T>(send: () => Promise<T>) {
    let settled = false;
    const promise = send().then((r) => {
        settled = true;
        return r;
    });
    await settle();
    return {
        promise,
        isSettled: () => settled
    };
}

async function mountDialogManager() {
    const bus = await stubMessages({ "BusyDisplay.SetVisibility": vi.fn(async () => { }) });
    const result = await mount(AppDialogManager, { id: "dialogs" });
    return { ...result, bus };
}

describe("AppDialogManager", () => {
    it("renders nothing while no dialog is open", async () => {
        await mountDialogManager();

        expect(dialogElement()).toBeNull();
    });

    describe("kinds", () => {
        it("Dialog.Information shows an info message whose only way out is the ×", async () => {
            await mountDialogManager();

            const dialog = await open(() => appMessageBus.unicast("Dialog.Information", { title: "Note", message: "All done" }));

            expect(within(dialogElement()).getByText("Note")).toBeInTheDocument();
            expect(within(dialogElement()).getByText("All done")).toBeInTheDocument();
            expect(titleElement().style.getPropertyValue("--ueca-alert-severity")).toBe("var(--ueca-info)");
            expect(footerButtons()).toEqual([]);
            expect(dialog.isSettled()).toBe(false);

            fireEvent.click(button("Close"));
            await dialog.promise;
            await settle();

            expect(dialogElement()).toBeNull();
        });

        it.each([
            ["Dialog.Warning", "var(--ueca-warning)"],
            ["Dialog.Error", "var(--ueca-error)"]
        ] as const)("%s offers Show details only when there are details", async (message, severity) => {
            await mountDialogManager();

            const plain = await open(() => appMessageBus.unicast(message, { title: "T", message: "Without details" }));
            expect(titleElement().style.getPropertyValue("--ueca-alert-severity")).toBe(severity);
            expect(footerButtons()).toEqual([]);
            fireEvent.click(button("Close"));
            await plain.promise;
            await settle();

            await open(() => appMessageBus.unicast(message, { title: "T", message: "With details", details: "The fine print" }));
            expect(footerButtons()).toEqual(["Show details"]);

            fireEvent.click(button("Show details"));
            await settle();
            expect(screen.getByText("The fine print")).toBeInTheDocument();
        });

        it("Dialog.Confirmation asks No / Yes and resolves with the answer", async () => {
            await mountDialogManager();

            const yes = await open(() => appMessageBus.unicast("Dialog.Confirmation", { title: "Proceed?", message: "Continue with the import?" }));
            expect(titleElement().style.getPropertyValue("--ueca-alert-severity")).toBe("var(--ueca-warning)");
            expect(footerButtons()).toEqual(["No", "Yes"]);
            fireEvent.click(button("Yes"));
            expect(await yes.promise).toBe(true);
            await settle();

            const no = await open(() => appMessageBus.unicast("Dialog.Confirmation", { title: "Proceed?", message: "Again?" }));
            fireEvent.click(button("No"));
            expect(await no.promise).toBe(false);
        });

        it("Dialog.ActionConfirmation labels its OK with the action's verb, tinted danger", async () => {
            await mountDialogManager();

            const dialog = await open(() => appMessageBus.unicast("Dialog.ActionConfirmation", {
                title: "Delete", message: "Delete the record?", action: "Delete"
            }));

            expect(footerButtons()).toEqual(["Cancel", "Delete"]);
            expect(button("Delete").style.getPropertyValue("--ueca-button-color")).toBe("var(--ueca-error)");
            fireEvent.click(button("Delete"));
            expect(await dialog.promise).toBe(true);
        });

        it("Dialog.ActionConfirmation resolves false on Cancel", async () => {
            await mountDialogManager();

            const dialog = await open(() => appMessageBus.unicast("Dialog.ActionConfirmation", {
                title: "Delete", message: "Delete the record?", action: "Delete"
            }));
            fireEvent.click(button("Cancel"));

            expect(await dialog.promise).toBe(false);
        });

        it("Dialog.Custom shows arbitrary content with a single primary action", async () => {
            await mountDialogManager();

            const dialog = await open(() => appMessageBus.unicast("Dialog.Custom", {
                title: <span>Rich title</span>,
                content: <input aria-label="Name" />,
                okText: "Apply"
            }));

            expect(within(dialogElement()).getByRole("textbox", { name: "Name" })).toBeInTheDocument();
            expect(within(dialogElement()).getByText("Rich title")).toBeInTheDocument();
            // No severity: no glyph and no tint on the heading.
            expect(dialogElement().querySelector(".ueca-alert-dialog-icon")).toBeNull();
            expect(titleElement().style.getPropertyValue("--ueca-alert-severity")).toBe("");
            expect(footerButtons()).toEqual(["Apply"]);
            expect(button("Apply").style.getPropertyValue("--ueca-button-color")).toBe("var(--ueca-accent)");

            fireEvent.click(button("Apply"));
            expect(await dialog.promise).toBe(true);
        });

        it("Dialog.Custom keeps the default OK label when no okText is given", async () => {
            await mountDialogManager();

            await open(() => appMessageBus.unicast("Dialog.Custom", { title: "Pick", content: "Content" }));

            expect(footerButtons()).toEqual(["OK"]);
        });

        it("Dialog.Choice draws Cancel, then the choices in order, and settles the chosen value", async () => {
            await mountDialogManager();
            const choices = [
                { value: "asIs", label: "Start as it is" },
                { value: "update", label: "Update the skill, then start" }
            ];

            const dialog = await open(() => appMessageBus.unicast("Dialog.Choice", {
                title: "Start a new conversation",
                message: "The new one starts from the application as it is.",
                choices
            }));

            // The caller's objects stay plain: an object handed to a model's prop is made observable
            // in place, and a proxy cannot be cloned (postMessage throws DataCloneError).
            expect(structuredClone(choices)).toEqual(choices);

            expect(within(dialogElement()).getByText("The new one starts from the application as it is.")).toBeInTheDocument();
            // No severity, as for Dialog.Custom: a choice is neither a warning nor an error.
            expect(dialogElement().querySelector(".ueca-alert-dialog-icon")).toBeNull();
            expect(footerButtons()).toEqual(["Cancel", "Start as it is", "Update the skill, then start"]);
            expect(dialog.isSettled()).toBe(false);

            fireEvent.click(button("Update the skill, then start"));

            expect(await dialog.promise).toBe("update");
            await settle();
            expect(dialogElement()).toBeNull();
        });

        // The chip every answer of the service's dialogs wears, tinted as an action confirmation's pair.
        it("Dialog.Choice names Cancel from cancelText and tints a dangerous choice", async () => {
            await mountDialogManager();

            await open(() => appMessageBus.unicast("Dialog.Choice", {
                title: "Unsaved changes",
                message: "The form has changes that are not saved.",
                choices: [{ value: "save", label: "Save" }, { value: "discard", label: "Discard", danger: true }],
                cancelText: "Keep editing"
            }));

            expect(footerButtons()).toEqual(["Keep editing", "Save", "Discard"]);
            for (const name of ["Keep editing", "Save", "Discard"]) {
                expect(button(name)).toHaveClass("ueca-button-outlined", "ueca-button-xsmall");
            }
            expect(button("Keep editing").style.getPropertyValue("--ueca-button-color")).toBe("");
            expect(button("Save").style.getPropertyValue("--ueca-button-color")).toBe("var(--ueca-accent)");
            expect(button("Discard").style.getPropertyValue("--ueca-button-color")).toBe("var(--ueca-error)");
        });

        // Every way out that chose nothing is one answer, so a caller tests for a choice and nothing else.
        it.each([
            ["Cancel", () => { fireEvent.click(button("Cancel")); }],
            ["the ×", () => { fireEvent.click(button("Close")); }],
            ["Dialog.Close", async () => { await act(async () => { await appMessageBus.unicast("Dialog.Close"); }); }]
        ])("Dialog.Choice settles undefined on %s", async (_way, leave) => {
            await mountDialogManager();

            const dialog = await open(() => appMessageBus.unicast("Dialog.Choice", {
                title: "T", message: "M", choices: [{ value: "a", label: "A" }, { value: "b", label: "B" }]
            }));
            await leave();

            expect(await dialog.promise).toBeUndefined();
            await settle();
            expect(dialogElement()).toBeNull();
        });

        // Every kind still resolves through the ×, which settles false, so no dialog is a dead end.
        it.each([
            ["Dialog.Confirmation", { title: "T", message: "M" }],
            ["Dialog.ActionConfirmation", { title: "T", message: "M", action: "Go" }],
            ["Dialog.Custom", { title: "T", content: "M" }]
        ] as const)("%s resolves false when dismissed with the ×", async (message, payload) => {
            await mountDialogManager();

            const dialog = await open(() => appMessageBus.unicast(message, payload as never));
            fireEvent.click(button("Close"));

            expect(await dialog.promise).toBe(false);
        });
    });

    describe("Dialog.Exception", () => {
        async function detailsOf(error: Error, title?: string) {
            await mountDialogManager();
            await open(() => appMessageBus.unicast("Dialog.Exception", { title, error }));
            const heading = within(dialogElement()).getByText(title ?? "Error");
            fireEvent.click(button("Show details"));
            await settle();
            return {
                heading,
                message: dialogElement().querySelector(".ueca-dialog-content-text").textContent,
                details: document.querySelector(".ueca-alert-dialog-details").textContent
            };
        }

        it("shows the error's message, and its message and call stack as details", async () => {
            const error = new Error("Disk full");
            error.stack = "Error: Disk full\n    at save (store.ts:1:1)";

            const shown = await detailsOf(error, "Save failed");

            expect(shown.message).toBe("Disk full");
            expect(shown.details).toBe("Disk full\n\nCall Stack:\nError: Disk full\n    at save (store.ts:1:1)");
            expect(titleElement().style.getPropertyValue("--ueca-alert-severity")).toBe("var(--ueca-error)");
        });

        it("titles itself Error and falls back to a generic message", async () => {
            const error = new Error("");
            error.stack = "at somewhere";

            const shown = await detailsOf(error);

            expect(shown.heading).toBeInTheDocument();
            expect(shown.message).toBe("An error has occurred.");
            expect(shown.details).toBe("An error has occurred.\n\nCall Stack:\nat somewhere");
        });

        it("puts a DetailedError's details between the message and the stack", async () => {
            const error = new DetailedError("ApiError", "Request failed", "HTTP 503 from /api/items", "at fetchItems");

            const shown = await detailsOf(error, "API");

            expect(shown.details).toBe("Request failed\n\nHTTP 503 from /api/items\n\nCall Stack:\nat fetchItems");
        });

        // A DetailedError names itself first ("Request Failed", "Connection Error"), and the dialog
        // read "Error" over every one of them. A title the sender gives still wins.
        it("titles itself by a DetailedError's name when the sender gives no title", async () => {
            await mountDialogManager();

            await open(() => appMessageBus.unicast("Dialog.Exception", { error: new DetailedError("Connection Error", "The server did not answer") }));

            expect(titleElement().textContent).toBe("Connection Error");
        });

        it("omits the call stack section when the error has none", async () => {
            const error = new Error("No trace");
            error.stack = undefined;

            const shown = await detailsOf(error);

            expect(shown.details).toBe("No trace");
        });
    });

    describe("Dialog.Close", () => {
        it("settles the open dialog as cancelled", async () => {
            await mountDialogManager();
            const dialog = await open(() => appMessageBus.unicast("Dialog.Confirmation", { title: "T", message: "Waiting" }));

            await act(async () => { await appMessageBus.unicast("Dialog.Close"); });

            expect(await dialog.promise).toBe(false);
            await settle();
            expect(dialogElement()).toBeNull();
        });

        it("does nothing when no dialog is open", async () => {
            const { bus } = await mountDialogManager();

            await act(async () => { await appMessageBus.unicast("Dialog.Close"); });

            expect(dialogElement()).toBeNull();
            expect(bus["BusyDisplay.SetVisibility"]).not.toHaveBeenCalled();
        });
    });

    describe("stacking", () => {
        it("shows only the topmost dialog and reveals the one beneath when it closes", async () => {
            await mountDialogManager();
            const outer = await open(() => appMessageBus.unicast("Dialog.Confirmation", { title: "Outer", message: "Outer question" }));
            const inner = await open(() => appMessageBus.unicast("Dialog.Information", { title: "Inner", message: "Inner note" }));

            expect(within(dialogElement()).getByText("Inner note")).toBeInTheDocument();
            expect(screen.queryByText("Outer question")).toBeNull();

            fireEvent.click(button("Close"));
            await inner.promise;
            await settle();

            expect(within(dialogElement()).getByText("Outer question")).toBeInTheDocument();
            expect(footerButtons()).toEqual(["No", "Yes"]);
            expect(outer.isSettled()).toBe(false);

            fireEvent.click(button("Yes"));
            expect(await outer.promise).toBe(true);
        });

        it("Dialog.Close dismisses only the topmost dialog", async () => {
            await mountDialogManager();
            const outer = await open(() => appMessageBus.unicast("Dialog.Confirmation", { title: "Outer", message: "Outer question" }));
            const inner = await open(() => appMessageBus.unicast("Dialog.Confirmation", { title: "Inner", message: "Inner question" }));

            await act(async () => { await appMessageBus.unicast("Dialog.Close"); });

            expect(await inner.promise).toBe(false);
            expect(outer.isSettled()).toBe(false);
            await settle();
            expect(within(dialogElement()).getByText("Outer question")).toBeInTheDocument();
        });

        // Regression: every dialog was rendered as the same AlertDialog model ("activeDialog") at the
        // same place, so a nested dialog re-used the model of the one beneath. Its `init` param — where
        // the OK button gets its verb and colour — never ran again, and the nested dialog showed the
        // previous dialog's button.
        it("gives a nested action confirmation its own verb and danger tint", async () => {
            await mountDialogManager();
            await open(() => appMessageBus.unicast("Dialog.Custom", { title: "Edit", content: "Form", okText: "Apply" }));

            await open(() => appMessageBus.unicast("Dialog.ActionConfirmation", { title: "Delete", message: "Really?", action: "Delete" }));

            expect(footerButtons()).toEqual(["Cancel", "Delete"]);
            expect(button("Delete").style.getPropertyValue("--ueca-button-color")).toBe("var(--ueca-error)");
        });

        it("gives the dialog beneath its own button back when the nested one closes", async () => {
            await mountDialogManager();
            const outer = await open(() => appMessageBus.unicast("Dialog.ActionConfirmation", { title: "Delete", message: "Really?", action: "Delete" }));
            const inner = await open(() => appMessageBus.unicast("Dialog.Custom", { title: "Edit", content: "Form", okText: "Apply" }));
            expect(footerButtons()).toEqual(["Apply"]);

            fireEvent.click(button("Apply"));
            expect(await inner.promise).toBe(true);
            await settle();

            expect(footerButtons()).toEqual(["Cancel", "Delete"]);
            expect(button("Delete").style.getPropertyValue("--ueca-button-color")).toBe("var(--ueca-error)");
            fireEvent.click(button("Delete"));
            expect(await outer.promise).toBe(true);
        });

        // A dialog's own state goes with it: the next one does not open showing the last one's details.
        it("opens each dialog fresh, not with the details panel an earlier one left open", async () => {
            await mountDialogManager();
            const first = await open(() => appMessageBus.unicast("Dialog.Error", { title: "Failed", message: "Boom", details: "trace one" }));
            fireEvent.click(button("Show details"));
            await settle();

            await act(async () => { await appMessageBus.unicast("Dialog.Close"); });
            await first.promise;
            expect(first.isSettled()).toBe(true);
            await open(() => appMessageBus.unicast("Dialog.Error", { title: "Failed again", message: "Boom", details: "trace two" }));

            expect(dialogElement().parentElement).not.toHaveClass("ueca-dialog-hidden");
            expect(screen.queryByText("trace one")).toBeNull();
        });
    });

    describe("busy display", () => {
        it("hides the busy spinner while a dialog is up and restores it on close", async () => {
            const { bus } = await mountDialogManager();

            const dialog = await open(() => appMessageBus.unicast("Dialog.Information", { title: "T", message: "M" }));
            expect(bus["BusyDisplay.SetVisibility"]).toHaveBeenCalledExactlyOnceWith(false);

            fireEvent.click(button("Close"));
            await dialog.promise;
            await settle();
            expect(bus["BusyDisplay.SetVisibility"]).toHaveBeenLastCalledWith(true);
            expect(bus["BusyDisplay.SetVisibility"]).toHaveBeenCalledTimes(2);
        });

        // Regression: closing a nested dialog restored the spinner while the dialog beneath was still
        // up. The spinner covers every dialog (spinner.tsx: "must cover everything, including a
        // dialog"), so while the app was busy the outer dialog was covered and could no longer be
        // answered.
        it("keeps the spinner hidden while a dialog beneath the closed one is still open", async () => {
            const { bus } = await mountDialogManager();
            await open(() => appMessageBus.unicast("Dialog.Confirmation", { title: "Outer", message: "Outer question" }));
            const inner = await open(() => appMessageBus.unicast("Dialog.Information", { title: "Inner", message: "Inner note" }));

            fireEvent.click(button("Close"));
            await inner.promise;
            await settle();

            expect(bus["BusyDisplay.SetVisibility"]).not.toHaveBeenCalledWith(true);
        });

        it("restores the spinner once the last of nested dialogs closes", async () => {
            const { bus } = await mountDialogManager();
            const outer = await open(() => appMessageBus.unicast("Dialog.Confirmation", { title: "Outer", message: "Outer question" }));
            const inner = await open(() => appMessageBus.unicast("Dialog.Information", { title: "Inner", message: "Inner note" }));
            fireEvent.click(button("Close"));
            await inner.promise;
            await settle();

            fireEvent.click(button("No"));
            await outer.promise;
            await settle();

            expect(bus["BusyDisplay.SetVisibility"]).toHaveBeenLastCalledWith(true);
            expect(bus["BusyDisplay.SetVisibility"].mock.calls.filter((call) => (call as unknown[])[0] === true)).toHaveLength(1);
        });
    });
});
