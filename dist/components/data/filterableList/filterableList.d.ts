import { SearchFieldModel, UIBaseModel, UIBaseParams, UIBaseStruct, VirtualListModel } from '../../../index';
import * as UECA from "ueca-react";
type FilterableListStruct<T> = UIBaseStruct<{
    props: {
        items: T[];
        itemKeyField: keyof T;
        activeKey: string;
        itemSize: number;
        filterable: boolean;
        searchPlaceholder: string;
        emptyView: React.ReactNode;
        search: string;
    };
    children: {
        searchField: SearchFieldModel;
        virtualList: VirtualListModel;
    };
    events: {
        onItemSelect: (item: T, key: string, source: FilterableListModel<T>) => UECA.MaybePromise;
        onMatchItem: (item: T, search: string, source: FilterableListModel<T>) => boolean;
        onRenderItem: (item: T, row: {
            index: number;
            active: boolean;
        }, source: FilterableListModel<T>) => React.ReactNode;
    };
    methods: {
        filteredItems: () => T[];
        selectItem: (item: T) => void;
        scrollToActive: (align?: "start" | "center" | "nearest") => void;
    };
}>;
type FilterableListParams<T> = UIBaseParams<FilterableListStruct<T>>;
type FilterableListModel<T> = UIBaseModel<FilterableListStruct<T>>;
declare function useFilterableList<T>(params?: FilterableListParams<T>): FilterableListModel<T>;
declare const FilterableList: <T>(params: UECA.ComponentElementParams<FilterableListStruct<T>, UECA.BusMessages>) => UECA.ReactElement;
export { FilterableListModel, FilterableListParams, useFilterableList, FilterableList };
