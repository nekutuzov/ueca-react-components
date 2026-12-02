import { default as React } from 'react';
import { UIBaseModel, UIBaseParams, UIBaseStruct, AnchorRect, OverlayAlign, Placement } from '../../../index';
import * as UECA from "ueca-react";
type PopoverStruct = UIBaseStruct<{
    props: {
        open: boolean;
        anchor: AnchorRect;
        contentView: React.ReactNode;
        placement: Placement;
        align: OverlayAlign;
        closeOnOutsideClick: boolean;
        closeOnEscape: boolean;
        closeOnScroll: boolean;
        className: string;
        _pos: {
            top: number;
            left: number;
            placement: Placement;
        };
        _measured: boolean;
        __ref: React.RefObject<HTMLDivElement>;
    };
    events: {
        onClose: (source: PopoverModel) => UECA.MaybePromise;
        onGetTrigger: () => HTMLElement;
    };
    methods: {
        close: () => void;
        _measureAndPlace: () => void;
    };
}>;
type PopoverParams = UIBaseParams<PopoverStruct>;
type PopoverModel = UIBaseModel<PopoverStruct>;
declare function usePopover(params?: PopoverParams): PopoverModel;
declare const Popover: (params: UECA.ComponentElementParams<PopoverStruct, UECA.BusMessages>) => UECA.ReactElement;
export { PopoverParams, PopoverModel, usePopover, Popover };
