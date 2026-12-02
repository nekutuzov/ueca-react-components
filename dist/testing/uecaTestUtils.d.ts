import { RenderOptions, RenderResult } from '@testing-library/react';
import { RegisteredMessage } from '../index';
import * as UECA from "ueca-react";
type AnyComponent = (params: any) => UECA.ReactElement;
type ParamsOf<C extends AnyComponent> = NonNullable<Parameters<C>[0]>;
type ModelOf<C extends AnyComponent> = NonNullable<ParamsOf<C>["init"]> extends (model: infer M) => unknown ? M : never;
type MountResult<C extends AnyComponent> = RenderResult & {
    model: ModelOf<C>;
    update: (params: ParamsOf<C>) => Promise<void>;
};
declare function mount<C extends AnyComponent>(Component: C, params?: ParamsOf<C>, options?: RenderOptions): Promise<MountResult<C>>;
declare function settle(ms?: number): Promise<void>;
type MessageHandlers = Partial<UECA.BusMessageHandlers<RegisteredMessage>>;
declare function stubMessages<H extends MessageHandlers>(handlers: H): Promise<H>;
export { mount, settle, stubMessages };
export type { MountResult, ModelOf, ParamsOf };
