import * as UECA from "ueca-react";
import { StatusIntent, UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase } from "ueca-react-components";
import "./segmentBar.css";

// A whole split into a few parts — sites by health — as one bar, with a legend that names every
// part and its count, so no part is identified by colour alone. Parts with nothing in them keep
// their legend entry (a zero is information) but draw no segment.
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

function useSegmentBar(params?: SegmentBarParams): SegmentBarModel {
    const struct: SegmentBarStruct = {
        props: {
            id: useSegmentBar.name,
            segments: [],
            showLegend: true,
            ariaLabel: undefined
        },

        View: () => {
            const segments = model.segments ?? [];
            const filled = segments.filter(segment => segment.value > 0);
            return (
                <div id={model.htmlId()} className="ueca-segment-bar">
                    <div className="ueca-segment-bar-track" role="img" aria-label={_summary()}>
                        {filled.map(segment => (
                            <span
                                key={segment.key}
                                className={`ueca-segment-bar-segment ueca-segment-bar-${segment.intent}`}
                                style={{ flexGrow: segment.value }}
                            />
                        ))}
                    </div>
                    {model.showLegend &&
                        <div className="ueca-segment-bar-legend" aria-hidden={true}>
                            {segments.map(segment => (
                                <span key={segment.key} className="ueca-segment-bar-legend-item">
                                    <span className={`ueca-segment-bar-swatch ueca-segment-bar-${segment.intent}`} />
                                    {segment.label}
                                    <span className="ueca-segment-bar-count">{segment.value.toLocaleString()}</span>
                                </span>
                            ))}
                        </div>
                    }
                </div>
            );
        }
    };

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    function _summary(): string {
        const parts = (model.segments ?? []).map(segment => `${segment.label} ${segment.value}`).join(", ");
        return model.ariaLabel ? `${model.ariaLabel}: ${parts}` : parts;
    }
}

const SegmentBar = UECA.getFC(useSegmentBar);

export { SegmentBarSegment, SegmentBarParams, SegmentBarModel, useSegmentBar, SegmentBar };
