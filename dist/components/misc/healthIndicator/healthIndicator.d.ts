import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type HealthIndicatorStatus = "ok" | "warning" | "critical" | "unknown";
type HealthIndicatorSize = "medium" | "large";
type HealthIndicatorStruct = UIBaseStruct<{
    props: {
        status: HealthIndicatorStatus;
        labelView: React.ReactNode;
        detailView: React.ReactNode;
        size: HealthIndicatorSize;
        labels: Partial<Record<HealthIndicatorStatus, string>>;
    };
}>;
type HealthIndicatorParams = UIBaseParams<HealthIndicatorStruct>;
type HealthIndicatorModel = UIBaseModel<HealthIndicatorStruct>;
declare function useHealthIndicator(params?: HealthIndicatorParams): HealthIndicatorModel;
declare const HealthIndicator: (params: UECA.ComponentElementParams<HealthIndicatorStruct, UECA.BusMessages>) => UECA.ReactElement;
export { HealthIndicatorStatus, HealthIndicatorSize, HealthIndicatorParams, HealthIndicatorModel, useHealthIndicator, HealthIndicator };
