import * as UECA from "ueca-react";
import { RegisteredMessage, RegisteredRoute } from "ueca-react-components";

// Error with details information
class DetailedError extends Error { 
    details?: string;

    constructor(name: string, message: string, details?: string, stack?: string) {
        super();
        this.name = name;
        this.message = message;
        this.details = details;
        // Only override the captured JS stack when a real one is supplied. Assigning unconditionally
        // wipes it whenever the caller has none — e.g. the API now returns a null errorCallStack.
        if (stack) {
            this.stack = stack;
        }
    }
}

// Business logic "bail-out" exception
class AbortExecutionException extends Error { }

function abort(reason?: string) {
    throw new AbortExecutionException(reason);
}

function notImplemented() {
    throw Error("Not implemented");
}

// The app's one message bus, typed with every message the app has registered. Annotated rather than
// inferred: an inferred type is resolved while the package builds, when Register is still empty, and
// the declaration would freeze it to the library's messages alone.
const appMessageBus: UECA.MessageBus<RegisteredMessage> = UECA.defaultMessageBus<RegisteredMessage>();

type ErrorHandling = "application" | "dialog" | "log" | "suppress" | "none";

function asyncSafe(action: () => (void | Promise<void>), errorHandling: ErrorHandling = "application") {
    try {
        const promise = action();

        if (promise instanceof Promise) {
            promise.catch((error) => {
                try {
                    _handleError(error);
                } catch (thrown) {
                    // The AbortExecutionException _handleError throws stops a caller, and an async
                    // action has none left to stop: rethrown, it only rejected the promise catch()
                    // returns, which nobody holds. A browser handed that to the app's error handler,
                    // which ignores an abort; Node called it an unhandled rejection. "none" still
                    // passes the original failure on.
                    if (!(thrown instanceof AbortExecutionException)) {
                        throw thrown;
                    }
                }
            });
        }
    } catch (e) {
        _handleError(e as Error);
    }

    function _handleError(error: Error) {
        if (error instanceof AbortExecutionException) {
            // AbortExecution is a normal business logic event.
            return;
        }

        try {
            switch (errorHandling) {
                case "application":
                    asyncSafe(async () => await appMessageBus.unicast("App.UnhandledException", error), "log"); // Recursion with error logging
                    break;
                case "dialog":
                    asyncSafe(async () => await appMessageBus.unicast("Dialog.Exception", { error: error }), "log");  // Recursion with error logging
                    break;
                case "log":
                    console.error(error);
                    break;
            }
        } catch (e) {
            console.error(error);
            console.error(e);
            return;
        }

        if (errorHandling === "suppress") {
            return;
        } else if (errorHandling === "none") {
            throw error;
        } else {
            throw new AbortExecutionException(error.message);
        }
    }
}

// Runs the action on a later task, with the error handling asyncSafe gives a call made now. The guard
// goes inside the timer: wrapped around setTimeout it only covered the scheduling, and the action's
// own errors escaped uncaught whatever errorHandling said.
function runAsync(action: () => void, errorHandling: ErrorHandling = "application") {
    setTimeout(() => {
        try {
            asyncSafe(action, errorHandling);
        } catch (error) {
            // asyncSafe ends a reported failure by throwing AbortExecutionException, to bail its caller
            // out. A timer has no caller to bail out, so that stops here; "none" still rethrows.
            if (!(error instanceof AbortExecutionException)) {
                throw error;
            }
        }
    }, 0);
}

// A model that can latch one click at a time. `__clicking` is declared in the control's own props
// so the model stays the single place its state lives; nothing renders it, so setting it costs no
// re-render. Optional because UECA makes every model prop optional on the model type.
type ClickLatch = { __clicking?: boolean };

/**
 * One press, one operation — the guard every clickable control's `click` runs its handler through.
 *
 * A worn mouse button BOUNCES: one press produces two click events, milliseconds apart. Marking the
 * control disabled from the handler cannot stop the second, because both events are already queued
 * before React re-renders anything — and a guard placed inside the handler is too late as well, if
 * anything is awaited before it (validation, a confirmation). So the latch is set HERE, synchronously,
 * before the handler is even entered.
 *
 * What it costs to get wrong is not a wasted request: the second operation reaches a server that has
 * already taken the first, and fails loudly on work the user asked for exactly once.
 *
 * Released in `finally`, so a handler that throws — or that the user abandons — leaves the control
 * usable. A handler that legitimately runs long (one awaiting a modal it opened) holds the latch for
 * that whole time, which is the intended reading: the control is busy.
 */
function clickOnce(model: ClickLatch, handler: () => UECA.MaybePromise, errorHandling: ErrorHandling = "application") {
    if (model.__clicking) {
        return;
    }
    model.__clicking = true;
    asyncSafe(async () => {
        try {
            await handler();
        } finally {
            model.__clicking = false;
        }
    }, errorHandling);
}

function goToRoute(route: RegisteredRoute): void {
    asyncSafe(async () => { await appMessageBus.unicast("App.Router.GoToRoute", route); }, "log");
}

class AppURL extends URL {
    constructor(appUrl: string) {
        super(appUrl, "http://_");
    }
}

// The async Clipboard API exists only in a secure context (https, or localhost). An app opened over
// plain http by a server's address (an intranet tool, a device's own web page) has no
// navigator.clipboard at all, so a hidden textarea and execCommand("copy") stand in. They also stand
// in when the API is there but refuses: an embedding browser can deny the write permission, and a
// document without focus is refused outright. Must run inside the click that asked for it: outside a
// user gesture the browser refuses both.
async function copyTextToClipboard(text: string): Promise<void> {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return;
        } catch (error) {
            console.warn("The Clipboard API refused; copying through a textarea instead:", error);
        }
    }
    const previousFocus = document.activeElement as HTMLElement | null;
    const textarea = document.createElement("textarea");
    textarea.value = text;
    // Read-only keeps a touch keyboard from opening; fixed and transparent keeps the page still.
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    try {
        // Focused first: "copy" takes the document's selection, which is the textarea's only while it
        // has focus. Focus goes back afterwards.
        textarea.focus();
        textarea.select();
        if (!document.execCommand?.("copy")) {
            throw new Error("The browser refused to copy to the clipboard.");
        }
    } finally {
        textarea.remove();
        previousFocus?.focus();
    }
}

export {
    notImplemented, asyncSafe, clickOnce, appMessageBus, runAsync, goToRoute, AppURL, DetailedError, AbortExecutionException,
    abort, copyTextToClipboard
};
export type { ClickLatch };
