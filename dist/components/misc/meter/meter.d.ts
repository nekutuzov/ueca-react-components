import { StatusIntent, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type MeterStruct = UIBaseStruct<{
    props: {
        value: number;
        intent: StatusIntent;
        ariaLabel: string;
    };
}>;
type MeterParams = UIBaseParams<MeterStruct>;
type MeterModel = UIBaseModel<MeterStruct>;
declare function useMeter(params?: MeterParams): MeterModel;
declare const Meter: (params: UECA.ComponentElementParams<MeterStruct, UECA.BusMessages>) => UECA.ReactElement;
export { MeterParams, MeterModel, useMeter, Meter };
