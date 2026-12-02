type BusCall = {
    message: string;
    payload?: unknown;
};
type BusAnswer = (payload?: any) => unknown;
type BusStub = {
    readonly calls: BusCall[];
    readonly names: () => string[];
    readonly payloads: (message: string) => unknown[];
    readonly count: (message: string) => number;
    readonly indexOf: (message: string) => number;
    readonly answer: (message: string, handler: BusAnswer) => void;
    readonly clear: () => void;
};
declare function stubBus(answers?: Record<string, BusAnswer>): BusStub;
export { stubBus };
export type { BusAnswer, BusCall, BusStub };
