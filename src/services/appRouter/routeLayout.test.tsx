import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import * as UECA from "ueca-react";
import {
    RouteLayout, RouteLayoutModel, RouteLayoutParams, RouteLayoutStruct, Routing, useRouteLayoutBase
} from "ueca-react-components";
import { mount, settle } from "ueca-react-components/testing";

const ROUTES: Routing = {
    "/": () => <p data-testid="view">home</p>,
    "/users/:id": (p) => <p data-testid="view">user {String(p?.id)}</p>
};

type FramedStruct = RouteLayoutStruct<UECA.GeneralComponentStruct>;

// A layout with a frame, the way an app builds one on the base.
function useFramed(params?: RouteLayoutParams<FramedStruct>): RouteLayoutModel<FramedStruct> {
    const struct: FramedStruct = {
        props: {
            id: useFramed.name
        },

        View: () =>
            <section id={model.htmlId()}>
                <header>Frame</header>
                <model.router.View />
            </section>
    };

    const model = useRouteLayoutBase(struct, params);
    return model;
}

const Framed = UECA.getFC(useFramed);

describe("RouteLayout", () => {
    it("knows the routes of its table, with their params", async () => {
        const { model } = await mount(RouteLayout, { id: "layout", routes: ROUTES });

        expect(model.lookupRoute("/users/7")).toEqual({ path: "/users/:id", params: { id: "7" } });
        expect(model.lookupRoute("/nowhere")).toBeUndefined();
    });

    it("shows the view of the route it is given, and nothing before", async () => {
        const { model } = await mount(RouteLayout, { id: "layout", routes: ROUTES });
        expect(screen.queryByTestId("view")).toBeNull();

        model.route = { path: "/users/:id", params: { id: "7" } };
        await settle();

        expect(screen.getByTestId("view")).toHaveTextContent("user 7");
        expect(model.router.route).toEqual({ path: "/users/:id", params: { id: "7" } });
    });
});

describe("useRouteLayoutBase", () => {
    it("puts the active view inside the frame an app layout draws", async () => {
        const { model } = await mount(Framed, { id: "framed", routes: ROUTES });

        model.route = { path: "/" };
        await settle();

        const frame = document.getElementById("framed");
        expect(frame).toHaveTextContent("Frame");
        expect(frame).toContainElement(screen.getByTestId("view"));
    });
});
