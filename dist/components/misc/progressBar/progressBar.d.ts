import { UIBaseModel, UIBaseParams, UIBaseStruct, Palette } from '../../../index';
import * as UECA from "ueca-react";
type ProgressBarStruct = UIBaseStruct<{
    props: {
        value: number;
        percentage: boolean;
        color: Palette;
    };
}>;
type ProgressBarParams = UIBaseParams<ProgressBarStruct>;
type ProgressBarModel = UIBaseModel<ProgressBarStruct>;
declare function useProgressBar(params?: ProgressBarParams): ProgressBarModel;
declare const ProgressBar: (params: UECA.ComponentElementParams<ProgressBarStruct, UECA.BusMessages>) => UECA.ReactElement;
export { ProgressBarModel, ProgressBarParams, useProgressBar, ProgressBar };
