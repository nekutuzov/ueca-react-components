import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type StatusIntent = "success" | "info" | "warning" | "error" | "primary" | "none";
type StatusVariant = "soft" | "outlined" | "solid" | "bare";
type StatusLabelStruct = UIBaseStruct<{
    props: {
        intent: StatusIntent;
        variant: StatusVariant;
        labelView: React.ReactNode;
        showDot: boolean;
        iconView: React.ReactNode;
        title: string;
    };
}>;
type StatusLabelParams = UIBaseParams<StatusLabelStruct>;
type StatusLabelModel = UIBaseModel<StatusLabelStruct>;
declare function useStatusLabel(params?: StatusLabelParams): StatusLabelModel;
declare const StatusLabel: (params: UECA.ComponentElementParams<StatusLabelStruct, UECA.BusMessages>) => UECA.ReactElement;
export { StatusIntent, StatusVariant, StatusLabelParams, StatusLabelModel, useStatusLabel, StatusLabel };
