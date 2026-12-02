const OPPOSITE = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left"
};
function positionOverlay(options) {
  const { anchor, overlay, viewport } = options;
  const gap = options.gap ?? 8;
  const margin = options.margin ?? 8;
  const align = options.align ?? "center";
  const placement = _resolvePlacement(options.placement ?? "top", anchor, overlay, viewport, gap, margin);
  let top;
  let left;
  if (placement === "top" || placement === "bottom") {
    top = placement === "top" ? anchor.top - overlay.height - gap : anchor.top + anchor.height + gap;
    left = _clamp(_alongAnchor(anchor.left, anchor.width, overlay.width, align), margin, viewport.width - overlay.width - margin);
  } else {
    left = placement === "left" ? anchor.left - overlay.width - gap : anchor.left + anchor.width + gap;
    top = _clamp(_alongAnchor(anchor.top, anchor.height, overlay.height, align), margin, viewport.height - overlay.height - margin);
  }
  return {
    top: _clamp(top, margin, Math.max(margin, viewport.height - overlay.height - margin)),
    left: _clamp(left, margin, Math.max(margin, viewport.width - overlay.width - margin)),
    placement
  };
}
function _resolvePlacement(preferred, anchor, overlay, viewport, gap, margin) {
  if (_fits(preferred, anchor, overlay, viewport, gap, margin)) {
    return preferred;
  }
  const opposite = OPPOSITE[preferred];
  return _fits(opposite, anchor, overlay, viewport, gap, margin) ? opposite : preferred;
}
function _fits(placement, anchor, overlay, viewport, gap, margin) {
  switch (placement) {
    case "top":
      return anchor.top - overlay.height - gap >= margin;
    case "bottom":
      return anchor.top + anchor.height + overlay.height + gap <= viewport.height - margin;
    case "left":
      return anchor.left - overlay.width - gap >= margin;
    case "right":
      return anchor.left + anchor.width + overlay.width + gap <= viewport.width - margin;
  }
}
function _alongAnchor(anchorStart, anchorLength, overlayLength, align) {
  return align === "start" ? anchorStart : anchorStart + (anchorLength - overlayLength) / 2;
}
function _clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
export {
  positionOverlay
};
//# sourceMappingURL=overlayPosition.js.map
