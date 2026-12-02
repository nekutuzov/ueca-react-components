import { UIBaseModel, UIBaseParams, UIBaseStruct, Palette } from '../../../index';
import * as UECA from "ueca-react";
type ButtonVariant = "text" | "outlined" | "contained";
type ButtonSize = "xsmall" | "small" | "medium" | "large";
type ButtonAlign = "left" | "center" | "right";
type ButtonStruct = UIBaseStruct<{
    props: {
        color: Palette | "inherit";
        disabled: boolean;
        contentView: React.ReactNode;
        endIconView: React.ReactNode;
        size: ButtonSize;
        startIconView: React.ReactNode;
        variant: ButtonVariant;
        fullWidth: boolean;
        align: ButtonAlign;
        selected: boolean;
        title: string;
        tooltipView: React.ReactNode;
        __clicking: boolean;
    };
    events: {
        onClick: (source: ButtonModel) => UECA.MaybePromise;
    };
    methods: {
        click: () => void;
    };
}>;
type ButtonParams = UIBaseParams<ButtonStruct>;
type ButtonModel = UIBaseModel<ButtonStruct>;
declare function useButton(params?: ButtonParams): ButtonModel;
declare const Button: (params: UECA.ComponentElementParams<ButtonStruct, UECA.BusMessages>) => UECA.ReactElement;
export { ButtonModel, ButtonParams, ButtonSize, ButtonVariant, ButtonAlign, useButton, Button };
