import { StatusIntent, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type SegmentBarSegment = {
    key: string;
    label: string;
    value: number;
    intent: StatusIntent;
};
type SegmentBarStruct = UIBaseStruct<{
    props: {
        segments: SegmentBarSegment[];
        showLegend: boolean;
        ariaLabel: string;
    };
}>;
type SegmentBarParams = UIBaseParams<SegmentBarStruct>;
type SegmentBarModel = UIBaseModel<SegmentBarStruct>;
declare function useSegmentBar(params?: SegmentBarParams): SegmentBarModel;
declare const SegmentBar: (params: UECA.ComponentElementParams<SegmentBarStruct, UECA.BusMessages>) => UECA.ReactElement;
export { SegmentBarSegment, SegmentBarParams, SegmentBarModel, useSegmentBar, SegmentBar };
