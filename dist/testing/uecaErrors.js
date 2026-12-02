import * as UECA from "ueca-react";
const collected = [];
function installUecaErrorCollector() {
  collected.length = 0;
  UECA.globalSettings.errorHandler = (error) => {
    collected.push(error);
  };
}
function takeUecaErrors() {
  return collected.splice(0);
}
function assertNoUecaErrors() {
  const errors = takeUecaErrors();
  if (errors.length) {
    const details = errors.map((e) => `  - ${e?.stack ?? e?.message ?? String(e)}`).join("\n");
    throw new Error(`UECA reported ${errors.length} unexpected error(s):
${details}`);
  }
}
export {
  assertNoUecaErrors,
  installUecaErrorCollector,
  takeUecaErrors
};
//# sourceMappingURL=uecaErrors.js.map
