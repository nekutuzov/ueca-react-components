import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type AvailabilityBarLabels = {
    available: string;
    notChecked: string;
};
type AvailabilityBarStruct = UIBaseStruct<{
    props: {
        values: (number | null)[];
        windowLabel: string;
        labels: Partial<AvailabilityBarLabels>;
    };
}>;
type AvailabilityBarParams = UIBaseParams<AvailabilityBarStruct>;
type AvailabilityBarModel = UIBaseModel<AvailabilityBarStruct>;
declare function useAvailabilityBar(params?: AvailabilityBarParams): AvailabilityBarModel;
declare const AvailabilityBar: (params: UECA.ComponentElementParams<AvailabilityBarStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AvailabilityBarLabels, AvailabilityBarParams, AvailabilityBarModel, useAvailabilityBar, AvailabilityBar };
