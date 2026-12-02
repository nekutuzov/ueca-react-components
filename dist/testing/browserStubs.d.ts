type ResizeCallback = (entries: ResizeObserverEntry[], observer: ResizeObserver) => void;
declare class ResizeObserverStub {
    private readonly callback;
    static readonly instances: Set<ResizeObserverStub>;
    readonly targets: Set<Element>;
    constructor(callback: ResizeCallback);
    observe(target: Element): void;
    unobserve(target: Element): void;
    disconnect(): void;
    static trigger(target?: Element): void;
}
declare function installBrowserStubs(): void;
export { installBrowserStubs, ResizeObserverStub };
