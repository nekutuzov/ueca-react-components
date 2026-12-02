import { jsx, jsxs } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                         */
import { useButton } from "../../buttons/button/button.js";
import { useProgressBar } from "../../misc/progressBar/progressBar.js";
import { useDialog } from "../dialog/dialog.js";
import { useUIBase } from "../../base/uiBase.js";
import { Row } from "../../layout/row.js";
import { Col } from "../../layout/col.js";
import { Icon } from "../../misc/icon/icon.js";
const DEFAULT_LABELS = {
  title: "Uploading file",
  uploading: "Uploading… {percent}%",
  processing: "Processing…",
  cancel: "Cancel"
};
function useUploadProgressDialog(params) {
  const struct = {
    props: {
      id: useUploadProgressDialog.name,
      open: false,
      fileName: void 0,
      fileSize: void 0,
      progress: 0,
      processing: false,
      labels: void 0
    },
    children: {
      dialog: useDialog({
        open: UECA.bind(() => model, "open"),
        backdropClose: false,
        fullWidth: true,
        titleView: () => /* @__PURE__ */ jsxs(Row, { spacing: "small", verticalAlign: "center", children: [
          /* @__PURE__ */ jsx("span", { className: "ueca-upload-progress-icon", children: /* @__PURE__ */ jsx(Icon, { name: "upload", size: "inherit", color: "primary.main" }) }),
          /* @__PURE__ */ jsx("span", { children: _text().title })
        ] }),
        contentView: () => /* @__PURE__ */ jsxs(Col, { spacing: "small", children: [
          /* @__PURE__ */ jsxs(Row, { spacing: "small", verticalAlign: "center", children: [
            /* @__PURE__ */ jsx("strong", { className: "ueca-upload-progress-file", children: model.fileName ?? "" }),
            model.fileSize > 0 && /* @__PURE__ */ jsx("span", { className: "ueca-upload-progress-size", children: _byteSize(model.fileSize) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "ueca-upload-progress-status", "aria-live": "polite", children: model._statusText() }),
          /* @__PURE__ */ jsx(model.progressBar.View, {})
        ] }),
        actionView: () => /* @__PURE__ */ jsx(Row, { horizontalAlign: "right", spacing: "default", children: /* @__PURE__ */ jsx(model.cancelButton.View, {}) }),
        onClose: async () => {
          await model.onCancel?.();
        }
      }),
      progressBar: useProgressBar({
        percentage: true,
        // No figure while processing: an indeterminate bar says "working" without a number that
        // would sit at 100% for as long as the owner takes.
        value: () => model.processing ? void 0 : model.progress
      }),
      // The chip every dialog answer wears: outlined, on the 24px rung.
      cancelButton: useButton({
        contentView: () => _text().cancel,
        variant: "outlined",
        size: "xsmall",
        onClick: async () => {
          await model.onCancel?.();
        }
      })
    },
    methods: {
      _statusText: () => model.processing ? _text().processing : _text().uploading.replace("{percent}", String(Math.round(model.progress ?? 0)))
    },
    View: () => /* @__PURE__ */ jsx(model.dialog.View, {})
  };
  const model = useUIBase(struct, params);
  return model;
  function _text() {
    return { ...DEFAULT_LABELS, ...model.labels };
  }
}
function _byteSize(bytes) {
  const units = [["TB", 1024 ** 4], ["GB", 1024 ** 3], ["MB", 1024 ** 2], ["KB", 1024], ["B", 1]];
  const [unit, size] = units.find(([, step]) => bytes >= step) ?? units[units.length - 1];
  const value = bytes / size;
  const digits = unit !== "B" && value < 10 ? 1 : 0;
  return `${value.toLocaleString(void 0, { maximumFractionDigits: digits })} ${unit}`;
}
const UploadProgressDialog = UECA.getFC(useUploadProgressDialog);
export {
  UploadProgressDialog,
  useUploadProgressDialog
};
//# sourceMappingURL=uploadProgressDialog.js.map
