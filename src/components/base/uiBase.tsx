import * as UECA from "ueca-react";
import { BaseModel, BaseParams, BaseStruct, useBase } from "ueca-react-components";

// Base UECA Component for all UI components in the application

type UIBasePartialStruct = BaseStruct<{
    props: {
        extent: {
            width?: number | string;
            height?: number | string;
        };
        zIndex: number;
    };

    methods: {
        // The modal stack. Nothing paints from it: an overlay's depth comes from acquireOverlayZ and
        // releaseOverlayZ (foundation/overlayStack.ts), and the overlay on top is isTopOverlayZ's.
        // AlertDialog and AlertDrawer still keep it, so it answers as before until it goes with the
        // next line (decision 17). `zIndex` itself stays: a Spinner reads it.
        /** @deprecated Nothing paints from the modal stack; overlays stack with acquireOverlayZ. Removed with the next line. */
        enterModalMode: () => void;
        /** @deprecated Nothing paints from the modal stack; overlays stack with acquireOverlayZ. Removed with the next line. */
        leaveModalMode: () => void;
        /** @deprecated Use isTopOverlayZ to ask which overlay is on top. Removed with the next line. */
        activeModalDialog: () => UIBaseModel;
    }
}>;

type UIBaseStruct<T extends UECA.GeneralComponentStruct> = UIBasePartialStruct & BaseStruct<T>;
type UIBaseParams<T extends UIBasePartialStruct = UIBaseStruct<UECA.GeneralComponentStruct>> = BaseParams<T>;
type UIBaseModel<T extends UIBasePartialStruct = UIBasePartialStruct> = BaseModel<T>;

function useUIBase<T extends UIBasePartialStruct>(extStruct: T, params?: UIBaseParams<T>): UIBaseModel<T> {
    const struct: UIBasePartialStruct = {
        props: {
            extent: undefined,
            zIndex: undefined,
        },

        methods: {
            enterModalMode: () => {
                model.zIndex = (model.activeModalDialog()?.zIndex ?? 900) + 100;
                _modalStack.push(model);
            },

            leaveModalMode: () => {
                const index = _modalStack.indexOf(model);
                if (index !== -1) {
                    _modalStack.splice(index, 1);
                }
            },

            activeModalDialog: () => _modalStack[_modalStack.length - 1],
        }
    }

    const model = UECA.useExtendedComponent(struct, extStruct, params, useBase);
    return model;
}

// Stack of nested modal dialogs, drawers, etc to automatically set zIndex.
//
// THE ONE DELIBERATE EXCEPTION to UECA's "state lives on the model". Stacking order is a
// property of the whole app, not of any one overlay: a dialog opened over a drawer has to sit above
// it, and neither owns the other. Putting the stack on a model would mean electing an owner —
// AppUI — and routing every open/close through the bus, which buys nothing here because the value
// is read synchronously during enterModalMode() and never rendered.
//
// It stays safe because nothing observes it: zIndex is copied onto the model at push time and the
// stack itself is never read from a View, so MobX has nothing to track and there is no reactivity
// to lose. Do not read _modalStack from render code — that is the point at which this stops working
// and has to become model state after all.
//
// Entries are removed by leaveModalMode(), which every overlay must call on close; the splice is
// by identity, so a missed call leaks one entry and pushes later overlays progressively higher.
const _modalStack: UIBaseModel[] = [];

export { UIBaseStruct, UIBaseParams, UIBaseModel, useUIBase }
