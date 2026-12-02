import React__default from "react";
import { resolvePaletteColor } from "../../foundation/palette.js";
const fineSteps = {
  px2: 0.25,
  px3: 0.375,
  px4: 0.5,
  px6: 0.75,
  px7: 0.875,
  px8: 1,
  px9: 1.125,
  px10: 1.25,
  px12: 1.5,
  px13: 1.625,
  px14: 1.75,
  px16: 2,
  px18: 2.25
};
const spacingMap = {
  none: 0,
  tiny: 0.5,
  default: 1,
  small: 2,
  medium: 3,
  large: 4,
  huge: 8,
  massive: 12,
  ...fineSteps
};
const paddingSizeMap = {
  none: 0,
  tiny: 0.5,
  default: 1,
  small: 2,
  medium: 3,
  large: 4,
  huge: 8,
  massive: 12,
  ...fineSteps
};
const blockHorizontalAlignMap = {
  left: "left",
  right: "right",
  center: "center"
};
function flexValue(props) {
  if (props?.fraction != null) {
    return props.fraction;
  }
  return props?.fill ? 1 : void 0;
}
function isFilled(props) {
  return props?.fraction != null || !!props?.fill;
}
function paddingStyleMap(padding) {
  if (!padding) {
    return {};
  }
  if (typeof padding === "string") {
    const px = paddingSizeMap[padding] * 8;
    return { padding: `${px}px` };
  }
  const paddingValues = {};
  if ("topBottom" in padding && padding.topBottom) {
    const px = paddingSizeMap[padding.topBottom] * 8;
    paddingValues.paddingTop = `${px}px`;
    paddingValues.paddingBottom = `${px}px`;
  }
  if ("leftRight" in padding && padding.leftRight) {
    const px = paddingSizeMap[padding.leftRight] * 8;
    paddingValues.paddingLeft = `${px}px`;
    paddingValues.paddingRight = `${px}px`;
  }
  if ("left" in padding && padding.left) {
    const px = paddingSizeMap[padding.left] * 8;
    paddingValues.paddingLeft = `${px}px`;
  }
  if ("right" in padding && padding.right) {
    const px = paddingSizeMap[padding.right] * 8;
    paddingValues.paddingRight = `${px}px`;
  }
  if ("top" in padding && padding.top) {
    const px = paddingSizeMap[padding.top] * 8;
    paddingValues.paddingTop = `${px}px`;
  }
  if ("bottom" in padding && padding.bottom) {
    const px = paddingSizeMap[padding.bottom] * 8;
    paddingValues.paddingBottom = `${px}px`;
  }
  return paddingValues;
}
function borderStyleMap(border) {
  if (!border) {
    return {};
  }
  const borderColor = resolvePaletteColor("border.color");
  const borderWidth = "2px";
  switch (border) {
    case "solid":
      return {
        border: `${borderWidth} solid ${borderColor}`
      };
    case "dashed":
      return {
        border: `${borderWidth} dashed ${borderColor}`
      };
    case "dotted":
      return {
        border: `${borderWidth} dotted ${borderColor}`
      };
    case "rounded":
      return {
        border: `${borderWidth} solid ${borderColor}`,
        borderRadius: "8px"
      };
    default:
      return {};
  }
}
function ariaAttributes(props) {
  const aria = {};
  for (const key in props) {
    if (key.startsWith("aria-")) {
      aria[key] = props[key];
    }
  }
  return aria;
}
function withDividers(children, axis) {
  return React__default.Children.toArray(children).reduce((acc, child, index) => {
    if (index > 0) {
      acc.push(
        React__default.createElement("div", {
          key: `divider-${index}`,
          style: {
            ...axis === "vertical" ? { width: "1px" } : { height: "1px" },
            backgroundColor: resolvePaletteColor("border.color"),
            alignSelf: "stretch"
          }
        })
      );
    }
    acc.push(child);
    return acc;
  }, []);
}
export {
  ariaAttributes,
  blockHorizontalAlignMap,
  borderStyleMap,
  flexValue,
  isFilled,
  paddingSizeMap,
  paddingStyleMap,
  spacingMap,
  withDividers
};
//# sourceMappingURL=layoutShared.js.map
