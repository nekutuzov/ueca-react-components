import * as UECA from "ueca-react";
declare function runApplication(AppView: () => UECA.ReactElement, rootElementId: string, onExcept?: UECA.ErrorHandler): void;
declare function displayCrashError(error: string, rootElementId: string): void;
export { runApplication, displayCrashError };
