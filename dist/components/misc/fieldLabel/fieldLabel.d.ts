import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type FieldLabelStruct = UIBaseStruct<{
    props: {
        labelView: React.ReactNode;
        hintView: React.ReactNode;
        secondaryView: React.ReactNode;
    };
}>;
type FieldLabelParams = UIBaseParams<FieldLabelStruct>;
type FieldLabelModel = UIBaseModel<FieldLabelStruct>;
declare function useFieldLabel(params?: FieldLabelParams): FieldLabelModel;
declare const FieldLabel: (params: UECA.ComponentElementParams<FieldLabelStruct, UECA.BusMessages>) => UECA.ReactElement;
declare function fieldLabelText(labelView: React.ReactNode): string | undefined;
export { FieldLabelParams, FieldLabelModel, useFieldLabel, FieldLabel, fieldLabelText };
