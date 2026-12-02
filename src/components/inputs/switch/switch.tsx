import * as UECA from "ueca-react";
import { EditBaseModel, EditBaseParams, EditBaseStruct, useEditBase, Palette, resolvePaletteColor, asyncSafe } from "ueca-react-components";
import "./switch.css";

type SwitchSize = "small" | "medium" | "large";

type SwitchStruct = EditBaseStruct<{
    props: {
        checked: boolean;
        labelView: React.ReactNode;
        // The name a screen reader hears when there is no visible label: a switch in a toolbar.
        // Ignored with a labelView, which names the switch instead.
        ariaLabel: string;
        disabled: boolean;
        // Shown and focusable but not changeable, as a read-only TextField is: a form section locked
        // while something above it is off. Distinct from disabled, which fades the control and its
        // label and takes it out of the tab order.
        readOnly: boolean;
        color: Palette;
        size: SwitchSize;
        helperTextView: React.ReactNode;
    };

    events: {
        onChange: (checked: boolean, source: SwitchModel) => UECA.MaybePromise;
    };
}>;

type SwitchParams = EditBaseParams<SwitchStruct>;
type SwitchModel = EditBaseModel<SwitchStruct>;

function useSwitch(params?: SwitchParams): SwitchModel {
    const struct: SwitchStruct = {
        props: {
            id: useSwitch.name,
            checked: false,
            labelView: undefined,
            ariaLabel: undefined,
            disabled: false,
            readOnly: false,
            color: "primary.main",
            size: "medium",
            helperTextView: undefined
        },

        View: () => {
            const colorClass = resolvePaletteColor(model.color);
            const className = `ueca-switch ueca-switch-${model.size}${model.disabled ? " ueca-switch-disabled" : ""}${model.readOnly ? " ueca-switch-readonly" : ""}`;

            return (
                <div id={model.htmlId()}>
                    <label
                        className={className}
                        style={{
                            "--ueca-switch-color": colorClass
                        } as React.CSSProperties}
                    >
                        <input
                            type="checkbox"
                            role="switch"
                            className="ueca-switch-input"
                            // Always a boolean, as a switch is always on or off: checked={undefined}
                            // makes React treat it as uncontrolled, and it would keep the state it
                            // last showed while the value is unset.
                            checked={!!model.checked}
                            disabled={model.disabled}
                            aria-readonly={model.readOnly || undefined}
                            aria-label={model.labelView ? undefined : model.ariaLabel}
                            onChange={_handleChange}
                        />
                        <span className="ueca-switch-track">
                            <span className="ueca-switch-thumb" />
                        </span>
                        {model.labelView && <span className="ueca-switch-label">{model.labelView}</span>}
                    </label>
                    {model.helperTextView && (
                        <div className="ueca-switch-helper-text">{model.helperTextView}</div>
                    )}
                </div>
            );
        }
    };

    const model = useEditBase(struct, params);
    return model;

    // Private methods
    // A raw DOM handler cannot be awaited, so asyncSafe carries the owner's possibly async handler:
    // called bare, an async one that failed was an unhandled rejection, never the app's error dialog.
    function _handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        // A switch has no native readOnly (the attribute applies to text entry only), so the state is
        // announced (aria-readonly) and enforced here: the input is controlled, so React puts the DOM
        // back once the event is done, and a click or Space leaves it as it was.
        if (model.readOnly) {
            return;
        }
        model.checked = e.target.checked;
        if (model.onChange) {
            asyncSafe(() => model.onChange(model.checked, model));
        }
    }
}

const Switch = UECA.getFC(useSwitch);

export { SwitchModel, SwitchParams, SwitchSize, useSwitch, Switch };
