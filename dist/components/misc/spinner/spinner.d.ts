import { UIBaseModel, UIBaseParams, UIBaseStruct, Palette } from '../../../index';
import * as UECA from "ueca-react";
type SpinnerStruct = UIBaseStruct<{
    props: {
        visible: boolean;
        size: number | string;
        thickness: number;
        value: number;
        variant: "determinate" | "indeterminate";
        color: Palette;
        delayTime: number;
        _visible: boolean;
        __delayTimer: number;
    };
}>;
type SpinnerParams = UIBaseParams<SpinnerStruct>;
type SpinnerModel = UIBaseModel<SpinnerStruct>;
declare function useSpinner(params?: SpinnerParams): SpinnerModel;
declare const Spinner: (params: UECA.ComponentElementParams<SpinnerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { SpinnerModel, SpinnerParams, useSpinner, Spinner };
