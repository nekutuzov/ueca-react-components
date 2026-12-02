import { EditBaseModel, EditBaseParams, EditBaseStruct, Palette } from '../../../index';
import * as UECA from "ueca-react";
type SwitchSize = "small" | "medium" | "large";
type SwitchStruct = EditBaseStruct<{
    props: {
        checked: boolean;
        labelView: React.ReactNode;
        ariaLabel: string;
        disabled: boolean;
        readOnly: boolean;
        color: Palette;
        size: SwitchSize;
        helperTextView: React.ReactNode;
    };
    events: {
        onChange: (checked: boolean, source: SwitchModel) => UECA.MaybePromise;
    };
}>;
type SwitchParams = EditBaseParams<SwitchStruct>;
type SwitchModel = EditBaseModel<SwitchStruct>;
declare function useSwitch(params?: SwitchParams): SwitchModel;
declare const Switch: (params: UECA.ComponentElementParams<SwitchStruct, UECA.BusMessages>) => UECA.ReactElement;
export { SwitchModel, SwitchParams, SwitchSize, useSwitch, Switch };
