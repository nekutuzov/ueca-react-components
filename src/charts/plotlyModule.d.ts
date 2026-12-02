// plotly.js's dist bundles ship no type declarations. The chart types the few Plotly functions it
// calls itself (plotly.ts), so this only lets the dynamic import compile where untyped modules are an
// error, as they may be in an app that copies this folder.
declare module "plotly.js-cartesian-dist-min" {
    const Plotly: unknown;
    export default Plotly;
}
