import { ButtonModel, DialogModel, ProgressBarModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type UploadProgressDialogLabels = {
    title: string;
    uploading: string;
    processing: string;
    cancel: string;
};
type UploadProgressDialogStruct = UIBaseStruct<{
    props: {
        open: boolean;
        fileName: string;
        fileSize: number;
        progress: number;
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
declare function useUploadProgressDialog(params?: UploadProgressDialogParams): UploadProgressDialogModel;
declare const UploadProgressDialog: (params: UECA.ComponentElementParams<UploadProgressDialogStruct, UECA.BusMessages>) => UECA.ReactElement;
export { UploadProgressDialogLabels, UploadProgressDialogParams, UploadProgressDialogModel, useUploadProgressDialog, UploadProgressDialog };
