class ResizeObserverStub {
  constructor(callback) {
    this.callback = callback;
    ResizeObserverStub.instances.add(this);
  }
  callback;
  static instances = /* @__PURE__ */ new Set();
  targets = /* @__PURE__ */ new Set();
  observe(target) {
    this.targets.add(target);
  }
  unobserve(target) {
    this.targets.delete(target);
  }
  disconnect() {
    this.targets.clear();
    ResizeObserverStub.instances.delete(this);
  }
  // Fires the callback of every observer watching `target` (or every observer, without one).
  static trigger(target) {
    for (const observer of [...ResizeObserverStub.instances]) {
      if (!target || observer.targets.has(target)) {
        observer.callback([], observer);
      }
    }
  }
}
function matchMediaStub(query) {
  return {
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {
    },
    removeEventListener: () => {
    },
    addListener: () => {
    },
    removeListener: () => {
    },
    dispatchEvent: () => false
  };
}
function installBrowserStubs() {
  globalThis.ResizeObserver = ResizeObserverStub;
  window.matchMedia = matchMediaStub;
  window.scrollTo = () => {
  };
  window.open = () => null;
  window.alert = () => {
  };
  Element.prototype.scrollTo = function(options, y) {
    if (typeof options === "number") {
      this.scrollLeft = options;
      this.scrollTop = y ?? this.scrollTop;
      return;
    }
    if (options?.top != null) {
      this.scrollTop = options.top;
    }
    if (options?.left != null) {
      this.scrollLeft = options.left;
    }
  };
  Element.prototype.scrollIntoView = () => {
  };
  Element.prototype.setPointerCapture = () => {
  };
  Element.prototype.releasePointerCapture = () => {
  };
  Element.prototype.hasPointerCapture = () => false;
  if (!globalThis.CSS?.escape) {
    globalThis.CSS = {
      ...globalThis.CSS,
      escape: (value) => String(value).replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`)
    };
  }
  if (!navigator.clipboard) {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
        },
        readText: async () => ""
      }
    });
  }
  if (window.isSecureContext === void 0) {
    Object.defineProperty(window, "isSecureContext", { configurable: true, writable: true, value: true });
  }
}
export {
  ResizeObserverStub,
  installBrowserStubs
};
//# sourceMappingURL=browserStubs.js.map
