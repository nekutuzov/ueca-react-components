import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css             */
import { useBase } from "../../base/base.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useDropZone(params) {
  const struct = {
    props: {
      id: useDropZone.name,
      contentView: void 0,
      hidden: false,
      fileMask: "*",
      multiple: false,
      _dragOver: false
    },
    methods: {
      openPicker: async () => {
        const files = await model.selectFiles(model.fileMask, model.multiple);
        if (files?.length) {
          await _take(files);
        }
      }
    },
    View: () => /* @__PURE__ */ jsx(
      "div",
      {
        id: model.htmlId(),
        className: "ueca-dropzone" + (model.hidden ? " ueca-hidden" : "") + (model._dragOver ? " ueca-over" : ""),
        onDragEnter: (e) => {
          e.preventDefault();
          model._dragOver = true;
        },
        onDragOver: (e) => {
          e.preventDefault();
          model._dragOver = true;
        },
        onDragLeave: (e) => {
          e.preventDefault();
          if (!e.relatedTarget) {
            model._dragOver = false;
          }
        },
        onDrop: _onDrop,
        children: model.contentView
      }
    )
  };
  const model = useBase(struct, params);
  return model;
  function _onDrop(e) {
    e.preventDefault();
    model._dragOver = false;
    const files = e.dataTransfer?.files;
    if (files && files.length) {
      asyncSafe(async () => await _take(Array.from(files)));
    }
  }
  async function _take(files) {
    const accepted = files.filter((file) => isAcceptedFile(file, model.fileMask));
    const rejected = files.filter((file) => !accepted.includes(file));
    if (rejected.length && model.onReject) {
      await model.onReject(rejected, model);
    }
    const taken = model.multiple ? accepted : accepted.slice(0, 1);
    if (taken.length && model.onDrop) {
      await model.onDrop(taken, model);
    }
  }
}
function isAcceptedFile(file, filter) {
  const tokens = (filter ?? "").split(",").map((token) => token.trim().toLowerCase()).filter((token) => token);
  if (!tokens.length) {
    return true;
  }
  const fileName = file.name.toLowerCase();
  const fileType = (file.type ?? "").toLowerCase();
  return tokens.some((token) => {
    if (token === "*" || token === "*.*") {
      return true;
    }
    if (token.startsWith("*.") || token.startsWith(".")) {
      return fileName.endsWith(token.substring(token.indexOf(".")));
    }
    if (token.endsWith("/*")) {
      return fileType.startsWith(token.substring(0, token.length - 1));
    }
    if (token.includes("/")) {
      return fileType === token;
    }
    return fileName.endsWith("." + token);
  });
}
const DropZone = UECA.getFC(useDropZone);
export {
  DropZone,
  isAcceptedFile,
  useDropZone
};
//# sourceMappingURL=dropZone.js.map
