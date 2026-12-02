import { UIBaseModel, UIBaseParams, UIBaseStruct, Palette } from '../../../index';
import * as UECA from "ueca-react";
type IconKind = "ok" | "cancel" | "delete" | "refresh" | "close";
type IconSize = "xsmall" | "small" | "medium" | "large";
type IconButtonStruct = UIBaseStruct<{
    props: {
        kind: IconKind;
        color: Palette | "inherit";
        disabled: boolean;
        iconView: React.ReactNode;
        size: IconSize;
        title: string;
        tooltipView: React.ReactNode;
        tooltipEnabled: boolean;
        __clicking: boolean;
    };
    events: {
        onClick: (source: IconButtonModel) => UECA.MaybePromise;
    };
    methods: {
        click: () => void;
        _getIconForKind: () => React.ReactNode;
    };
}>;
type IconButtonParams = UIBaseParams<IconButtonStruct>;
type IconButtonModel = UIBaseModel<IconButtonStruct>;
declare function useIconButton(params?: IconButtonParams): IconButtonModel;
declare const IconButton: (params: UECA.ComponentElementParams<IconButtonStruct, UECA.BusMessages>) => UECA.ReactElement;
type CloseIconButtonParams = Omit<IconButtonParams, "iconView" | "kind">;
declare function useCloseIconButton(params?: CloseIconButtonParams): IconButtonModel;
declare const CloseIconButton: (params: UECA.ComponentElementParams<IconButtonStruct, UECA.BusMessages>) => UECA.ReactElement;
export { IconKind, IconSize, IconButtonModel, IconButtonParams, useIconButton, IconButton, useCloseIconButton, CloseIconButton };
