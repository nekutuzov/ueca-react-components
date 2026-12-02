import { jsx } from "react/jsx-runtime";
import { createRoot } from "react-dom/client";
import * as UECA from "ueca-react";
import { ErrorFallback } from "../components/misc/errorFallback/errorFallback.js";
function runApplication(AppView, rootElementId, onExcept) {
  try {
    UECA.globalSettings.errorHandler = onExcept;
    const root = createRoot(document.getElementById(rootElementId));
    root.render(
      /* @__PURE__ */ jsx(ErrorFallback, { onError: (error, info) => {
        console.error("React Error Boundary caught an error:", error, info);
        onExcept?.(error);
      }, children: /* @__PURE__ */ jsx(AppView, {}) })
    );
  } catch (e) {
    displayCrashError(e.message, rootElementId);
  }
}
function displayCrashError(error, rootElementId) {
  const root = document.getElementById(rootElementId);
  if (!root) {
    console.error(`The root element with ID "${rootElementId}" was not found.`);
    console.error("The application has crashed. Please try refreshing the page.");
    console.error(`Error: ${error}`);
    window.alert("The application has crashed. Please check the console log for details.");
    return;
  }
  const errorContainer = document.createElement("div");
  errorContainer.style.display = "flex";
  errorContainer.style.flexDirection = "column";
  _addText("The application has crashed. Please try refreshing the page.");
  _addText(`Error: ${error}`);
  root.appendChild(errorContainer);
  function _addText(text) {
    const span = document.createElement("span");
    span.appendChild(document.createTextNode(text));
    errorContainer.appendChild(span);
  }
}
export {
  displayCrashError,
  runApplication
};
//# sourceMappingURL=appStart.js.map
