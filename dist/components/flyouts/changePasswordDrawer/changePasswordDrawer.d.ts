import { ButtonModel, EditDrawerModel, TextFieldModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type ChangePasswordDrawerLabels = {
    ownTitle: string;
    userTitle: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    mismatch: string;
    cancel: string;
    apply: string;
};
type ChangePasswordDrawerStruct = UIBaseStruct<{
    props: {
        open: boolean;
        isOwnPassword: boolean;
        labels: Partial<ChangePasswordDrawerLabels>;
        _currentPassword: string;
        _newPassword: string;
        _confirmPassword: string;
        __closedByHide: boolean;
    };
    children: {
        editDrawer: EditDrawerModel;
        currentPasswordField: TextFieldModel;
        newPasswordField: TextFieldModel;
        confirmPasswordField: TextFieldModel;
        cancelButton: ButtonModel;
        applyButton: ButtonModel;
    };
    methods: {
        show: () => void;
        hide: () => void;
        _ContentView: () => React.JSX.Element;
        _FooterView: () => React.JSX.Element;
    };
    events: {
        onApply: (currentPassword: string, newPassword: string) => UECA.MaybePromise;
        onCancel: () => UECA.MaybePromise;
    };
}>;
type ChangePasswordDrawerParams = UIBaseParams<ChangePasswordDrawerStruct>;
type ChangePasswordDrawerModel = UIBaseModel<ChangePasswordDrawerStruct>;
declare function useChangePasswordDrawer(params?: ChangePasswordDrawerParams): ChangePasswordDrawerModel;
declare const ChangePasswordDrawer: (params: UECA.ComponentElementParams<ChangePasswordDrawerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { ChangePasswordDrawerLabels, ChangePasswordDrawerParams, ChangePasswordDrawerModel, useChangePasswordDrawer, ChangePasswordDrawer };
