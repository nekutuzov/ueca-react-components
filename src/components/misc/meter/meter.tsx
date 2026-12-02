import * as UECA from "ueca-react";
import { StatusIntent, UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase } from "ueca-react-components";
import "./meter.css";

// One ratio against its limit — how full a volume is. Not a ProgressBar: a measurement never runs
// indeterminate, and its colour carries severity, on a track stepped from that same colour so the
// state reads across the whole bar rather than only its filled part.
type MeterStruct = UIBaseStruct<{
    props: {
        // 0–100.
        value: number;
        intent: StatusIntent;
        ariaLabel: string;
    };
}>;

type MeterParams = UIBaseParams<MeterStruct>;
type MeterModel = UIBaseModel<MeterStruct>;

function useMeter(params?: MeterParams): MeterModel {
    const struct: MeterStruct = {
        props: {
            id: useMeter.name,
            value: 0,
            intent: "info",
            ariaLabel: undefined
        },

        View: () => {
            const value = Math.min(Math.max(model.value ?? 0, 0), 100);
            return (
                <div
                    id={model.htmlId()}
                    className={`ueca-meter ueca-meter-${model.intent}`}
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(value)}
                    aria-label={model.ariaLabel}
                >
                    <div className="ueca-meter-fill" style={{ width: `${value}%` }} />
                </div>
            );
        }
    };

    const model = useUIBase(struct, params);
    return model;
}

const Meter = UECA.getFC(useMeter);

export { MeterParams, MeterModel, useMeter, Meter };
