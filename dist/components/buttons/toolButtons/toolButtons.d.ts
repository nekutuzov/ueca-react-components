import { ButtonModel, ButtonParams, IconButtonModel, IconButtonParams } from '../../../index';
import * as UECA from "ueca-react";
type ElementParams<TParams> = TParams & Pick<UECA.ComponentElementParams<UECA.GeneralComponentStruct>, "render">;
declare function useSaveButton(params?: ButtonParams): ButtonModel;
declare const SaveButton: (params: ElementParams<ButtonParams>) => UECA.ReactElement;
declare function useAddNewButton(params?: ButtonParams): ButtonModel;
declare const AddNewButton: (params: ElementParams<ButtonParams>) => UECA.ReactElement;
declare function useEditButton(params?: ButtonParams): ButtonModel;
declare const EditButton: (params: ElementParams<ButtonParams>) => UECA.ReactElement;
type CancelButtonParams = ButtonParams & {
    skipConfirmation?: boolean;
};
declare function useCancelButton(params?: CancelButtonParams): ButtonModel;
declare const CancelButton: (params: ElementParams<CancelButtonParams>) => UECA.ReactElement;
type DeleteButtonParams = ButtonParams & {
    showDialog?: boolean;
    dialogTitle?: string;
    dialogMessage?: string;
};
declare function useDeleteButton(params?: DeleteButtonParams): ButtonModel;
declare const DeleteButton: (params: ElementParams<DeleteButtonParams>) => UECA.ReactElement;
declare function useRefreshButton(params?: IconButtonParams): IconButtonModel;
declare const RefreshButton: (params: ElementParams<IconButtonParams>) => UECA.ReactElement;
export { CancelButtonParams, DeleteButtonParams, useSaveButton, SaveButton, useAddNewButton, AddNewButton, useEditButton, EditButton, useCancelButton, CancelButton, useDeleteButton, DeleteButton, useRefreshButton, RefreshButton };
