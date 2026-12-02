import { UIBaseModel, UIBaseParams, UIBaseStruct, Placement } from '../../../index';
import * as UECA from "ueca-react";
type FieldHintStruct = UIBaseStruct<{
    props: {
        contentView: React.ReactNode;
        placement: Placement;
        size: "xs" | "sm" | "md";
    };
}>;
type FieldHintParams = UIBaseParams<FieldHintStruct>;
type FieldHintModel = UIBaseModel<FieldHintStruct>;
declare function useFieldHint(params?: FieldHintParams): FieldHintModel;
declare const FieldHint: (params: UECA.ComponentElementParams<FieldHintStruct, UECA.BusMessages>) => UECA.ReactElement;
export { FieldHintParams, FieldHintModel, useFieldHint, FieldHint };
