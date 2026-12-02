import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../index';
import * as UECA from "ueca-react";
type ScreenBasePartialStruct = UIBaseStruct<{
    props: {
        routeParams: Record<string, unknown>;
    };
    methods: {
        updateRouteParams: (params: Record<string, unknown>, patch?: boolean) => Promise<void>;
    };
}>;
type ScreenBaseStruct<T extends UECA.GeneralComponentStruct> = ScreenBasePartialStruct & UIBaseStruct<T>;
type ScreenBaseParams<T extends ScreenBasePartialStruct = ScreenBaseStruct<UECA.GeneralComponentStruct>> = UIBaseParams<T>;
type ScreenBaseModel<T extends ScreenBasePartialStruct = ScreenBasePartialStruct> = UIBaseModel<T>;
declare function useScreenBase<T extends ScreenBasePartialStruct>(extStruct: T, params?: ScreenBaseParams<T>): ScreenBaseModel<T>;
export { useScreenBase, ScreenBaseModel, ScreenBaseStruct, ScreenBaseParams };
