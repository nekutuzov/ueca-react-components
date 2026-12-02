import type * as UECA from "ueca-react";
type RouteComp = (params?: Record<string, unknown>) => UECA.ReactElement;
type Routing = Record<string, RouteComp>;
type Route<R extends Routing> = {
    [K in keyof R]: {
        path: K;
        params?: Parameters<R[K]>[0];
        section?: string;
    };
}[keyof R];
type AnyRoute = Route<Routing>;
export type { RouteComp, Routing, Route, AnyRoute };
