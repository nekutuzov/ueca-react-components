import type * as UECA from "ueca-react";

// A route table maps a path pattern to the view it shows:
//
//     const screenRoutes = {
//         "/": () => <HomeScreen id={"homeScreen"} />,
//         "/users/:id": (p) => <UserScreen id={"userScreen"} userId={p?.id} />,
//         "/config?:tab": () => <ConfigScreen id={"configScreen"} />
//     };
//
// `Route<typeof screenRoutes>` is then the union of every route object that table accepts.

type RouteComp = (params?: Record<string, unknown>) => UECA.ReactElement;

type Routing = Record<string, RouteComp>;

// `section` is an anchor within the page - the fragment of the URL. It sits beside the path rather
// than inside it: lookupRoute matches the path with a regular expression, so a "#id" glued onto the
// path would match no route at all.
type Route<R extends Routing> = {
    [K in keyof R]: { path: K, params?: Parameters<R[K]>[0], section?: string }
}[keyof R];

type AnyRoute = Route<Routing>;

export type { RouteComp, Routing, Route, AnyRoute };
