import { EditBaseModel, EditBaseParams, EditBaseStruct, Palette } from '../../../index';
import * as UECA from "ueca-react";
type CheckboxSize = "small" | "medium" | "large";
type CheckboxStruct = EditBaseStruct<{
    props: {
        checked: boolean;
        labelView: React.ReactNode;
        ariaLabel: string;
        disabled: boolean;
        readOnly: boolean;
        indeterminate: boolean;
        required: boolean;
        color: Palette;
        size: CheckboxSize;
        helperTextView: React.ReactNode;
        __inputRef: React.RefObject<HTMLInputElement>;
    };
    events: {
        onChange: (checked: boolean, source: CheckboxModel) => UECA.MaybePromise;
    };
}>;
type CheckboxParams = EditBaseParams<CheckboxStruct>;
type CheckboxModel = EditBaseModel<CheckboxStruct>;
declare function useCheckbox(params?: CheckboxParams): CheckboxModel;
declare const Checkbox: (params: UECA.ComponentElementParams<CheckboxStruct, UECA.BusMessages>) => UECA.ReactElement;
export { CheckboxModel, CheckboxParams, CheckboxSize, useCheckbox, Checkbox };
