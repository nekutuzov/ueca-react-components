import * as UECA from "ueca-react";
import { EditBaseModel, EditBaseParams, EditBaseStruct, fieldLabelText, useEditBase, Palette, resolvePaletteColor, asyncSafe } from "ueca-react-components";
import "./checkbox.css";

type CheckboxSize = "small" | "medium" | "large";

type CheckboxStruct = EditBaseStruct<{
    props: {
        checked: boolean;
        labelView: React.ReactNode;
        // The name a screen reader hears when there is no visible label: a box in a table row.
        // Ignored with a labelView, which names the box instead.
        ariaLabel: string;
        disabled: boolean;
        // Shown and focusable but not changeable, as a read-only TextField is: a form section locked
        // while something above it is off. Distinct from disabled, which fades the control and its
        // label and takes it out of the tab order.
        readOnly: boolean;
        indeterminate: boolean;
        required: boolean;
        color: Palette;
        size: CheckboxSize;
        helperTextView: React.ReactNode;
        __inputRef: React.RefObject<HTMLInputElement>;
    };

    events: {
        onChange: (checked: boolean, source: CheckboxModel) => UECA.MaybePromise;
    };
}>;

type CheckboxParams = EditBaseParams<CheckboxStruct>;
type CheckboxModel = EditBaseModel<CheckboxStruct>;

function useCheckbox(params?: CheckboxParams): CheckboxModel {
    const struct: CheckboxStruct = {
        props: {
            id: useCheckbox.name,
            checked: false,
            labelView: undefined,
            ariaLabel: undefined,
            disabled: false,
            readOnly: false,
            indeterminate: false,
            required: false,
            color: "primary.main",
            size: "medium",
            helperTextView: undefined,
            __inputRef: { current: null }
        },

        events: {
            onInternalValidate: async () => {
                if (model.required && !model.checked) {
                    const fieldName = fieldLabelText(model.labelView) ?? "This field";
                    return `${fieldName} must be checked`;
                }
            },

            // On `checked`, the box's state, by click or by binding. The other inputs reset on
            // onChangeValue, and a Checkbox has no `value`: wired to that, the reset never ran and
            // "must be checked" stayed on a box the user had just checked.
            onChangeChecked: () => model.resetValidationErrors(),
        },

        // The mixed state is a DOM property with no attribute, so it is set here, after each draw.
        // Only the glyph used to change: a screen reader announced a mixed box as plain "not checked".
        draw: () => {
            const input = model.__inputRef.current;
            if (input) {
                input.indeterminate = _showsMixed();
            }
        },

        View: () => {
            const colorClass = resolvePaletteColor(model.color);
            const hasValidationError = !model.isValid();
            const className = `ueca-checkbox ueca-checkbox-${model.size}${hasValidationError ? " ueca-checkbox-error" : ""}${model.disabled ? " ueca-checkbox-disabled" : ""}${model.readOnly ? " ueca-checkbox-readonly" : ""}${model.indeterminate ? " ueca-checkbox-indeterminate" : ""}`.trim();

            return (
                <div id={model.htmlId()}>
                    <label
                        className={className}
                        style={{
                            "--ueca-checkbox-color": colorClass
                        } as React.CSSProperties}
                    >
                        <input
                            ref={model.__inputRef}
                            type="checkbox"
                            className="ueca-checkbox-input"
                            // Always a boolean: checked={undefined} makes React treat the box as
                            // uncontrolled, and it would keep the state it last showed while the
                            // value is unset (a record field not loaded yet, or sent as null).
                            checked={!!model.checked}
                            disabled={model.disabled}
                            aria-readonly={model.readOnly || undefined}
                            aria-label={model.labelView ? undefined : model.ariaLabel}
                            onChange={_handleChange}
                        />
                        <span className="ueca-checkbox-custom">
                            {model.checked && (
                                <svg className="ueca-checkbox-icon ueca-checkbox-icon-check" viewBox="0 0 24 24">
                                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                                </svg>
                            )}
                            {_showsMixed() && (
                                <svg className="ueca-checkbox-icon ueca-checkbox-icon-indeterminate" viewBox="0 0 24 24">
                                    <path d="M19 13H5v-2h14v2z" />
                                </svg>
                            )}
                        </span>
                        {model.labelView && <span className="ueca-checkbox-label">{model.labelView}</span>}
                    </label>
                    {(hasValidationError || model.helperTextView) && (
                        <div className={`ueca-checkbox-helper-text${hasValidationError ? " ueca-checkbox-helper-text-error" : ""}`}>
                            {hasValidationError ? model.getValidationError() : model.helperTextView}
                        </div>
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
        // A checkbox has no native readOnly (the attribute applies to text entry only), so the state is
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

    // A checked box shows its check, whatever `indeterminate` says.
    function _showsMixed(): boolean {
        return !!model.indeterminate && !model.checked;
    }
}

const Checkbox = UECA.getFC(useCheckbox);

export { CheckboxModel, CheckboxParams, CheckboxSize, useCheckbox, Checkbox };
