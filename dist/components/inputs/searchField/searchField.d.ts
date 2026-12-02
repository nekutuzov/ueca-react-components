import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type SearchFieldStruct = UIBaseStruct<{
    props: {
        value: string;
        ariaLabel: string;
        placeholder: string;
        disabled: boolean;
        autoFocus: boolean;
        fullWidth: boolean;
        searchDelay: number;
        __debounceTimer: number;
    };
    events: {
        onSearch: (value: string, source: SearchFieldModel) => UECA.MaybePromise;
    };
    methods: {
        clear: () => void;
    };
}>;
type SearchFieldParams = UIBaseParams<SearchFieldStruct>;
type SearchFieldModel = UIBaseModel<SearchFieldStruct>;
declare function useSearchField(params?: SearchFieldParams): SearchFieldModel;
declare const SearchField: (params: UECA.ComponentElementParams<SearchFieldStruct, UECA.BusMessages>) => UECA.ReactElement;
export { SearchFieldModel, SearchFieldParams, useSearchField, SearchField };
