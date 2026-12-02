import { vi } from "vitest";
import { appMessageBus } from "ueca-react-components";

// A partial stand-in for the message bus, for a test of one END of a conversation: a service that
// asks the API for a session, tells the storage service to keep an id, announces itself. In a unit
// test none of those answerers is mounted, so every such call resolves to undefined and the model
// quietly takes its "it said no" branch, which is how a green test ends up asserting nothing.
//
// stubBus answers the messages a test names and FALLS THROUGH to the real bus for everything else,
// so a mounted service, and the model's own `messages:` handlers, still answer. Every call is
// recorded, and that record is usually the assertion: what a model tells the rest of the app, and in
// what order. Unlike stubMessages it mounts nothing, so it can stand in for one message of a service
// that is mounted, which stubMessages cannot: a message has one answerer.
//
//     const bus = stubBus({ "Api.Session.Open": () => ({ id: "s1" }) });
//     await model.signIn();
//     expect(bus.names()).toEqual(["Api.Session.Open", "App.LocalStorage.Write"]);
//
// It spies on appMessageBus.unicast, which the test setup's restoreMocks puts back after each test.

type BusCall = { message: string; payload?: unknown };

// `any` rather than `unknown`: a test writes `(key: string) => storage[key]` and should not have to
// cast its own payload back out of the contract it stands in for.
type BusAnswer = (payload?: any) => unknown;

type BusStub = {
    // Every message sent, in order.
    readonly calls: BusCall[];
    // The names only: the cheapest ordering assertion, and usually the one that fails first.
    readonly names: () => string[];
    // The payloads sent with one message, in order.
    readonly payloads: (message: string) => unknown[];
    // How many times a message was sent.
    readonly count: (message: string) => number;
    // The index of a message's first send, or -1, to assert that one call precedes another.
    readonly indexOf: (message: string) => number;
    // Adds or replaces an answer mid-test: a server that starts refusing, say.
    readonly answer: (message: string, handler: BusAnswer) => void;
    // Forgets the calls so far, so the next assertion sees only what follows.
    readonly clear: () => void;
};

function stubBus(answers: Record<string, BusAnswer> = {}): BusStub {
    const table: Record<string, BusAnswer> = { ...answers };
    const calls: BusCall[] = [];
    const passThrough = appMessageBus.unicast.bind(appMessageBus);

    vi.spyOn(appMessageBus, "unicast").mockImplementation(((message: string, payload: unknown) => {
        calls.push({ message, payload });
        const handler = table[message];
        if (!handler) {
            return passThrough(message as never, payload as never);
        }
        // Run inside the promise, so a handler that THROWS reaches the caller as a rejection: how a
        // test says "the server refused" without building a rejected promise by hand.
        return Promise.resolve().then(() => handler(payload));
    }) as never);

    return {
        calls: calls,
        names: () => calls.map((call) => call.message),
        payloads: (message) => calls.filter((call) => call.message === message).map((call) => call.payload),
        count: (message) => calls.filter((call) => call.message === message).length,
        indexOf: (message) => calls.findIndex((call) => call.message === message),
        answer: (message, handler) => {
            table[message] = handler;
        },
        clear: () => {
            calls.length = 0;
        }
    };
}

export { stubBus };
export type { BusAnswer, BusCall, BusStub };
