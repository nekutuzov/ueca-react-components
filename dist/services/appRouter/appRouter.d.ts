import { RegisteredRoute, RouteLayoutModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../index';
import * as UECA from "ueca-react";
type AppRouterStruct = UIBaseStruct<{
    props: {
        layouts: RouteLayoutModel[];
        defaultRoute: RegisteredRoute;
        _activeLayout: RouteLayoutModel;
    };
}>;
type AppRouterParams = UIBaseParams<AppRouterStruct>;
type AppRouterModel = UIBaseModel<AppRouterStruct>;
declare function useAppRouter(params?: AppRouterParams): AppRouterModel;
declare const AppRouter: (params: UECA.ComponentElementParams<AppRouterStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AppRouterParams, AppRouterModel, useAppRouter, AppRouter };
