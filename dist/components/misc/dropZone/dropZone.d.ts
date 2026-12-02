import { BaseModel, BaseParams, BaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type DropZoneStruct = BaseStruct<{
    props: {
        contentView: React.ReactNode;
        hidden: boolean;
        fileMask: string;
        multiple: boolean;
        _dragOver: boolean;
    };
    events: {
        onDrop: (files: File[], source: DropZoneModel) => UECA.MaybePromise;
        onReject: (files: File[], source: DropZoneModel) => UECA.MaybePromise;
    };
    methods: {
        openPicker: () => Promise<void>;
    };
}>;
type DropZoneParams = BaseParams<DropZoneStruct>;
type DropZoneModel = BaseModel<DropZoneStruct>;
declare function useDropZone(params?: DropZoneParams): DropZoneModel;
declare function isAcceptedFile(file: File, filter: string): boolean;
declare const DropZone: (params: UECA.ComponentElementParams<DropZoneStruct, UECA.BusMessages>) => UECA.ReactElement;
export { DropZoneModel, DropZoneParams, useDropZone, DropZone, isAcceptedFile };
