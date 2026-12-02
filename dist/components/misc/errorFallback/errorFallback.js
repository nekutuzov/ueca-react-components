import { jsx } from "react/jsx-runtime";
import * as React from "react";
class ErrorFallback extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = { error: false };
  }
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch(error, info) {
    const { onError } = this.props;
    onError?.(error, info);
  }
  render() {
    const { children } = this.props;
    if (this.state.error) {
      return /* @__PURE__ */ jsx("span", { children: "This page isn’t loading correctly. Please try refreshing it." });
    }
    return /* @__PURE__ */ jsx(React.Fragment, { children: children || false });
  }
}
export {
  ErrorFallback
};
//# sourceMappingURL=errorFallback.js.map
