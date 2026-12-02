import { AnchorRect, DialogChoice, RegisteredMessage, RegisteredRoute, Placement } from '../../index';
import * as UECA from "ueca-react";
type TooltipOptions = {
    placement?: Placement;
    delay?: number;
    trigger?: string;
};
type BasePartialStruct = UECA.ComponentStruct<{
    props: {
        __tooltipToken: string;
    };
    methods: {
        getRoute: () => Promise<RegisteredRoute>;
        goToRoute: (route: RegisteredRoute) => Promise<boolean>;
        setRoute: (route: RegisteredRoute) => Promise<boolean>;
        setRouteParams: (params: Record<string, unknown>, patch: boolean) => Promise<void>;
        setRouteSection: (section: string) => Promise<void>;
        openNewTab: (route: RegisteredRoute) => Promise<void>;
        resolveRoute: (route: RegisteredRoute) => Promise<string>;
        dialogInfo: (title: string, message: string) => Promise<void>;
        dialogWarning: (title: string, message: string, details?: string) => Promise<void>;
        dialogError: (title: string, message: string, details?: string) => Promise<void>;
        dialogException: (title: string, error: Error) => Promise<void>;
        dialogYesNo: (title: string, message: string) => Promise<boolean>;
        dialogConfirmAction: (title?: string, message?: string, action?: string) => Promise<boolean>;
        dialogCustom: (title: React.ReactNode, content: React.ReactNode, okText?: string) => Promise<boolean>;
        dialogChoose: <T extends string>(title: React.ReactNode, message: React.ReactNode, choices: DialogChoice<T>[], cancelText?: string) => Promise<T | undefined>;
        alertInformation: (text: string) => Promise<void>;
        alertWarning: (message: React.ReactNode) => Promise<void>;
        alertSuccess: (message: React.ReactNode) => Promise<void>;
        alertError: (message: React.ReactNode) => Promise<void>;
        setAppBusy: (value: boolean) => Promise<void>;
        clearAppBusy: () => Promise<void>;
        runWithErrorDisplay: <P, R>(action: (params?: P) => Promise<R>, params?: P) => Promise<R | undefined>;
        runWithBusyDisplay: <T>(action: () => Promise<T>) => Promise<T>;
        copyToClipboard: (content: string) => Promise<void>;
        selectFiles: (fileMask: string, multiselect?: boolean) => Promise<File[]>;
        tooltipProps: (contentView: React.ReactNode, options?: TooltipOptions) => {
            onMouseEnter: React.MouseEventHandler;
            onMouseLeave: React.MouseEventHandler;
            onFocus: React.FocusEventHandler;
            onBlur: React.FocusEventHandler;
        };
        showTooltip: (anchor: AnchorRect, contentView: React.ReactNode, options?: TooltipOptions) => Promise<void>;
        hideTooltip: (trigger?: string) => Promise<void>;
    };
}, RegisteredMessage>;
type BaseStruct<T extends UECA.GeneralComponentStruct> = BasePartialStruct & UECA.ComponentStruct<T, RegisteredMessage>;
type BaseParams<T extends BasePartialStruct> = UECA.ComponentParams<T>;
type BaseModel<T extends BasePartialStruct = BasePartialStruct> = UECA.ComponentModel<T, RegisteredMessage>;
declare function useBase<T extends BasePartialStruct>(extStruct: T, params?: BaseParams<T>): BaseModel<T>;
export { BaseStruct, BaseParams, BaseModel, useBase };
