import * as UECA from "ueca-react";
import {
    ButtonModel, Col, DialogModel, Icon, ProgressBarModel, Row, UIBaseModel, UIBaseParams, UIBaseStruct, useButton,
    useDialog, useProgressBar, useUIBase
} from "ueca-react-components";
import "./uploadProgressDialog.css";

// The modal progress of one upload, on Dialog: the file's name and size, "Uploading… N%" over a bar,
// then "Processing…" over a running bar while the owner deals with the uploaded file, and Cancel.
//
// The owner drives it: `open`, `progress` and `processing` are its to set, from whatever transfers
// the file. Cancel, the × and Escape all raise onCancel; a click on the backdrop does not, so a stray
// click cannot abandon an upload. onCancel also fires when the OWNER closes the dialog (a Dialog
// reports every close), so an owner reads it as "if still uploading, stop".

// The dialog's words, for an app in another language. Any left out keep their English default;
// {percent} is filled in.
type UploadProgressDialogLabels = {
    title: string;
    uploading: string;
    processing: string;
    cancel: string;
};

const DEFAULT_LABELS: UploadProgressDialogLabels = {
    title: "Uploading file",
    uploading: "Uploading… {percent}%",
    processing: "Processing…",
    cancel: "Cancel"
};

type UploadProgressDialogStruct = UIBaseStruct<{
    props: {
        open: boolean;
        fileName: string;
        // In bytes; shown beside the name when given.
        fileSize: number;
        // 0..100 while uploading.
        progress: number;
        // The upload is done and the owner is processing it: the bar runs without a figure.
        processing: boolean;
        labels: Partial<UploadProgressDialogLabels>;
    };

    children: {
        dialog: DialogModel;
        progressBar: ProgressBarModel;
        cancelButton: ButtonModel;
    };

    methods: {
        _statusText: () => string;
    };

    events: {
        onCancel: () => UECA.MaybePromise;
    };
}>;

type UploadProgressDialogParams = UIBaseParams<UploadProgressDialogStruct>;
type UploadProgressDialogModel = UIBaseModel<UploadProgressDialogStruct>;

function useUploadProgressDialog(params?: UploadProgressDialogParams): UploadProgressDialogModel {
    const struct: UploadProgressDialogStruct = {
        props: {
            id: useUploadProgressDialog.name,
            open: false,
            fileName: undefined,
            fileSize: undefined,
            progress: 0,
            processing: false,
            labels: undefined
        },

        children: {
            dialog: useDialog({
                open: UECA.bind(() => model, "open"),
                backdropClose: false,
                fullWidth: true,
                titleView: () => (
                    <Row spacing="small" verticalAlign="center">
                        <span className="ueca-upload-progress-icon">
                            <Icon name="upload" size="inherit" color="primary.main" />
                        </span>
                        <span>{_text().title}</span>
                    </Row>
                ),
                contentView: () => (
                    <Col spacing="small">
                        <Row spacing="small" verticalAlign="center">
                            <strong className="ueca-upload-progress-file">{model.fileName ?? ""}</strong>
                            {model.fileSize > 0 &&
                                <span className="ueca-upload-progress-size">{_byteSize(model.fileSize)}</span>}
                        </Row>
                        <div className="ueca-upload-progress-status" aria-live="polite">{model._statusText()}</div>
                        <model.progressBar.View />
                    </Col>
                ),
                actionView: () => (
                    <Row horizontalAlign="right" spacing="default">
                        <model.cancelButton.View />
                    </Row>
                ),
                onClose: async () => { await model.onCancel?.(); }
            }),

            progressBar: useProgressBar({
                percentage: true,
                // No figure while processing: an indeterminate bar says "working" without a number that
                // would sit at 100% for as long as the owner takes.
                value: () => model.processing ? undefined : model.progress
            }),

            // The chip every dialog answer wears: outlined, on the 24px rung.
            cancelButton: useButton({
                contentView: () => _text().cancel,
                variant: "outlined",
                size: "xsmall",
                onClick: async () => { await model.onCancel?.(); }
            })
        },

        methods: {
            _statusText: () => model.processing
                ? _text().processing
                : _text().uploading.replace("{percent}", String(Math.round(model.progress ?? 0)))
        },

        View: () => <model.dialog.View />
    };

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    function _text(): UploadProgressDialogLabels {
        return { ...DEFAULT_LABELS, ...model.labels };
    }
}

// A byte count as people read it: "1.5 MB", "640 KB", "12 B". Under ten of a unit keeps one decimal,
// so 1.5 MB does not read as 2 MB.
function _byteSize(bytes: number): string {
    const units: [string, number][] = [["TB", 1024 ** 4], ["GB", 1024 ** 3], ["MB", 1024 ** 2], ["KB", 1024], ["B", 1]];
    const [unit, size] = units.find(([, step]) => bytes >= step) ?? units[units.length - 1];
    const value = bytes / size;
    const digits = unit !== "B" && value < 10 ? 1 : 0;
    return `${value.toLocaleString(undefined, { maximumFractionDigits: digits })} ${unit}`;
}

const UploadProgressDialog = UECA.getFC(useUploadProgressDialog);

export {
    UploadProgressDialogLabels, UploadProgressDialogParams, UploadProgressDialogModel, useUploadProgressDialog,
    UploadProgressDialog
};
