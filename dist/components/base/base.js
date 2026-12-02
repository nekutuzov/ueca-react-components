import * as UECA from "ueca-react";
import { copyTextToClipboard, asyncSafe } from "../../foundation/utils.js";
function useBase(extStruct, params) {
  const struct = {
    props: {
      __tooltipToken: void 0
    },
    methods: {
      // Shorthand Methods
      // Routing
      getRoute: async () => await model.bus.unicast("App.Router.GetRoute"),
      goToRoute: async (route) => await model.bus.unicast("App.Router.GoToRoute", route),
      setRoute: async (route) => await model.bus.unicast("App.Router.SetRoute", route),
      setRouteParams: async (params2, patch) => await model.bus.unicast("App.Router.SetRouteParams", { params: params2, patch }),
      setRouteSection: async (section) => await model.bus.unicast("App.Router.SetRouteParams", { section }),
      openNewTab: async (route) => await model.bus.unicast("App.Router.OpenNewTab", route),
      resolveRoute: async (route) => await model.bus.unicast("App.Router.ResolveRoute", route),
      // Modal dialogs
      dialogInfo: async (title, message) => await model.bus.unicast("Dialog.Information", { title, message }),
      dialogWarning: async (title, message, details) => await model.bus.unicast("Dialog.Warning", { title, message, details }),
      dialogError: async (title, message, details) => await model.bus.unicast("Dialog.Error", { title, message, details }),
      dialogException: async (title, error) => await model.bus.unicast("Dialog.Exception", { title, error }),
      dialogYesNo: async (title, message) => await model.bus.unicast("Dialog.Confirmation", { title, message }),
      dialogConfirmAction: async (title = "Warning", message = "Are you sure you want to delete this item?", action = "Delete") => await model.bus.unicast("Dialog.ActionConfirmation", { title, message, action }),
      dialogCustom: async (title, content, okText) => await model.bus.unicast("Dialog.Custom", { title, content, okText }),
      // The message can only say string; the answer is one of the caller's own values.
      dialogChoose: async (title, message, choices, cancelText) => await model.bus.unicast("Dialog.Choice", { title, message, choices, cancelText }),
      // Toast notifications
      alertInformation: async (text) => await model.bus.unicast("Alert.Information", { message: text }),
      alertSuccess: async (message) => await model.bus.unicast("Alert.Success", { message }),
      alertWarning: async (message) => await model.bus.unicast("Alert.Warning", { message }),
      alertError: async (message) => await model.bus.unicast("Alert.Error", { message }),
      // Busy indicator
      setAppBusy: async (value) => await model.bus.unicast("BusyDisplay.Set", value),
      clearAppBusy: async () => await model.bus.unicast("BusyDisplay.Clear"),
      // Misc
      runWithErrorDisplay: async (action, params2) => await _runWithErrorDisplay(action, params2),
      runWithBusyDisplay: async (action) => await _runWithBusyDisplay(action),
      // The Clipboard API where the page may use it, a textarea where it may not (plain http)
      // or refuses: see copyTextToClipboard. Run it from the click that asked for it.
      copyToClipboard: async (content) => await copyTextToClipboard(content),
      selectFiles: async (fileMask, multiselect) => await model.bus.unicast("App.SelectFiles", { fileMask, multiselect }),
      // Tooltip
      tooltipProps: (contentView, options) => _tooltipProps(contentView, options),
      // The token is recorded HERE rather than in _tooltipProps so that every route to the
      // tooltip marks it — including a direct showTooltip from a click handler (textField's reveal).
      showTooltip: async (anchor, contentView, options) => {
        const token = _tooltipToken(options?.trigger);
        model.__tooltipToken = token;
        await model.bus.unicast(
          "App.Tooltip.Show",
          { token, anchor, contentView, placement: options?.placement, delay: options?.delay }
        );
      },
      hideTooltip: async (trigger) => {
        await _hideTooltip(trigger === void 0 ? model.__tooltipToken ?? model.htmlId() : _tooltipToken(trigger));
      }
    },
    // A trigger that unmounts while its tooltip is up can never fire its own mouseleave — a
    // dialog's × closes the dialog it lives in, a row action removes its own row — which left
    // the bubble stranded on screen. `hideTooltip` carries the token this component opened with,
    // so it can only ever close a tooltip this component opened. Base and extended lifecycle
    // hooks chain (extended runs first, then this), so declaring it here costs call sites nothing.
    unmount: async () => {
      if (model.__tooltipToken) {
        await model.hideTooltip();
      }
    }
  };
  const model = UECA.useExtendedComponent(struct, extStruct, params);
  return model;
  function _tooltipProps(contentView, options) {
    const open = (target) => {
      const r = target.getBoundingClientRect();
      const anchor = { top: r.top, left: r.left, width: r.width, height: r.height };
      asyncSafe(() => model.showTooltip(anchor, contentView, options));
    };
    const close = () => asyncSafe(() => _hideTooltip(_tooltipToken(options?.trigger)));
    return {
      onMouseEnter: (e) => open(e.currentTarget),
      onMouseLeave: () => close(),
      // Only KEYBOARD focus opens a tooltip. Clicking a control focuses it too, and the
      // browser RESTORES that focus when the user comes back from another tab or
      // application — which fired this handler again and popped a tooltip with the pointer
      // nowhere near the trigger. `:focus-visible` is exactly the keyboard-vs-pointer
      // distinction, and it is still set when a keyboard user returns, so tabbing keeps
      // working in both directions.
      onFocus: (e) => {
        if (!e.currentTarget.matches(":focus-visible")) {
          return;
        }
        open(e.currentTarget);
      },
      onBlur: () => close()
    };
  }
  function _tooltipToken(trigger) {
    return trigger === void 0 ? model.htmlId() : `${model.htmlId()}#${trigger}`;
  }
  async function _hideTooltip(token) {
    if (token === model.__tooltipToken) {
      model.__tooltipToken = void 0;
    }
    await model.bus.unicast("App.Tooltip.Hide", { token });
  }
  async function _runWithErrorDisplay(action, params2) {
    try {
      return await action(params2);
    } catch (error) {
      await model.dialogException("Error", error);
    }
  }
  async function _runWithBusyDisplay(action) {
    await model.setAppBusy(true);
    try {
      return await action();
    } finally {
      await model.setAppBusy(false);
    }
  }
}
export {
  useBase
};
//# sourceMappingURL=base.js.map
