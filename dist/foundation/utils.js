import * as UECA from "ueca-react";
class DetailedError extends Error {
  details;
  constructor(name, message, details, stack) {
    super();
    this.name = name;
    this.message = message;
    this.details = details;
    if (stack) {
      this.stack = stack;
    }
  }
}
class AbortExecutionException extends Error {
}
function abort(reason) {
  throw new AbortExecutionException(reason);
}
function notImplemented() {
  throw Error("Not implemented");
}
const appMessageBus = UECA.defaultMessageBus();
function asyncSafe(action, errorHandling = "application") {
  try {
    const promise = action();
    if (promise instanceof Promise) {
      promise.catch((error) => {
        try {
          _handleError(error);
        } catch (thrown) {
          if (!(thrown instanceof AbortExecutionException)) {
            throw thrown;
          }
        }
      });
    }
  } catch (e) {
    _handleError(e);
  }
  function _handleError(error) {
    if (error instanceof AbortExecutionException) {
      return;
    }
    try {
      switch (errorHandling) {
        case "application":
          asyncSafe(async () => await appMessageBus.unicast("App.UnhandledException", error), "log");
          break;
        case "dialog":
          asyncSafe(async () => await appMessageBus.unicast("Dialog.Exception", { error }), "log");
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
function runAsync(action, errorHandling = "application") {
  setTimeout(() => {
    try {
      asyncSafe(action, errorHandling);
    } catch (error) {
      if (!(error instanceof AbortExecutionException)) {
        throw error;
      }
    }
  }, 0);
}
function clickOnce(model, handler, errorHandling = "application") {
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
function goToRoute(route) {
  asyncSafe(async () => {
    await appMessageBus.unicast("App.Router.GoToRoute", route);
  }, "log");
}
class AppURL extends URL {
  constructor(appUrl) {
    super(appUrl, "http://_");
  }
}
async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      console.warn("The Clipboard API refused; copying through a textarea instead:", error);
    }
  }
  const previousFocus = document.activeElement;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  try {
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
  AbortExecutionException,
  AppURL,
  DetailedError,
  abort,
  appMessageBus,
  asyncSafe,
  clickOnce,
  copyTextToClipboard,
  goToRoute,
  notImplemented,
  runAsync
};
//# sourceMappingURL=utils.js.map
