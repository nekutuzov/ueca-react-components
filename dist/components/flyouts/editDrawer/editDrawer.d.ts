import { ButtonModel, DrawerModel, EditBaseModel, EditBaseParams, EditBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type EditDrawerMode = "view" | "edit";
type EditDrawerStruct = EditBaseStruct<{
    props: {
        open: boolean;
        titleView: React.ReactNode;
        contentView: React.ReactNode;
        mode: EditDrawerMode;
        footerView: React.ReactNode;
        showDeleteButton: boolean;
        deleteConfirmation: boolean;
        width: number;
        __resolveShowModal: (value: boolean) => void;
        __closedByFooter: boolean;
    };
    children: {
        drawer: DrawerModel;
        deleteButton: ButtonModel;
        cancelButton: ButtonModel;
        saveButton: ButtonModel;
        okButton: ButtonModel;
    };
    methods: {
        show: () => void;
        hide: () => void;
        showModal: () => Promise<boolean>;
        _FooterView: () => React.JSX.Element;
    };
    events: {
        onOpen: () => UECA.MaybePromise;
        onClose: () => UECA.MaybePromise;
        onSave: () => UECA.MaybePromise;
        onCancel: () => UECA.MaybePromise;
        onDelete: () => Promise<boolean>;
    };
}>;
type EditDrawerParams = EditBaseParams<EditDrawerStruct>;
type EditDrawerModel = EditBaseModel<EditDrawerStruct>;
declare function useEditDrawer(params?: EditDrawerParams): EditDrawerModel;
declare const EditDrawer: (params: UECA.ComponentElementParams<EditDrawerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { EditDrawerMode, EditDrawerParams, EditDrawerModel, useEditDrawer, EditDrawer };
