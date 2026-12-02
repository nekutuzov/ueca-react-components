import { default as React } from 'react';
import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type VirtualListStruct = UIBaseStruct<{
    props: {
        itemCount: number;
        itemSize: number;
        overscan: number;
        emptyView: React.ReactNode;
        className: string;
        _scrollTop: number;
        _viewportHeight: number;
        __viewportRef: React.RefObject<HTMLDivElement>;
        __resizeObserver: ResizeObserver;
    };
    events: {
        onRenderItem: (index: number, source: VirtualListModel) => React.ReactNode;
    };
    methods: {
        range: () => {
            start: number;
            end: number;
        };
        scrollToIndex: (index: number, align?: "start" | "center" | "nearest") => void;
        _ItemsView: () => React.JSX.Element;
    };
}>;
type VirtualListParams = UIBaseParams<VirtualListStruct>;
type VirtualListModel = UIBaseModel<VirtualListStruct>;
declare function useVirtualList(params?: VirtualListParams): VirtualListModel;
declare const VirtualList: (params: UECA.ComponentElementParams<VirtualListStruct, UECA.BusMessages>) => UECA.ReactElement;
export { VirtualListModel, VirtualListParams, useVirtualList, VirtualList };
