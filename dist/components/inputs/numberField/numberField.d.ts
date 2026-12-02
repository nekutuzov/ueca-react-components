import { EditBaseModel, EditBaseParams, EditBaseStruct, TextFieldModel } from '../../../index';
import * as UECA from "ueca-react";
type NumberStyle = "int" | "float" | "hex";
type NumberFieldStruct = EditBaseStruct<{
    props: {
        value: number;
        numberStyle: NumberStyle;
        digits: number;
        min: number;
        max: number;
        spinButtons: boolean;
        labelView: React.ReactNode;
        ariaLabel: string;
        placeholder: string;
        disabled: boolean;
        readOnly: boolean;
        required: boolean;
        fullWidth: boolean;
        helperTextView: React.ReactNode;
        _text: string;
    };
    children: {
        input: TextFieldModel;
    };
    events: {
        onChange: (value: number, source: NumberFieldModel) => UECA.MaybePromise;
    };
}>;
type NumberFieldParams = EditBaseParams<NumberFieldStruct>;
type NumberFieldModel = EditBaseModel<NumberFieldStruct>;
declare function useNumberField(params?: NumberFieldParams): NumberFieldModel;
declare const NumberField: (params: UECA.ComponentElementParams<NumberFieldStruct, UECA.BusMessages>) => UECA.ReactElement;
export { NumberFieldModel, NumberFieldParams, NumberStyle, useNumberField, NumberField };
