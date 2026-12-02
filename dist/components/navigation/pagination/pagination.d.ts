import { ButtonModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type PaginationItem = number | "gap";
type PaginationLabels = {
    previous: string;
    next: string;
    pages: string;
    page: string;
    currentPage: string;
};
type PaginationStruct = UIBaseStruct<{
    props: {
        page: number;
        pageCount: number;
        siblings: number;
        disabled: boolean;
        labels: Partial<PaginationLabels>;
    };
    children: {
        previousButton: ButtonModel;
        nextButton: ButtonModel;
    };
    methods: {
        items: () => PaginationItem[];
        goTo: (page: number) => void;
    };
}>;
type PaginationParams = UIBaseParams<PaginationStruct>;
type PaginationModel = UIBaseModel<PaginationStruct>;
declare function usePagination(params?: PaginationParams): PaginationModel;
declare function paginationItems(page: number, pageCount: number, siblings?: number): PaginationItem[];
declare const Pagination: (params: UECA.ComponentElementParams<PaginationStruct, UECA.BusMessages>) => UECA.ReactElement;
export { PaginationItem, PaginationLabels, PaginationParams, PaginationModel, usePagination, Pagination, paginationItems };
