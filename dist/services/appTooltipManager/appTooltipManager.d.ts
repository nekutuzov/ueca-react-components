import { default as React } from 'react';
import { UIBaseModel, UIBaseParams, UIBaseStruct, AnchorRect, Placement } from '../../index';
import * as UECA from "ueca-react";
type AppTooltipManagerStruct = UIBaseStruct<{
    props: {
        _open: boolean;
        _contentView: React.ReactNode;
        _anchor: AnchorRect;
        _placement: Placement;
        _token: string;
        _pos: {
            top: number;
            left: number;
            placement: Placement;
        };
        _arrowOffset: number;
        _measured: boolean;
        __ref: React.RefObject<HTMLDivElement>;
        __timers: {
            open: ReturnType<typeof setTimeout>;
        };
    };
    methods: {
        show: (p: {
            token: string;
            anchor: AnchorRect;
            contentView: React.ReactNode;
            placement?: Placement;
            delay?: number;
        }) => void;
        hide: (token?: string) => void;
        _measureAndPlace: () => void;
    };
}>;
type AppTooltipManagerParams = UIBaseParams<AppTooltipManagerStruct>;
type AppTooltipManagerModel = UIBaseModel<AppTooltipManagerStruct>;
declare function useAppTooltipManager(params?: AppTooltipManagerParams): AppTooltipManagerModel;
declare const AppTooltipManager: (params: UECA.ComponentElementParams<AppTooltipManagerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AppTooltipManagerParams, AppTooltipManagerModel, useAppTooltipManager, AppTooltipManager };
