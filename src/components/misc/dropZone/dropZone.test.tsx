import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { DropZone, isAcceptedFile } from "ueca-react-components";
import { mount, settle, stubMessages } from "ueca-react-components/testing";

function zone(): HTMLElement {
    return document.getElementById("drop");
}

function file(name: string, type = "text/plain"): File {
    return new File(["content"], name, { type });
}

// jsdom has no DragEvent, so fireEvent.dragLeave cannot carry a relatedTarget; a MouseEvent can,
// and React reads relatedTarget off it the same way.
function dragLeave(target: Element, relatedTarget: Element | null) {
    return fireEvent(target, new MouseEvent("dragleave", { bubbles: true, cancelable: true, relatedTarget }));
}

// Stylesheets are read from disk because Vitest empties every CSS import. The test tsconfig carries no
// Node typings, so the one Node API used is typed here.
declare const process: { getBuiltinModule(id: "node:fs"): { readFileSync(path: string, encoding: "utf8"): string } };

// The declarations of dropZone.css's rule for exactly this selector, comments dropped.
function ruleDeclarations(selector: string): Record<string, string> {
    const dir = (import.meta as ImportMeta & { dirname: string }).dirname;
    const css = process.getBuiltinModule("node:fs").readFileSync(`${dir}/dropZone.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const body = css.split("}").map((chunk) => chunk.split("{")).find(([prelude]) => prelude.trim() === selector)?.[1] ?? "";
    return Object.fromEntries(body.split(";").map((d) => d.trim()).filter(Boolean).map((d) => {
        const colon = d.indexOf(":");
        return [d.slice(0, colon).trim(), d.slice(colon + 1).trim()];
    }));
}

describe("DropZone", () => {
    it("renders its content inside the drop target", async () => {
        await mount(DropZone, { id: "drop", contentView: <p>Drop a file here</p> });

        expect(zone()).toHaveClass("ueca-dropzone");
        expect(zone()).not.toHaveClass("ueca-hidden", "ueca-over");
        expect(zone()).toContainElement(screen.getByText("Drop a file here"));
    });

    it("marks itself hidden, and shows again, as hidden changes", async () => {
        const { model } = await mount(DropZone, { id: "drop", hidden: true });
        expect(zone()).toHaveClass("ueca-hidden");

        model.hidden = false;
        await settle();

        expect(zone()).not.toHaveClass("ueca-hidden");
    });

    describe("dragging", () => {
        // A drop target has to cancel dragenter/dragover, or the browser refuses the drop.
        it.each([
            ["dragenter", fireEvent.dragEnter],
            ["dragover", fireEvent.dragOver]
        ])("%s shows the drag-over state and accepts the drag", async (_, fire) => {
            await mount(DropZone, { id: "drop" });

            const notCancelled = fire(zone());
            await settle();

            expect(notCancelled).toBe(false);
            expect(zone()).toHaveClass("ueca-over");
        });

        it("clears the drag-over state when the drag leaves the zone", async () => {
            await mount(DropZone, { id: "drop" });
            fireEvent.dragEnter(zone());
            await settle();

            dragLeave(zone(), null);
            await settle();

            expect(zone()).not.toHaveClass("ueca-over");
        });

        // dragleave also fires when the pointer moves onto the zone's own content, which must not
        // make the highlight flicker off.
        it("keeps the drag-over state when the drag only moves onto its content", async () => {
            await mount(DropZone, { id: "drop", contentView: <p>Drop a file here</p> });
            fireEvent.dragEnter(zone());
            await settle();

            dragLeave(zone(), screen.getByText("Drop a file here"));
            await settle();

            expect(zone()).toHaveClass("ueca-over");
        });

        // jsdom has no layout or cascade, so the look is read from the stylesheet. The class used to
        // be applied with no rule behind it: dragging a file over the zone changed nothing on screen.
        it("answers the drag-over state with an accent wash and an inset accent ring", () => {
            const over = ruleDeclarations(".ueca-dropzone.ueca-over");
            expect(over["box-shadow"]).toBe("inset 0 0 0 var(--ueca-stroke-emphasis) var(--ueca-accent)");
            // Not the scrim: it is dark in every theme, and so is the light theme's accent.
            expect(over["background-color"]).toBe("color-mix(in srgb, var(--ueca-accent) 35%, transparent)");

            // From the base rule's own colour, quickly, and under reduced motion not at all.
            const base = ruleDeclarations(".ueca-dropzone");
            expect(base["background-color"]).toBe("var(--ueca-scrim)");
            expect(base.transition).toMatch(/background-color var\(--ueca-motion-fast\)/);
            expect(base.transition).toMatch(/box-shadow var\(--ueca-motion-fast\)/);
        });
    });

    describe("dropping", () => {
        it("hands the dropped files to onDrop as an array, with its own model", async () => {
            const onDrop = vi.fn();
            const { model } = await mount(DropZone, { id: "drop", multiple: true, onDrop });
            const files = [file("a.txt"), file("b.png", "image/png")];
            fireEvent.dragOver(zone());
            await settle();

            const notCancelled = fireEvent.drop(zone(), { dataTransfer: { files } });
            await settle();

            expect(notCancelled).toBe(false);
            expect(zone()).not.toHaveClass("ueca-over");
            expect(onDrop).toHaveBeenCalledOnce();
            const [dropped, source] = onDrop.mock.calls[0];
            expect(Array.isArray(dropped)).toBe(true);
            expect(dropped).toEqual(files);
            expect(source).toBe(model);
        });

        // A drop never passed through the picker's filter: it took any file.
        it("hands a dropped file fileMask refuses to onReject, not to onDrop", async () => {
            const onDrop = vi.fn();
            const onReject = vi.fn();
            const { model } = await mount(DropZone, { id: "drop", fileMask: ".png", multiple: true, onDrop, onReject });
            const files = [file("notes.txt"), file("site.png", "image/png")];

            fireEvent.drop(zone(), { dataTransfer: { files } });
            await settle();

            expect(onReject).toHaveBeenCalledWith([files[0]], model);
            expect(onDrop).toHaveBeenCalledWith([files[1]], model);
        });

        it("raises no onDrop when every dropped file is refused", async () => {
            const onDrop = vi.fn();
            await mount(DropZone, { id: "drop", fileMask: "image/*", onDrop });

            fireEvent.drop(zone(), { dataTransfer: { files: [file("notes.txt")] } });
            await settle();

            expect(onDrop).not.toHaveBeenCalled();
        });

        // A single-file zone handed onDrop every file dropped on it.
        it("takes only the first file of a drop unless multiple", async () => {
            const onDrop = vi.fn();
            const { model } = await mount(DropZone, { id: "drop", onDrop });
            const files = [file("a.txt"), file("b.txt")];

            fireEvent.drop(zone(), { dataTransfer: { files } });
            await settle();

            expect(onDrop).toHaveBeenCalledExactlyOnceWith([files[0]], model);
        });

        it.each([
            ["an empty file list", { dataTransfer: { files: [] as File[] } }],
            ["no dataTransfer", {}]
        ])("ignores a drop with %s but still clears the drag-over state", async (_, init) => {
            const onDrop = vi.fn();
            await mount(DropZone, { id: "drop", onDrop });
            fireEvent.dragEnter(zone());
            await settle();

            fireEvent.drop(zone(), init);
            await settle();

            expect(onDrop).not.toHaveBeenCalled();
            expect(zone()).not.toHaveClass("ueca-over");
        });

        it("accepts a drop without an onDrop handler", async () => {
            await mount(DropZone, { id: "drop" });

            fireEvent.drop(zone(), { dataTransfer: { files: [file("a.txt")] } });
            await settle();

            expect(zone()).not.toHaveClass("ueca-over");
        });
    });

    describe("openPicker", () => {
        it("asks for any single file by default and emits the pick through onDrop", async () => {
            const picked = [file("report.pdf", "application/pdf")];
            const bus = await stubMessages({ "App.SelectFiles": vi.fn(async () => picked) });
            const onDrop = vi.fn();
            const { model } = await mount(DropZone, { id: "drop", onDrop });

            await model.openPicker();

            expect(bus["App.SelectFiles"]).toHaveBeenCalledWith({ fileMask: "*", multiselect: false });
            expect(onDrop).toHaveBeenCalledWith(picked, model);
        });

        // A picker only offers its filter: "All files" is one click away.
        it("hands a picked file fileMask refuses to onReject, not to onDrop", async () => {
            const picked = [file("notes.txt"), file("site.png", "image/png")];
            await stubMessages({ "App.SelectFiles": vi.fn(async () => picked) });
            const onDrop = vi.fn();
            const onReject = vi.fn();
            const { model } = await mount(DropZone, { id: "drop", fileMask: ".png", multiple: true, onDrop, onReject });

            await model.openPicker();

            expect(onReject).toHaveBeenCalledWith([picked[0]], model);
            expect(onDrop).toHaveBeenCalledWith([picked[1]], model);
        });

        it("raises no onDrop when every picked file is refused", async () => {
            await stubMessages({ "App.SelectFiles": vi.fn(async () => [file("notes.txt")]) });
            const onDrop = vi.fn();
            const { model } = await mount(DropZone, { id: "drop", fileMask: "image/*", onDrop });

            await model.openPicker();

            expect(onDrop).not.toHaveBeenCalled();
        });

        it("passes its fileMask and multiple settings to the picker", async () => {
            const bus = await stubMessages({ "App.SelectFiles": vi.fn(async () => [file("a.png", "image/png")]) });
            const { model } = await mount(DropZone, { id: "drop", fileMask: ".png,.jpg", multiple: true });

            await model.openPicker();

            expect(bus["App.SelectFiles"]).toHaveBeenCalledWith({ fileMask: ".png,.jpg", multiselect: true });
        });

        it("waits for an async onDrop to finish", async () => {
            const steps: string[] = [];
            await stubMessages({ "App.SelectFiles": vi.fn(async () => [file("a.txt")]) });
            const { model } = await mount(DropZone, {
                id: "drop",
                onDrop: async () => {
                    await settle(5);
                    steps.push("onDrop finished");
                }
            });

            await model.openPicker();
            steps.push("openPicker resolved");

            expect(steps).toEqual(["onDrop finished", "openPicker resolved"]);
        });

        it.each([
            ["cancelled", undefined],
            ["returned no files", [] as File[]]
        ])("emits nothing when the picker is %s", async (_, reply) => {
            await stubMessages({ "App.SelectFiles": vi.fn(async () => reply) });
            const onDrop = vi.fn();
            const { model } = await mount(DropZone, { id: "drop", onDrop });

            await model.openPicker();

            expect(onDrop).not.toHaveBeenCalled();
        });
    });
});

// The filter as <input accept> reads it, checked after the pick.
describe("isAcceptedFile", () => {
    it.each([
        ["an extension", ".zip", "survey.ZIP", "", true],
        ["a wildcard extension", "*.zip", "survey.zip", "", true],
        ["a bare extension", "zip", "survey.zip", "", true],
        ["another extension", ".zip", "survey.tar", "", false],
        ["a MIME type", "text/plain", "notes", "text/plain", true],
        ["another MIME type", "text/plain", "notes", "text/csv", false],
        ["a MIME family", "image/*", "site", "image/png", true],
        ["another MIME family", "image/*", "notes", "text/plain", false],
        ["one of a list", ".png, .jpg ,image/gif", "a.jpg", "", true],
        ["anything", "*", "anything.bin", "", true],
        ["anything, written *.*", "*.*", "anything.bin", "", true],
        ["no filter", "", "anything.bin", "", true]
    ])("checks %s", (_case, filter, name, type, accepted) => {
        expect(isAcceptedFile(new File(["x"], name, { type }), filter)).toBe(accepted);
    });
});
