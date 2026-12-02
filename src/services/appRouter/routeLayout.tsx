import * as UECA from "ueca-react";
import {
    RegisteredRoute, RouterModel, Routing, UIBaseModel, UIBaseParams, UIBaseStruct, useRouter, useUIBase
} from "ueca-react-components";

// A layout AppRouter can show: a route table, and the frame around whichever of its routes is
// active. The router asks each layout it was given whether it knows an address (lookupRoute) and
// shows the one that does.
//
// useRouteLayoutBase is the base for a layout with a frame - a side bar, a top bar - which puts
// <model.router.View /> where the screen goes. useRouteLayout / RouteLayout is the layout with no
// frame at all: the screen alone.
type RouteLayoutPartialStruct = UIBaseStruct<{
    props: {
        routes: Routing;
        // The active route. Assigned by AppRouter; it is the inner Router's route.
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

function useRouteLayoutBase<T extends RouteLayoutPartialStruct>(extStruct: T, params?: RouteLayoutParams<T>): RouteLayoutModel<T> {
    const struct: RouteLayoutPartialStruct = {
        props: {
            routes: {},
            // The router's own route, read and written through: a route the router refuses is never
            // taken, so the layout cannot hold one that is not showing. Bound the other way (this prop
            // fed into the router's params) nothing at the source refused what the router's
            // onChangingRoute rejected, and the binding retried until UECA reported it had not settled.
            route: UECA.bind(() => model.router.route as RegisteredRoute, (route) => { model.router.route = route; })
        },

        children: {
            router: useRouter({ routes: () => model.routes })
        },

        methods: {
            lookupRoute: (path) => model.router.lookupRoute(path) as RegisteredRoute
        },

        View: () => <model.router.View />
    };

    const model = UECA.useExtendedComponent(struct, extStruct, params, useUIBase);
    return model;
}

// The layout with no frame: the active route's view alone. For routes that render outside the
// app's chrome, and for external addresses that open in a new tab and never render here at all.
function useRouteLayout(params?: RouteLayoutParams): RouteLayoutModel {
    const struct: RouteLayoutStruct<UECA.GeneralComponentStruct> = {
        props: {
            id: useRouteLayout.name
        }
    };

    const model = useRouteLayoutBase(struct, params);
    return model;
}

const RouteLayout = UECA.getFC(useRouteLayout);

export { RouteLayoutStruct, RouteLayoutParams, RouteLayoutModel, useRouteLayoutBase, useRouteLayout, RouteLayout };
