import { UIBaseModel, UIBaseParams, UIBaseStruct, AnyRoute, RouteComp, Routing } from '../../index';
import * as React from "react";
import * as UECA from "ueca-react";
type RouterStruct = UIBaseStruct<{
    props: {
        routes: Routing;
        route: AnyRoute;
        _currentView: React.ReactNode;
        __regExRoutes: {
            regExPath: RegExp;
            path: string;
            params: Record<string, unknown>;
            component: RouteComp;
        }[];
    };
    methods: {
        setPath: (path: string) => boolean;
        lookupRoute: (path: string) => AnyRoute;
    };
}>;
declare function routeKey(route: AnyRoute): string;
type RouterParams = UIBaseParams<RouterStruct>;
type RouterModel = UIBaseModel<RouterStruct>;
declare function useRouter(params?: RouterParams): RouterModel;
declare const Router: (params: UECA.ComponentElementParams<RouterStruct, UECA.BusMessages>) => UECA.ReactElement;
export { RouterModel, RouterParams, useRouter, Router, routeKey };
