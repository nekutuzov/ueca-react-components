import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useBase } from "../../base/base.js";
function useFileSelector(params) {
  const struct = {
    props: {
      id: useFileSelector.name
    },
    methods: {
      select: async (fileMask, multiselect) => {
        const files = await _selectFiles(fileMask, multiselect);
        return files?.length ? files : void 0;
      }
    },
    View: () => /* @__PURE__ */ jsx("input", { id: model.htmlId(), type: "file", hidden: true })
  };
  const model = useBase(struct, params);
  return model;
  async function _selectFiles(fileMask, multiselect) {
    const promise = new Promise((resolve) => {
      const input = document.getElementById(model.htmlId());
      if (!input) {
        throw Error(`DOM element id="${model.htmlId()}" not found`);
      }
      input.accept = fileMask;
      input.multiple = multiselect;
      input.onchange = () => {
        if (!input.files?.length) {
          resolve(void 0);
        } else {
          const files = [];
          for (let i = 0; i < input.files.length; i++) {
            files.push(input.files[i]);
          }
          resolve(files);
        }
      };
      const oldOnFocus = document.body.onfocus;
      document.body.onfocus = () => {
        document.body.onfocus = oldOnFocus;
        setTimeout(() => {
          if (!input.files.length) {
            resolve(void 0);
          }
        }, 100);
      };
      setTimeout(() => {
        input.value = "";
        input.focus();
        input.click();
      });
    });
    return promise;
  }
}
const FileSelector = UECA.getFC(useFileSelector);
export {
  FileSelector,
  useFileSelector
};
//# sourceMappingURL=fileSelector.js.map
