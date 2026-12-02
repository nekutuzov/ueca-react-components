const BASE_Z = 1300;
const BAND = 10;
const live = /* @__PURE__ */ new Set();
let nextZ = BASE_Z;
function acquireOverlayZ() {
  nextZ += BAND;
  live.add(nextZ);
  return nextZ;
}
function releaseOverlayZ(z) {
  live.delete(z);
  if (live.size === 0) {
    nextZ = BASE_Z;
  }
}
function isTopOverlayZ(z) {
  return z > 0 && live.has(z) && Math.max(...live) === z;
}
export {
  acquireOverlayZ,
  isTopOverlayZ,
  releaseOverlayZ
};
//# sourceMappingURL=overlayStack.js.map
