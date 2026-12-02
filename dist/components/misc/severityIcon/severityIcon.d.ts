import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type SeverityIconStruct = UIBaseStruct<{
    props: {
        severity: "success" | "info" | "warning" | "error" | "none";
        size: number;
        color?: string;
    };
}>;
type SeverityIconParams = UIBaseParams<SeverityIconStruct>;
type SeverityIconModel = UIBaseModel<SeverityIconStruct>;
declare function useSeverityIcon(params?: SeverityIconParams): SeverityIconModel;
declare const SeverityIcon: (params: UECA.ComponentElementParams<SeverityIconStruct, UECA.BusMessages>) => UECA.ReactElement;
export { SeverityIconModel, SeverityIconParams, useSeverityIcon, SeverityIcon };
