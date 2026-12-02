import * as UECA from "ueca-react";
import { BaseModel, BaseParams, BaseStruct, useBase, asyncSafe } from "ueca-react-components";
import "./dropZone.css";

// A reusable full-area file drop target. Owns the drag/over state, the dimmed backdrop, the
// hide transition, and a click-to-pick fallback (via selectFiles). The caller supplies the
// inner content (e.g. a drop card) via contentView and handles dropped files via onDrop.
//
// `fileMask` and `multiple` hold for every file, dropped or picked. A drop never passed through the
// picker, and a picker only OFFERS its filter ("All files" is one click away), so each file is checked
// against the mask: one it refuses goes to onReject, for the owner to say why, and never reaches
// onDrop. Unless `multiple`, onDrop hears only the first file taken, however many were dropped.
type DropZoneStruct = BaseStruct<{
    props: {
        contentView: React.ReactNode;
        hidden: boolean;       // hide (fade out + ignore pointer) once content is loaded
        fileMask: string;      // the files taken: the picker's filter, checked again on every file
        multiple: boolean;
        _dragOver: boolean;    // internal: drag-hover visual state
    };

    events: {
        onDrop: (files: File[], source: DropZoneModel) => UECA.MaybePromise;
        // The files, dropped or picked, that fileMask refuses.
        onReject: (files: File[], source: DropZoneModel) => UECA.MaybePromise;
    };

    methods: {
        openPicker: () => Promise<void>;  // open the native file dialog (wire to your own pick button)
    };
}>;

type DropZoneParams = BaseParams<DropZoneStruct>;
type DropZoneModel = BaseModel<DropZoneStruct>;

function useDropZone(params?: DropZoneParams): DropZoneModel {
    const struct: DropZoneStruct = {
        props: {
            id: useDropZone.name,
            contentView: undefined,
            hidden: false,
            fileMask: "*",
            multiple: false,
            _dragOver: false
        },

        methods: {
            openPicker: async () => {
                const files = await model.selectFiles(model.fileMask, model.multiple);
                if (files?.length) {
                    await _take(files);
                }
            }
        },

        View: () => (
            <div
                id={model.htmlId()}
                className={"ueca-dropzone" + (model.hidden ? " ueca-hidden" : "") + (model._dragOver ? " ueca-over" : "")}
                onDragEnter={(e) => {
                    e.preventDefault();
                    model._dragOver = true;
                }}
                onDragOver={(e) => {
                    e.preventDefault();
                    model._dragOver = true;
                }}
                onDragLeave={(e) => {
                    e.preventDefault();
                    if (!e.relatedTarget) {
                        model._dragOver = false;
                    }
                }}
                onDrop={_onDrop}
            >
                {model.contentView}
            </div>
        )
    };

    const model = useBase(struct, params);
    return model;

    // Private methods
    function _onDrop(e: React.DragEvent) {
        e.preventDefault();
        model._dragOver = false;
        const files = e.dataTransfer?.files;
        if (files && files.length) {
            asyncSafe(async () => await _take(Array.from(files)));
        }
    }

    // What the mask refuses to onReject, then the rest to onDrop: all of them with `multiple`, the
    // first otherwise. A drop of three files on a single-file zone handed onDrop all three.
    async function _take(files: File[]) {
        const accepted = files.filter((file) => isAcceptedFile(file, model.fileMask));
        const rejected = files.filter((file) => !accepted.includes(file));
        if (rejected.length && model.onReject) {
            await model.onReject(rejected, model);
        }
        const taken = model.multiple ? accepted : accepted.slice(0, 1);
        if (taken.length && model.onDrop) {
            await model.onDrop(taken, model);
        }
    }
}

// Whether a file is one an `accept` filter names: extensions (".zip", "*.zip"), MIME types
// ("text/plain") and MIME families ("image/*"), comma-separated, as <input accept> takes them. "*",
// "*.*" and an empty filter accept anything.
function isAcceptedFile(file: File, filter: string): boolean {
    const tokens = (filter ?? "").split(",").map((token) => token.trim().toLowerCase()).filter((token) => token);
    if (!tokens.length) {
        return true;
    }
    const fileName = file.name.toLowerCase();
    const fileType = (file.type ?? "").toLowerCase();
    return tokens.some((token) => {
        if (token === "*" || token === "*.*") {
            return true;
        }
        if (token.startsWith("*.") || token.startsWith(".")) {
            return fileName.endsWith(token.substring(token.indexOf(".")));
        }
        if (token.endsWith("/*")) {
            return fileType.startsWith(token.substring(0, token.length - 1));
        }
        if (token.includes("/")) {
            return fileType === token;
        }
        // A bare word ("zip") is an extension without its dot.
        return fileName.endsWith("." + token);
    });
}

const DropZone = UECA.getFC(useDropZone);

export { DropZoneModel, DropZoneParams, useDropZone, DropZone, isAcceptedFile };
