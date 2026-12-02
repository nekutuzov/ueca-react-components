import * as UECA from "ueca-react";
import { UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase, asyncSafe } from "ueca-react-components";
import "./snackbar.css";

// How long a snackbar with the `timeout` close reason stays up.
const AUTO_HIDE_MS = 4000;

// Where a snackbar sits unless it is given an anchorOrigin.
const DEFAULT_ANCHOR_ORIGIN = { vertical: "top", horizontal: "right" } as const;

// How long the content of a snackbar created open waits behind its empty region, so a screen reader
// knows the region before the message arrives in it. React Aria's announcer waits as long before its
// first message.
const REVEAL_DELAY_MS = 100;

type SnackbarStruct = UIBaseStruct<{
    props: {
        open: boolean;
        contentView: React.ReactNode;
        messageView: React.ReactNode;
        actionView: React.ReactNode;
        anchorOrigin: { vertical: "top" | "bottom"; horizontal: "left" | "center" | "right"; };
        transition: boolean;
        simple: boolean;
        closeReasons: { timeout?: boolean; clickaway?: boolean; escapeKeyDown?: boolean; };
        disablePortal: boolean;
        // How a screen reader hears it: "status" politely, "alert" at once. The snackbar's element is
        // the live region, kept on the page while closed (see View).
        role: "status" | "alert";
        // The pending auto-hide of the current opening, so closing can cancel it.
        __hideTimer: number;
        // Whether onOpen has been raised for the current opening. A snackbar created open hears of
        // that opening twice — from its bound `open` arriving and again from `init`.
        __openRaised: boolean;
        // Whether the content of the current opening is on show; it may wait behind its region.
        _shown: boolean;
        // The pending reveal of a snackbar opened before its region was on the page.
        __revealTimer: number;
    };

    events: {
        onOpen: (source: SnackbarModel) => UECA.MaybePromise;
        onClose: (source: SnackbarModel) => UECA.MaybePromise;
    };
}>;

type SnackbarParams = UIBaseParams<SnackbarStruct>;
type SnackbarModel = UIBaseModel<SnackbarStruct>;

function useSnackbar(params?: SnackbarParams): SnackbarModel {
    const struct: SnackbarStruct = {
        props: {
            id: useSnackbar.name,
            open: false,
            contentView: undefined,
            messageView: undefined,
            actionView: undefined,
            anchorOrigin: DEFAULT_ANCHOR_ORIGIN,
            transition: true,
            simple: false,
            closeReasons: undefined,
            disablePortal: false,
            role: "status",
            __hideTimer: undefined,
            __openRaised: false,
            _shown: false,
            __revealTimer: undefined
        },

        events: {
            onChangeOpen: () => {
                if (model.open) {
                    _opened();
                } else {
                    _closed();
                }
            }
        },

        // A snackbar created open never hears onChangeOpen for that first value, and one brought
        // back open from the model cache had its auto-hide cancelled when it unmounted.
        init: () => {
            if (model.open) {
                _opened();
            }
        },

        // Paired with unmount. The listeners used to be added here and never removed, so every
        // mount leaked a pair, and a snackbar removed while open still answered Escape and clicks.
        mount: () => {
            document.addEventListener("keydown", _handleKeyDown);
            document.addEventListener("mousedown", _handleClickAway);
        },

        // The region goes with the element, so a snackbar brought back open from the model cache
        // waits for its new one.
        unmount: () => {
            document.removeEventListener("keydown", _handleKeyDown);
            document.removeEventListener("mousedown", _handleClickAway);
            _cancelHide();
            _cancelReveal();
            model._shown = false;
        },

        View: () => {
            // A screen reader announces a message that arrives in a live region it already knows; a
            // region that comes with its message goes unheard. A positioned snackbar is on its own, so
            // it keeps its region on the page while closed: empty, out of the flow, and taking no
            // clicks. One in its host's flow is the host's to announce (AppAlertManager's stack is a
            // live region), and draws nothing.
            if (!model.open || !model._shown) {
                return model.disablePortal ? null : <div id={model.htmlId()} className="ueca-snackbar" role={model.role} />;
            }

            // Unset means the default corner. An undefined param or binding replaces the default rather
            // than falling back to it, and AlertToast hands on its own anchorOrigin, unset unless given —
            // reading it unguarded threw, so a local toast without a position never showed.
            const { vertical, horizontal } = model.anchorOrigin ?? DEFAULT_ANCHOR_ORIGIN;
            const positionClass = model.disablePortal ? "" : `ueca-snackbar-${vertical}-${horizontal}`;
            const transitionClass = model.transition ? "ueca-snackbar-transition" : "";
            const portalClass = model.disablePortal ? "ueca-snackbar-relative" : "";

            return (
                <div id={model.htmlId()}
                    className={`ueca-snackbar ${positionClass} ${transitionClass} ${portalClass}`}
                    role={model.role}
                >
                    {model.contentView || (
                        <div className="ueca-snackbar-content">
                            <div className="ueca-snackbar-message">{model.messageView}</div>
                            {model.actionView && <div className="ueca-snackbar-action">{model.actionView}</div>}
                        </div>
                    )}
                </div>
            );
        },
    };

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    function _opened() {
        if (!model.__openRaised) {
            model.__openRaised = true;
            asyncSafe(() => model.onOpen?.(model));
        }
        _reveal();
        _scheduleHide();
    }

    function _closed() {
        _cancelHide();
        _cancelReveal();
        model._shown = false;
        model.__openRaised = false;
        asyncSafe(() => model.onClose?.(model));
    }

    // Always restarts: a timer left over from an earlier opening would otherwise close this one
    // early. AppAlertManager reuses a toast's model for the next alert under the same id, so a toast
    // closed and replaced within four seconds was shut by its predecessor's timer.
    function _scheduleHide() {
        _cancelHide();
        if (model.open && model.closeReasons?.timeout) {
            model.__hideTimer = window.setTimeout(() => {
                model.__hideTimer = undefined;
                model.open = false;
            }, AUTO_HIDE_MS);
        }
    }

    function _cancelHide() {
        window.clearTimeout(model.__hideTimer);
        model.__hideTimer = undefined;
    }

    // Opened while its empty region is on the page, the content shows at once. Created open, or
    // brought back open, it has no region yet, and waits for one. In a host's flow nothing waits.
    function _reveal() {
        _cancelReveal();
        if (model.disablePortal || document.getElementById(model.htmlId())) {
            model._shown = true;
            return;
        }
        model.__revealTimer = window.setTimeout(() => {
            model.__revealTimer = undefined;
            model._shown = true;
        }, REVEAL_DELAY_MS);
    }

    function _cancelReveal() {
        window.clearTimeout(model.__revealTimer);
        model.__revealTimer = undefined;
    }

    function _handleKeyDown(e: KeyboardEvent) {
        if (e.key === "Escape" && model.open && model.closeReasons?.escapeKeyDown) {
            model.open = false;
        }
    }

    function _handleClickAway(e: MouseEvent) {
        if (!model.open || !model.closeReasons?.clickaway) {
            return;
        }
        const snackbarElement = document.getElementById(model.htmlId());
        if (snackbarElement && !snackbarElement.contains(e.target as Node)) {
            model.open = false;
        }
    }
}

const Snackbar = UECA.getFC(useSnackbar);

export { SnackbarModel, SnackbarParams, useSnackbar, Snackbar };
