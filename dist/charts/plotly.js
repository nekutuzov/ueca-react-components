const PLOTLY_PACKAGE = "plotly.js-cartesian-dist-min";
async function loadPlotly() {
  const module = await import("plotly.js-cartesian-dist-min");
  return module.default ?? module;
}
export {
  PLOTLY_PACKAGE,
  loadPlotly
};
//# sourceMappingURL=plotly.js.map
