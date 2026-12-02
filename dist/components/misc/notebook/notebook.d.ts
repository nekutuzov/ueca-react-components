import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type StructNotebook<T extends string = string> = UIBaseStruct<{
    props: {
        pages: NotebookPage<T>[];
        activePage: T;
        history: boolean;
        __historyStack: T[];
        __closingLastPage: boolean;
    };
    methods: {
        /**
         * Open a page(s) with history reset.
         * @param pages The list of pages to open. If more than one page provided the last becomes active and the rest go to the history.
         */
        open: (...pages: T[]) => void;
        /**
         * Closes all open pages with history reset.
         */
        close: () => void;
        /**
         * Close the active page and opens previous page from history.
         */
        closeLastPage: () => void;
    };
}>;
type NotebookParams<T extends string = string> = UIBaseParams<StructNotebook<T>>;
type NotebookModel<T extends string = string> = UIBaseModel<StructNotebook<T>>;
type NotebookPage<T> = {
    id: T;
    view: React.ReactNode;
};
declare function useNotebook<T extends string = string>(params?: NotebookParams<T>): NotebookModel<T>;
declare const Notebook: <T extends string = string>(params: UECA.ComponentElementParams<StructNotebook<T>, UECA.BusMessages>) => UECA.ReactElement;
export { NotebookPage, NotebookParams, NotebookModel, useNotebook, Notebook };
