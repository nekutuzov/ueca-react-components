import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useButton } from "../../buttons/button/button.js";
import { useSaveButton, useCancelButton, useDeleteButton } from "../../buttons/toolButtons/toolButtons.js";
import { useDrawer } from "../drawer/drawer.js";
import { useEditBase } from "../../base/editBase.js";
import { Row } from "../../layout/row.js";
import { Block } from "../../layout/block.js";
function useEditDrawer(params) {
  const struct = {
    props: {
      id: useEditDrawer.name,
      open: UECA.bind(() => model.drawer, "open"),
      titleView: void 0,
      contentView: void 0,
      mode: void 0,
      footerView: void 0,
      showDeleteButton: false,
      deleteConfirmation: true,
      width: void 0,
      __closedByFooter: false,
      __resolveShowModal: void 0
    },
    children: {
      drawer: useDrawer({
        anchor: "right",
        variant: "temporary",
        width: () => model.width,
        titleView: () => model.titleView,
        contentView: () => model.contentView,
        actionView: () => /* @__PURE__ */ jsx(model._FooterView, {}),
        onOpen: async () => {
          model.__closedByFooter = false;
          await model.onOpen?.();
        },
        // Every close lands here — the × and the backdrop, the owner's hide(), and the footer's
        // buttons, which close through hide() too. Only a close no button made is a dismissal,
        // which an edit drawer treats as a cancel. Treating them all as one raised onCancel after
        // a Save or a Delete and twice for a Cancel, and turned a view drawer's OK into false.
        onClose: async () => {
          if (!model.__closedByFooter) {
            if (model.mode === "edit") {
              await model.onCancel?.();
            }
            _resolveShowModal(false);
          }
          await model.onClose?.();
        }
      }),
      deleteButton: useDeleteButton({
        size: "small",
        // Asked here rather than by the button: useDeleteButton captures `showDialog` once
        // at creation, while `deleteConfirmation` is a prop the owner can change later.
        showDialog: false,
        onClick: async () => {
          if (model.deleteConfirmation && !await model.dialogConfirmAction()) {
            return;
          }
          const deleted = await model.onDelete?.();
          if (deleted) {
            _closeFromFooter(false);
          }
        }
      }),
      // Nothing to discard beyond what the owner already knows about, and the owner's own
      // cancel path asks if it needs to — a second prompt here would double up.
      cancelButton: useCancelButton({
        size: "small",
        skipConfirmation: true,
        onClick: async () => {
          await model.onCancel?.();
          _closeFromFooter(false);
        }
      }),
      saveButton: useSaveButton({
        size: "small",
        onClick: async () => {
          await model.validate();
          if (!model.isValid()) {
            return;
          }
          await model.onSave?.();
          _closeFromFooter(true);
        }
      }),
      okButton: useButton({
        contentView: "OK",
        variant: "contained",
        size: "small",
        onClick: () => _closeFromFooter(true)
      })
    },
    methods: {
      show: () => model.open = true,
      hide: () => model.open = false,
      showModal: async () => {
        model.show();
        return await new Promise((resolve) => model.__resolveShowModal = resolve);
      },
      _FooterView: () => {
        if (model.mode === "edit") {
          return /* @__PURE__ */ jsxs(Row, { spacing: "default", verticalAlign: "center", children: [
            /* @__PURE__ */ jsx(model.deleteButton.View, { render: model.showDeleteButton }),
            /* @__PURE__ */ jsx(Block, { fill: true }),
            /* @__PURE__ */ jsx(model.cancelButton.View, {}),
            /* @__PURE__ */ jsx(model.saveButton.View, {})
          ] });
        }
        if (model.mode === "view") {
          return /* @__PURE__ */ jsx(Row, { spacing: "default", horizontalAlign: "right", children: /* @__PURE__ */ jsx(model.okButton.View, {}) });
        }
        return /* @__PURE__ */ jsx(Fragment, { children: model.footerView });
      }
    },
    View: () => /* @__PURE__ */ jsx(model.drawer.View, {})
  };
  const model = useEditBase(struct, params);
  return model;
  function _resolveShowModal(value) {
    if (model.__resolveShowModal) {
      model.__resolveShowModal(value);
      model.__resolveShowModal = void 0;
    }
  }
  function _closeFromFooter(result) {
    model.__closedByFooter = true;
    _resolveShowModal(result);
    model.hide();
  }
}
const EditDrawer = UECA.getFC(useEditDrawer);
export {
  EditDrawer,
  useEditDrawer
};
//# sourceMappingURL=editDrawer.js.map
