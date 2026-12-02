import * as UECA from "ueca-react";
import { useBase } from "../../components/base/base.js";
function useAppLocalStorage(params) {
  const struct = {
    props: {
      id: useAppLocalStorage.name,
      retiredKeys: []
    },
    methods: {
      read: (key) => {
        const value = window.localStorage.getItem(key);
        return value ?? "";
      },
      write: (key, value) => {
        window.localStorage.setItem(key, value);
      },
      clear: (key) => {
        window.localStorage.removeItem(key);
      }
    },
    messages: {
      "App.LocalStorage.Read": async (key) => model.read(key),
      "App.LocalStorage.Write": async (p) => model.write(p.key, p.value),
      "App.LocalStorage.Clear": async (key) => model.clear(key)
    },
    init: () => {
      for (const key of model.retiredKeys ?? []) {
        window.localStorage.removeItem(key);
      }
    }
  };
  const model = useBase(struct, params);
  return model;
}
const AppLocalStorage = UECA.getFC(useAppLocalStorage);
export {
  AppLocalStorage,
  useAppLocalStorage
};
//# sourceMappingURL=appLocalStorage.js.map
