import * as UECA from "ueca-react";
import { UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase } from "ueca-react-components";
import "./availabilityBar.css";

// How available something was over a window, one thin bar per bucket: full colour where it answered
// throughout, the warning colour where it missed part of the bucket, the error colour where it
// missed most of it, and blank where nothing was checked. The average rides the tooltip and the
// accessible name, so the bars are never the only way to read it.
// The summary's words, for an app in another language. Any left out keep their English default;
// {percent} and {window} are filled in.
type AvailabilityBarLabels = {
    available: string;
    notChecked: string;
};

const DEFAULT_LABELS: AvailabilityBarLabels = {
    available: "Available {percent}% of {window}",
    notChecked: "Not checked in {window}"
};

type AvailabilityBarStruct = UIBaseStruct<{
    props: {
        // 0..1 per bucket, oldest first; null where no check ran.
        values: (number | null)[];
        // The window the buckets span, for the summary ("the last 24 hours").
        windowLabel: string;
        labels: Partial<AvailabilityBarLabels>;
    };
}>;

type AvailabilityBarParams = UIBaseParams<AvailabilityBarStruct>;
type AvailabilityBarModel = UIBaseModel<AvailabilityBarStruct>;

// A bucket counts as fully up at 99.9%, and as mostly down below 90%.
const FULL = 0.999;
const PARTIAL = 0.9;

function useAvailabilityBar(params?: AvailabilityBarParams): AvailabilityBarModel {
    const struct: AvailabilityBarStruct = {
        props: {
            id: useAvailabilityBar.name,
            values: [],
            windowLabel: "the last 24 hours",
            labels: undefined
        },

        View: () => {
            const summary = _summary();
            return (
                <span
                    id={model.htmlId()}
                    className="ueca-availability"
                    role="img"
                    aria-label={summary}
                    tabIndex={0}
                    {...model.tooltipProps(summary)}
                >
                    {(model.values ?? []).map((value, index) => (
                        <span key={index} className={"ueca-availability-bucket " + _bucketClass(value)} />
                    ))}
                </span>
            );
        }
    };

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    function _bucketClass(value: number | null): string {
        if (value === null || value === undefined) {
            return "ueca-availability-unchecked";
        }
        if (value >= FULL) {
            return "ueca-availability-up";
        }
        return value >= PARTIAL ? "ueca-availability-partial" : "ueca-availability-down";
    }

    function _summary(): string {
        const text = { ...DEFAULT_LABELS, ...model.labels };
        const checked = (model.values ?? []).filter((value): value is number => value !== null && value !== undefined);
        if (!checked.length) {
            return text.notChecked.replace("{window}", model.windowLabel);
        }
        const average = checked.reduce((sum, value) => sum + value, 0) / checked.length * 100;
        const percent = average >= 99.95 ? "100" : average.toLocaleString(undefined, { maximumFractionDigits: 1 });
        return text.available.replace("{percent}", percent).replace("{window}", model.windowLabel);
    }
}

const AvailabilityBar = UECA.getFC(useAvailabilityBar);

export { AvailabilityBarLabels, AvailabilityBarParams, AvailabilityBarModel, useAvailabilityBar, AvailabilityBar };
