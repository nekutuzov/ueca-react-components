import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useUIBase } from "../../base/uiBase.js";
import { Block } from "../../layout/block.js";
function useNotebook(params) {
  const struct = {
    props: {
      id: useNotebook.name,
      pages: [],
      activePage: void 0,
      history: false
    },
    methods: {
      open: (...pages) => {
        _historyClear();
        if (!pages || !pages.length) {
          return;
        }
        model.history = true;
        pages = pages.filter((p) => !!p);
        model.activePage = pages.pop();
        _historyClear();
        _historyPush(...pages);
      },
      close: () => {
        _historyClear();
        model.activePage = void 0;
      },
      closeLastPage: () => {
        let prevPage;
        do {
          prevPage = _historyPop();
        } while (prevPage === model.activePage);
        model.__closingLastPage = true;
        model.activePage = prevPage;
        model.__closingLastPage = false;
      }
    },
    events: {
      onChangingActivePage: (newPage, prevPage) => {
        if (model.history && !model.__closingLastPage) {
          const lastPage = _historyPop();
          if (newPage !== lastPage) {
            if (lastPage) {
              _historyPush(lastPage);
            }
            if (prevPage) {
              _historyPush(prevPage);
            }
          }
        }
        return newPage;
      },
      onChangeHistory: () => _historyClear()
    },
    init: () => _historyClear(),
    View: () => /* @__PURE__ */ jsx(Block, { id: model.htmlId(), children: UECA.renderNode(_getActivePanel().view) })
  };
  const model = useUIBase(struct, params);
  return model;
  function _getActivePanel() {
    const panel = model.pages.find((x) => x.id === model.activePage);
    return panel ?? {
      id: void 0,
      view: void 0
    };
  }
  function _historyPush(...pages) {
    pages?.forEach((p) => model.__historyStack.push(p));
  }
  function _historyPop() {
    return model.__historyStack.pop();
  }
  function _historyClear() {
    model.__historyStack = [];
  }
}
const Notebook = UECA.getFC(useNotebook);
export {
  Notebook,
  useNotebook
};
//# sourceMappingURL=notebook.js.map
