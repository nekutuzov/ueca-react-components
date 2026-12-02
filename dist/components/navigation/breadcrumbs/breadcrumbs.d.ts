import { default as React } from 'react';
import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type BreadcrumbsStruct = UIBaseStruct<{
    props: {
        childrenView: React.ReactNode;
        separator: React.ReactNode;
    };
    events: {
        onClick: (target: BreadcrumbsModel) => UECA.MaybePromise;
    };
}>;
type BreadcrumbsParams = UIBaseParams<BreadcrumbsStruct>;
type BreadcrumbsModel = UIBaseModel<BreadcrumbsStruct>;
declare function useBreadcrumbs(params?: BreadcrumbsParams): BreadcrumbsModel;
declare const Breadcrumbs: (params: UECA.ComponentElementParams<BreadcrumbsStruct, UECA.BusMessages>) => UECA.ReactElement;
export { BreadcrumbsModel, BreadcrumbsParams, useBreadcrumbs, Breadcrumbs };
