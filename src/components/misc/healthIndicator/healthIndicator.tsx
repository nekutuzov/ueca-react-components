import * as UECA from "ueca-react";
import { Icon, UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase, IconName } from "ueca-react-components";
import "./healthIndicator.css";

type HealthIndicatorStatus = "ok" | "warning" | "critical" | "unknown";

type HealthIndicatorSize = "medium" | "large";

// A state of health as a face beside its word: smiling, flat or frowning, in the status colour. The
// face changes shape with the state as well as colour, and the word is always there, so it reads
// without colour.
type HealthIndicatorStruct = UIBaseStruct<{
    props: {
        status: HealthIndicatorStatus;
        // The word beside the face; left unset it is the status's own.
        labelView: React.ReactNode;
        // Lines under the word — counts, a timestamp.
        detailView: React.ReactNode;
        size: HealthIndicatorSize;
        // The word for each status, for an app in another language; any left out keep their English
        // default.
        labels: Partial<Record<HealthIndicatorStatus, string>>;
    };
}>;

type HealthIndicatorParams = UIBaseParams<HealthIndicatorStruct>;
type HealthIndicatorModel = UIBaseModel<HealthIndicatorStruct>;

const FACES: Record<HealthIndicatorStatus, IconName> = {
    ok: "healthOk",
    warning: "healthWarning",
    critical: "healthCritical",
    unknown: "healthUnknown"
};

const LABELS: Record<HealthIndicatorStatus, string> = {
    ok: "Healthy",
    warning: "Degraded",
    critical: "Critical",
    unknown: "Unknown"
};

function useHealthIndicator(params?: HealthIndicatorParams): HealthIndicatorModel {
    const struct: HealthIndicatorStruct = {
        props: {
            id: useHealthIndicator.name,
            status: "unknown",
            labelView: undefined,
            detailView: undefined,
            size: "large",
            labels: undefined
        },

        View: () => {
            const status = model.status ?? "unknown";
            return (
                <div
                    id={model.htmlId()}
                    className={`ueca-health-indicator ueca-health-indicator-${status} ueca-health-indicator-${model.size}`}
                >
                    <Icon name={FACES[status]} size={model.size === "large" ? "4xl" : "2xl"} className="ueca-health-indicator-face" />
                    <div className="ueca-health-indicator-text">
                        <div className="ueca-health-indicator-label">{model.labelView ?? model.labels?.[status] ?? LABELS[status]}</div>
                        {model.detailView && <div className="ueca-health-indicator-detail">{model.detailView}</div>}
                    </div>
                </div>
            );
        }
    };

    const model = useUIBase(struct, params);
    return model;
}

const HealthIndicator = UECA.getFC(useHealthIndicator);

export {
    HealthIndicatorStatus, HealthIndicatorSize, HealthIndicatorParams, HealthIndicatorModel, useHealthIndicator,
    HealthIndicator
};
