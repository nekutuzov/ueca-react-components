import { BaseModel, BaseParams, BaseStruct, RegisteredStorageKey } from '../../index';
import * as UECA from "ueca-react";
type Struct = BaseStruct<{
    props: {
        retiredKeys: readonly string[];
    };
    methods: {
        read: (key: RegisteredStorageKey) => string;
        write: (key: RegisteredStorageKey, value: string) => void;
        clear: (key: RegisteredStorageKey) => void;
    };
}>;
type AppLocalStorageParams = BaseParams<Struct>;
type AppLocalStorageModel = BaseModel<Struct>;
declare function useAppLocalStorage(params?: AppLocalStorageParams): AppLocalStorageModel;
declare const AppLocalStorage: (params: UECA.ComponentElementParams<Struct, UECA.BusMessages>) => UECA.ReactElement;
export { AppLocalStorageParams, AppLocalStorageModel, useAppLocalStorage, AppLocalStorage };
