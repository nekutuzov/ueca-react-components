import { RegisteredMessage, RegisteredRoute } from '../index';
import * as UECA from "ueca-react";
declare class DetailedError extends Error {
    details?: string;
    constructor(name: string, message: string, details?: string, stack?: string);
}
declare class AbortExecutionException extends Error {
}
declare function abort(reason?: string): void;
declare function notImplemented(): void;
declare const appMessageBus: UECA.MessageBus<RegisteredMessage>;
type ErrorHandling = "application" | "dialog" | "log" | "suppress" | "none";
declare function asyncSafe(action: () => (void | Promise<void>), errorHandling?: ErrorHandling): void;
declare function runAsync(action: () => void, errorHandling?: ErrorHandling): void;
type ClickLatch = {
    __clicking?: boolean;
};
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
declare function clickOnce(model: ClickLatch, handler: () => UECA.MaybePromise, errorHandling?: ErrorHandling): void;
declare function goToRoute(route: RegisteredRoute): void;
declare class AppURL extends URL {
    constructor(appUrl: string);
}
declare function copyTextToClipboard(text: string): Promise<void>;
export { notImplemented, asyncSafe, clickOnce, appMessageBus, runAsync, goToRoute, AppURL, DetailedError, AbortExecutionException, abort, copyTextToClipboard };
export type { ClickLatch };
