import * as UECA from "ueca-react";
import { useUIBase } from "./uiBase.js";
function useEditBase(extStruct, params) {
  const struct = {
    props: {
      modelsToValidate: [],
      _internalValidationError: void 0
    },
    methods: {
      getValidationError: () => {
        const errors = [];
        model.modelsToValidate?.forEach((x) => {
          const err = x.getValidationError();
          if (err) {
            errors.push(err);
          }
        });
        if (model._internalValidationError) {
          errors.push(model._internalValidationError);
        }
        return errors.length && errors.join("\r\n") || void 0;
      },
      validate: async (errorText) => {
        await Promise.all((model.modelsToValidate ?? []).map((x) => x.validate()));
        model._internalValidationError = await model.onInternalValidate?.();
        if (model._internalValidationError) {
          return;
        }
        model._internalValidationError = await model.onValidate?.();
        if (model._internalValidationError) {
          return;
        }
        model._internalValidationError = errorText;
      },
      isValid: () => !model.getValidationError(),
      resetValidationErrors: () => {
        model.modelsToValidate?.map(async (x) => x.resetValidationErrors());
        model._internalValidationError = void 0;
      }
    }
  };
  const model = UECA.useExtendedComponent(struct, extStruct, params, useUIBase);
  return model;
}
function isEmptyValue(value) {
  return value == null || typeof value === "string" && value.trim() === "";
}
export {
  isEmptyValue,
  useEditBase
};
//# sourceMappingURL=editBase.js.map
