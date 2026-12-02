import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChangePasswordDrawer, ChangePasswordDrawerModel, ChangePasswordDrawerParams } from "ueca-react-components";
import { mount as mountUeca, MountResult, settle, stubMessages } from "ueca-react-components/testing";

// Two jobs, one drawer: a user changing their OWN password must prove they know the current one; an
// administrator resetting someone else's does not know it and is never asked. Everything below is
// that distinction and the confirm-match rule — a mistyped new password that gets accepted locks
// the account out, and the user cannot see what they typed to find the slip.

let drawer: MountResult<typeof ChangePasswordDrawer>;

async function run(action: () => void | Promise<void>): Promise<void> {
    await act(async () => { await action(); });
    await settle();
}

function model(): ChangePasswordDrawerModel {
    return drawer.model;
}

async function mount(params: ChangePasswordDrawerParams = {}): Promise<void> {
    drawer = await mountUeca(ChangePasswordDrawer, { id: "password", ...params });
    await open();
}

async function open(): Promise<void> {
    await run(() => {
        model().show();
    });
}

async function fill(values: { current?: string; next?: string; confirm?: string }): Promise<void> {
    await run(() => {
        if (values.current !== undefined) {
            model()._currentPassword = values.current;
        }
        if (values.next !== undefined) {
            model()._newPassword = values.next;
        }
        if (values.confirm !== undefined) {
            model()._confirmPassword = values.confirm;
        }
    });
}

async function apply(): Promise<void> {
    await run(async () => {
        await model().applyButton.onClick(model().applyButton);
    });
}

function title(): string {
    return drawer.container.textContent;
}

beforeEach(async () => {
    await stubMessages({
        "BusyDisplay.Set": async () => { },
        "BusyDisplay.Clear": async () => { },
        "Dialog.Confirmation": async () => true,
        "Dialog.ActionConfirmation": async () => true
    });
});

describe("changing your own password", () => {
    beforeEach(async () => {
        await mount({ isOwnPassword: true, onApply: vi.fn() });
    });

    it("asks for the current password and says whose it is", async () => {
        expect(title()).toContain("Change own Password");
        expect(drawer.container.querySelector("[id$='.currentPasswordField']")).not.toBeNull();
    });

    it("hands the current password over with the new one", async () => {
        await fill({ current: "old-secret", next: "new-secret", confirm: "new-secret" });

        await apply();

        expect(model().onApply).toHaveBeenCalledWith("old-secret", "new-secret");
    });

    it("refuses to apply with the current password left blank", async () => {
        await fill({ next: "new-secret", confirm: "new-secret" });

        await apply();

        expect(model().onApply).not.toHaveBeenCalled();
        expect(model().currentPasswordField.isValid()).toBe(false);
    });
});

describe("resetting someone else's", () => {
    beforeEach(async () => {
        await mount({ isOwnPassword: false, onApply: vi.fn() });
    });

    it("does not ask for a password the administrator cannot know", async () => {
        expect(title()).toContain("Change user's Password");
        expect(drawer.container.querySelector("[id$='.currentPasswordField']")).toBeNull();
    });

    it("applies with no current password at all", async () => {
        await fill({ next: "new-secret", confirm: "new-secret" });

        await apply();

        expect(model().onApply).toHaveBeenCalledWith(undefined, "new-secret");
    });

    it("is not held up by the current-password field it never showed", async () => {
        // The field still exists on the model; validating it as required would make the drawer
        // impossible to submit.
        await fill({ next: "new-secret", confirm: "new-secret" });

        await apply();

        expect(model().onApply).toHaveBeenCalledOnce();
    });
});

describe("the confirm-match rule", () => {
    beforeEach(async () => {
        await mount({ onApply: vi.fn() });
    });

    it("refuses a confirmation that does not match, and says so", async () => {
        await fill({ next: "new-secret", confirm: "new-secrte" });

        await apply();

        expect(model().onApply).not.toHaveBeenCalled();
        expect(model().confirmPasswordField.getValidationError()).toContain("different from Password");
    });

    it("refuses an empty new password", async () => {
        await fill({ next: "", confirm: "" });

        await apply();

        expect(model().onApply).not.toHaveBeenCalled();
    });

    it("accepts once the two agree", async () => {
        await fill({ next: "new-secret", confirm: "new-secrte" });
        await apply();

        await fill({ confirm: "new-secret" });
        await apply();

        expect(model().onApply).toHaveBeenCalledOnce();
    });
});

describe("an app's own words", () => {
    it("title the drawer, name the fields and word the mismatch, keeping the defaults they leave out", async () => {
        await mount({
            isOwnPassword: true,
            onApply: vi.fn(),
            labels: { ownTitle: "Eigenes Passwort ändern", newPassword: "Neues Passwort", mismatch: "Stimmt nicht überein" }
        });
        await fill({ current: "old", next: "a", confirm: "b" });
        await apply();

        expect(title()).toContain("Eigenes Passwort ändern");
        expect(title()).toContain("Neues Passwort");
        expect(title()).toContain("Confirm New Password");
        expect(model().confirmPasswordField.getValidationError()).toBe("Stimmt nicht überein");
    });
});

describe("opening and closing", () => {
    it("starts every visit empty, with no errors left from the last one", async () => {
        await mount({ isOwnPassword: true, onApply: vi.fn() });
        await fill({ next: "a", confirm: "b" });
        await apply();
        expect(model().confirmPasswordField.isValid()).toBe(false);

        await run(() => {
            model().hide();
        });
        await open();

        expect(model()._newPassword).toBe("");
        expect(model()._confirmPassword).toBe("");
        expect(model()._currentPassword).toBe("");
        expect(model().confirmPasswordField.isValid()).toBe(true);
    });

    it("closes on Cancel and tells the owner", async () => {
        const onCancel = vi.fn();
        await mount({ onCancel });

        await run(async () => {
            await model().cancelButton.onClick(model().cancelButton);
        });

        expect(model().open).toBe(false);
        expect(onCancel).toHaveBeenCalledOnce();
    });

    // Every close but hide() is a dismissal. The × and the backdrop closed the drawer without a word
    // to the owner, so one awaiting the cancel never heard of it.
    it("tells the owner of a close by the ×, and again on the next visit", async () => {
        const onCancel = vi.fn();
        await mount({ onCancel });

        await userEvent.click(screen.getByRole("button", { name: "Close" }));
        await settle();
        expect(model().open).toBe(false);
        expect(onCancel).toHaveBeenCalledOnce();

        await open();
        await userEvent.click(screen.getByRole("button", { name: "Close" }));
        await settle();
        expect(onCancel).toHaveBeenCalledTimes(2);
    });

    it("does not count a close by hide(), as after Apply, as a cancel", async () => {
        const onCancel = vi.fn();
        await mount({ onCancel, onApply: () => model().hide() });
        await fill({ next: "new-secret", confirm: "new-secret" });

        await apply();

        expect(model().open).toBe(false);
        expect(onCancel).not.toHaveBeenCalled();
    });

    // Kept until the next opening, the passwords sat in the cached model for the rest of the session.
    it.each([
        ["hide()", async () => { await run(() => { model().hide(); }); }],
        ["the ×", async () => { await userEvent.click(screen.getByRole("button", { name: "Close" })); await settle(); }]
    ])("forgets what was typed when it closes by %s", async (_case, close) => {
        await mount({ isOwnPassword: true });
        await fill({ current: "old-secret", next: "new-secret", confirm: "new-secret" });

        await close();

        expect(model()._currentPassword).toBe("");
        expect(model()._newPassword).toBe("");
        expect(model()._confirmPassword).toBe("");
    });

    it("applies nothing on Cancel, whatever was typed", async () => {
        await mount({ onApply: vi.fn(), onCancel: vi.fn() });
        await fill({ next: "new-secret", confirm: "new-secret" });

        await run(async () => {
            await model().cancelButton.onClick(model().cancelButton);
        });

        expect(model().onApply).not.toHaveBeenCalled();
    });
});
