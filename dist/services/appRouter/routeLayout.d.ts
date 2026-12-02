import { RegisteredRoute, RouterModel, Routing, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../index';
import * as UECA from "ueca-react";
type RouteLayoutPartialStruct = UIBaseStruct<{
    props: {
        routes: Routing;
        route: RegisteredRoute;
    };
    children: {
        router: RouterModel;
    };
    methods: {
        lookupRoute: (path: string) => RegisteredRoute;
    };
}>;
type RouteLayoutStruct<T extends UECA.GeneralComponentStruct> = RouteLayoutPartialStruct & UIBaseStruct<T>;
type RouteLayoutParams<T extends RouteLayoutPartialStruct = RouteLayoutStruct<UECA.GeneralComponentStruct>> = UIBaseParams<T>;
type RouteLayoutModel<T extends RouteLayoutPartialStruct = RouteLayoutPartialStruct> = UIBaseModel<T>;
declare function useRouteLayoutBase<T extends RouteLayoutPartialStruct>(extStruct: T, params?: RouteLayoutParams<T>): RouteLayoutModel<T>;
declare function useRouteLayout(params?: RouteLayoutParams): RouteLayoutModel;
declare const RouteLayout: (params: UECA.ComponentElementParams<RouteLayoutStruct<UECA.GeneralComponentStruct>, UECA.BusMessages>) => UECA.ReactElement;
export { RouteLayoutStruct, RouteLayoutParams, RouteLayoutModel, useRouteLayoutBase, useRouteLayout, RouteLayout };
