import { EditBaseModel, EditBaseParams, EditBaseStruct, Palette } from '../../../index';
import * as UECA from "ueca-react";
type RadioOption<T = string> = {
    value: T;
    label: string;
    disabled?: boolean;
};
type RadioOrientation = "row" | "column";
type RadioSize = "small" | "medium" | "large";
type RadioGroupStruct<T = string> = EditBaseStruct<{
    props: {
        labelView: React.ReactNode;
        ariaLabel: string;
        value: T;
        options: RadioOption<T>[];
        disabled: boolean;
        helperTextView: string;
        orientation: RadioOrientation;
        size: RadioSize;
        required: boolean;
        fullWidth: boolean;
        color: Palette;
    };
    events: {
        onChange: (value: T, source: RadioGroupModel<T>) => UECA.MaybePromise;
        onFocus: (source: RadioGroupModel<T>) => UECA.MaybePromise;
        onBlur: (source: RadioGroupModel<T>) => UECA.MaybePromise;
    };
}>;
type RadioGroupParams<T = string> = EditBaseParams<RadioGroupStruct<T>>;
type RadioGroupModel<T = string> = EditBaseModel<RadioGroupStruct<T>>;
declare function useRadioGroup<T = string>(params?: RadioGroupParams<T>): RadioGroupModel<T>;
declare const RadioGroup: <T = string>(params: UECA.ComponentElementParams<RadioGroupStruct<T>, UECA.BusMessages>) => UECA.ReactElement;
export { RadioGroupModel, RadioOption, RadioGroupParams, RadioOrientation, RadioSize, useRadioGroup, RadioGroup };
