import * as UECA from "ueca-react";
import { BaseModel, BaseParams, BaseStruct, RegisteredStorageKey, useBase } from "ueca-react-components";

// The app's localStorage behind the bus: App.LocalStorage.Read / Write / Clear. Keys are the app's
// registered storage keys (Register["storageKey"]), so a typo is a compile error rather than a
// silently separate record.
type Struct = BaseStruct<{
    props: {
        // Keys the app used to write and no longer understands, removed once at startup so a stale
        // record cannot outlive the code that read it.
        retiredKeys: readonly string[];
    };

    methods: {
        read: (key: RegisteredStorageKey) => string;
        write: (key: RegisteredStorageKey, value: string) => void;
        clear: (key: RegisteredStorageKey) => void;
    }
}>;

type AppLocalStorageParams = BaseParams<Struct>;
type AppLocalStorageModel = BaseModel<Struct>;

function useAppLocalStorage(params?: AppLocalStorageParams): AppLocalStorageModel {
    const struct: Struct = {
        props: {
            id: useAppLocalStorage.name,
            retiredKeys: []
        },

        methods: {
            read: (key) => {
                const value = window.localStorage.getItem(key);
                return value ?? "";
            },

            write: (key, value) => {
                window.localStorage.setItem(key, value);
            },

            clear: (key) => {
                window.localStorage.removeItem(key);
            },
        },

        messages: {
            "App.LocalStorage.Read": async (key: RegisteredStorageKey) => model.read(key),
            "App.LocalStorage.Write": async (p: { key: RegisteredStorageKey; value: string }) => model.write(p.key, p.value),
            "App.LocalStorage.Clear": async (key: RegisteredStorageKey) => model.clear(key),
        },

        init: () => {
            // Sweep records this app no longer understands, so a key it stopped honouring cannot
            // sit in a browser indefinitely.
            for (const key of model.retiredKeys ?? []) {
                window.localStorage.removeItem(key);
            }
        }
    };

    const model = useBase(struct, params);
    return model;
}

const AppLocalStorage = UECA.getFC(useAppLocalStorage);

export { AppLocalStorageParams, AppLocalStorageModel, useAppLocalStorage, AppLocalStorage }
