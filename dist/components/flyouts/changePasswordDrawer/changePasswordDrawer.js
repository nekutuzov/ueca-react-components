import { jsx, jsxs } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useButton } from "../../buttons/button/button.js";
import { useCancelButton } from "../../buttons/toolButtons/toolButtons.js";
import { usePasswordField } from "../../inputs/textField/textField.js";
import { useEditDrawer } from "../editDrawer/editDrawer.js";
import { useUIBase } from "../../base/uiBase.js";
import { Row } from "../../layout/row.js";
import { Block } from "../../layout/block.js";
import { Col } from "../../layout/col.js";
const DEFAULT_LABELS = {
  ownTitle: "Change own Password",
  userTitle: "Change user's Password",
  currentPassword: "Current Password",
  newPassword: "New Password",
  confirmPassword: "Confirm New Password",
  mismatch: "Confirm Password value is different from Password",
  cancel: "Cancel",
  apply: "Apply"
};
function useChangePasswordDrawer(params) {
  const struct = {
    props: {
      id: useChangePasswordDrawer.name,
      open: UECA.bind(() => model.editDrawer, "open"),
      isOwnPassword: false,
      labels: void 0,
      _currentPassword: "",
      _newPassword: "",
      _confirmPassword: "",
      __closedByHide: false
    },
    children: {
      editDrawer: useEditDrawer({
        titleView: () => model.isOwnPassword ? _text().ownTitle : _text().userTitle,
        contentView: () => /* @__PURE__ */ jsx(model._ContentView, {}),
        footerView: () => /* @__PURE__ */ jsx(model._FooterView, {}),
        onOpen: () => {
          model.__closedByHide = false;
          _reset();
        },
        // A custom footer makes EditDrawer treat no close as a dismissal (that is mode="edit"),
        // so the drawer tells the two kinds apart itself: every close but hide() is a cancel,
        // the × and the backdrop included, which never reached onCancel. The passwords go with
        // the drawer: kept until it opened again, they sat in a cached model meanwhile.
        onClose: async () => {
          _reset();
          if (!model.__closedByHide) {
            await model.onCancel?.();
          }
        }
      }),
      currentPasswordField: usePasswordField({
        labelView: () => _text().currentPassword,
        required: true,
        value: UECA.bind(() => model, "_currentPassword")
      }),
      newPasswordField: usePasswordField({
        labelView: () => _text().newPassword,
        required: true,
        value: UECA.bind(() => model, "_newPassword")
      }),
      confirmPasswordField: usePasswordField({
        labelView: () => _text().confirmPassword,
        required: true,
        value: UECA.bind(() => model, "_confirmPassword"),
        onValidate: async () => {
          if (model._newPassword !== model._confirmPassword) {
            return _text().mismatch;
          }
          return void 0;
        }
      }),
      cancelButton: useCancelButton({
        contentView: () => _text().cancel,
        size: "small",
        skipConfirmation: true,
        onClick: async () => {
          model.hide();
          await model.onCancel?.();
        }
      }),
      applyButton: useButton({
        contentView: () => _text().apply,
        variant: "contained",
        size: "small",
        onClick: async () => await _apply()
      })
    },
    methods: {
      show: () => model.open = true,
      hide: () => {
        model.__closedByHide = true;
        model.open = false;
      },
      _ContentView: () => /* @__PURE__ */ jsxs(Col, { id: model.htmlId(), spacing: "small", children: [
        /* @__PURE__ */ jsx(model.currentPasswordField.View, { render: model.isOwnPassword }),
        /* @__PURE__ */ jsx(model.newPasswordField.View, {}),
        /* @__PURE__ */ jsx(model.confirmPasswordField.View, {})
      ] }),
      _FooterView: () => /* @__PURE__ */ jsxs(Row, { spacing: "default", verticalAlign: "center", children: [
        /* @__PURE__ */ jsx(Block, { fill: true }),
        /* @__PURE__ */ jsx(model.cancelButton.View, {}),
        /* @__PURE__ */ jsx(model.applyButton.View, {})
      ] })
    },
    View: () => /* @__PURE__ */ jsx(model.editDrawer.View, {})
  };
  const model = useUIBase(struct, params);
  return model;
  function _text() {
    return { ...DEFAULT_LABELS, ...model.labels };
  }
  function _fields() {
    return [model.currentPasswordField, model.newPasswordField, model.confirmPasswordField];
  }
  function _reset() {
    model._currentPassword = "";
    model._newPassword = "";
    model._confirmPassword = "";
    _fields().forEach((field) => field.resetValidationErrors());
  }
  async function _apply() {
    await Promise.all(_fields().map((field) => field.validate()));
    if (!model.newPasswordField.isValid() || !model.confirmPasswordField.isValid()) {
      return;
    }
    if (model.isOwnPassword && !model.currentPasswordField.isValid()) {
      return;
    }
    const currentPassword = model.isOwnPassword ? model._currentPassword : void 0;
    await model.onApply?.(currentPassword, model._newPassword);
  }
}
const ChangePasswordDrawer = UECA.getFC(useChangePasswordDrawer);
export {
  ChangePasswordDrawer,
  useChangePasswordDrawer
};
//# sourceMappingURL=changePasswordDrawer.js.map
