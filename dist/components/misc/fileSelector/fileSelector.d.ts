import { BaseModel, BaseParams, BaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type FileSelectorStruct = BaseStruct<{
    methods: {
        select: (fileMask: string, multiselect?: boolean) => Promise<File[]>;
    };
}>;
type FileSelectorParams = BaseParams<FileSelectorStruct>;
type FileSelectorModel = BaseModel<FileSelectorStruct>;
declare function useFileSelector(params?: FileSelectorParams): FileSelectorModel;
declare const FileSelector: (params: UECA.ComponentElementParams<FileSelectorStruct, UECA.BusMessages>) => UECA.ReactElement;
export { FileSelectorModel, FileSelectorParams, useFileSelector, FileSelector };
