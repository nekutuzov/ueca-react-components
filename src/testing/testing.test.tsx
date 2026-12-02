import { describe, expect, it, vi } from "vitest";
import * as UECA from "ueca-react";
import { appMessageBus, UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase } from "ueca-react-components";
import {
    assertNoUecaErrors, mount, ResizeObserverStub, settle, stubBus, stubMessages, takeUecaErrors
} from "ueca-react-components/testing";

// The helpers in ueca-react-components/testing are public API: apps test their own components with
// them. These tests pin what each one promises.

type ProbeStruct = UIBaseStruct<{
    props: {
        label: string;
    };
}>;

function useProbe(params?: UIBaseParams<ProbeStruct>): UIBaseModel<ProbeStruct> {
    const struct: ProbeStruct = {
        props: {
            id: useProbe.name,
            label: ""
        },

        View: () => <span id={model.htmlId()}>{model.label}</span>
    };

    const model = useUIBase(struct, params);
    return model;
}

const Probe = UECA.getFC(useProbe);

describe("UECA error capture", () => {
    it("hands back the errors UECA reported, and forgets them", () => {
        const boom = new Error("boom");
        UECA.globalSettings.errorHandler(boom);

        expect(takeUecaErrors()).toEqual([boom]);
        expect(takeUecaErrors()).toEqual([]);
    });

    it("fails listing every error nobody took", () => {
        UECA.globalSettings.errorHandler(new Error("first"));
        UECA.globalSettings.errorHandler(new Error("second"));

        expect(() => assertNoUecaErrors()).toThrow(/2 unexpected error\(s\)[\s\S]*first[\s\S]*second/);
    });

    it("passes when nothing was reported", () => {
        expect(() => assertNoUecaErrors()).not.toThrow();
    });
});

describe("mount", () => {
    it("resolves once the component has mounted, with its model", async () => {
        const { model } = await mount(Probe, { id: "probe", label: "one" });

        expect(model.label).toBe("one");
        expect(document.getElementById("probe").textContent).toBe("one");
    });

    it("re-renders with new params and waits for them to land", async () => {
        const { model, update } = await mount(Probe, { id: "probe", label: "one" });

        await update({ id: "probe", label: "two" });

        expect(model.label).toBe("two");
        expect(document.getElementById("probe").textContent).toBe("two");
    });

    it("still runs the init and mount hooks the test passes", async () => {
        const init = vi.fn();
        const mounted = vi.fn();

        await mount(Probe, { id: "probe", init, mount: mounted });

        expect(init).toHaveBeenCalledOnce();
        expect(mounted).toHaveBeenCalledOnce();
    });

    it("fails with the errors UECA reported when a component never mounts", async () => {
        vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
        const stuck = mount(Probe, {
            id: "probe",
            init: () => {
                UECA.globalSettings.errorHandler(new Error("stuck in init"));
                return new Promise<void>(() => { });
            }
        });
        const outcome = expect(stuck).rejects.toThrow(/did not mount within 3000ms.*UECA errors: stuck in init/);

        await vi.advanceTimersByTimeAsync(3000);

        await outcome;
    });
});

describe("stubMessages", () => {
    it("answers a message in place of the service and hands back the handlers", async () => {
        const bus = await stubMessages({ "Dialog.Confirmation": vi.fn(async () => true) });

        const answer = await appMessageBus.unicast("Dialog.Confirmation", { title: "Delete", message: "Sure?" });
        await settle();

        expect(answer).toBe(true);
        expect(bus["Dialog.Confirmation"]).toHaveBeenCalledWith({ title: "Delete", message: "Sure?" });
    });
});

describe("mount under StrictMode", () => {
    // StrictMode mounts, unmounts and mounts again; mount still resolves with the live model.
    it("resolves with the model when rendered under React.StrictMode", async () => {
        const { model } = await mount(Probe, { id: "probe", label: "strict" }, { reactStrictMode: true });

        expect(model.label).toBe("strict");
        expect(document.getElementById("probe").textContent).toBe("strict");
    });
});

describe("stubBus", () => {
    it("answers the messages it names, and records every call in order", async () => {
        const bus = stubBus({ "Dialog.Confirmation": () => true });

        expect(await appMessageBus.unicast("Dialog.Confirmation", { title: "Delete", message: "Sure?" })).toBe(true);
        await appMessageBus.unicast("Dialog.Close");

        expect(bus.names()).toEqual(["Dialog.Confirmation", "Dialog.Close"]);
        expect(bus.payloads("Dialog.Confirmation")).toEqual([{ title: "Delete", message: "Sure?" }]);
        expect(bus.count("Dialog.Close")).toBe(1);
        expect(bus.indexOf("Dialog.Confirmation")).toBeLessThan(bus.indexOf("Dialog.Close"));
    });

    // stubMessages cannot stand in for one message of a mounted service: a message has one answerer.
    it("passes every other message through to whatever answers it", async () => {
        const handlers = await stubMessages({ "Dialog.Confirmation": vi.fn(async () => false), "Dialog.Close": vi.fn(async () => { }) });
        const bus = stubBus({ "Dialog.Close": () => undefined });

        expect(await appMessageBus.unicast("Dialog.Confirmation", { title: "T", message: "M" })).toBe(false);
        await appMessageBus.unicast("Dialog.Close");

        expect(handlers["Dialog.Confirmation"]).toHaveBeenCalledOnce();
        expect(handlers["Dialog.Close"]).not.toHaveBeenCalled();
        expect(bus.names()).toEqual(["Dialog.Confirmation", "Dialog.Close"]);
    });

    it("turns an answer that throws into a rejection, takes a new answer mid-test, and forgets on clear", async () => {
        const bus = stubBus({ "Dialog.Confirmation": () => { throw new Error("refused"); } });

        await expect(appMessageBus.unicast("Dialog.Confirmation", { title: "T", message: "M" })).rejects.toThrow("refused");

        bus.answer("Dialog.Confirmation", () => true);
        bus.clear();
        expect(await appMessageBus.unicast("Dialog.Confirmation", { title: "T", message: "M" })).toBe(true);
        expect(bus.calls).toEqual([{ message: "Dialog.Confirmation", payload: { title: "T", message: "M" } }]);
    });
});

describe("browser stubs", () => {
    it("lets a test fire the resize observers watching an element, or all of them", () => {
        const seen: string[] = [];
        const a = document.createElement("div");
        const b = document.createElement("div");
        const watchA = new ResizeObserver(() => seen.push("a"));
        const watchB = new ResizeObserver(() => seen.push("b"));
        watchA.observe(a);
        watchB.observe(b);

        ResizeObserverStub.trigger(a);
        expect(seen).toEqual(["a"]);

        ResizeObserverStub.trigger();
        expect(seen).toEqual(["a", "a", "b"]);

        watchA.unobserve(a);
        ResizeObserverStub.trigger(a);
        expect(seen).toEqual(["a", "a", "b"]);

        watchA.disconnect();
        watchB.disconnect();
        expect(ResizeObserverStub.instances.size).toBe(0);
    });

    it("answers every media query as not matching", () => {
        const query = window.matchMedia("(prefers-color-scheme: dark)");

        expect(query.matches).toBe(false);
        expect(query.media).toBe("(prefers-color-scheme: dark)");
    });

    it("scrolls an element by coordinates or by options", () => {
        const el = document.createElement("div");

        el.scrollTo(5, 7);
        expect([el.scrollLeft, el.scrollTop]).toEqual([5, 7]);

        el.scrollTo({ top: 20 });
        expect([el.scrollLeft, el.scrollTop]).toEqual([5, 20]);

        el.scrollTo({ left: 9 });
        expect([el.scrollLeft, el.scrollTop]).toEqual([9, 20]);

        // Not in the DOM typings, but browsers accept it and the stub keeps the vertical position.
        (el as unknown as { scrollTo(x: number): void }).scrollTo(3);
        expect([el.scrollLeft, el.scrollTop]).toEqual([3, 20]);
    });

    it("makes the APIs jsdom lacks callable", async () => {
        const el = document.createElement("div");

        expect(() => {
            el.scrollIntoView();
            el.setPointerCapture(1);
            el.releasePointerCapture(1);
            window.scrollTo(0, 0);
            window.alert("hi");
        }).not.toThrow();
        expect(el.hasPointerCapture(1)).toBe(false);
        expect(window.open("https://example.com")).toBeNull();
        expect(CSS.escape("a.b c")).toBe(String.raw`a\.b\ c`);
        await expect(navigator.clipboard.writeText("x")).resolves.toBeUndefined();
    });
});
