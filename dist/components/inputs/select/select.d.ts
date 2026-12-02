import { default as React } from 'react';
import { EditBaseModel, EditBaseParams, EditBaseStruct, PopoverModel, Palette } from '../../../index';
import * as UECA from "ueca-react";
type SelectOption<T = string> = {
    value: T;
    label: string;
    disabled?: boolean;
};
type SelectVariant = "filled" | "outlined" | "standard";
type SelectSize = "small" | "medium";
type SelectStruct<T = string> = EditBaseStruct<{
    props: {
        labelView: React.ReactNode;
        ariaLabel: string;
        value: T;
        options: SelectOption<T>[];
        placeholder: string;
        disabled: boolean;
        readOnly: boolean;
        helperTextView: string;
        variant: SelectVariant;
        size: SelectSize;
        required: boolean;
        fullWidth: boolean;
        color: Palette;
        _activeIndex: number;
        _menuMinWidth: number;
        _typeAhead: string;
        _typeAheadAt: number;
        _scrollActive: boolean;
        __triggerRef: React.RefObject<HTMLButtonElement>;
        __listRef: React.RefObject<HTMLDivElement>;
    };
    children: {
        popover: PopoverModel;
    };
    events: {
        onChange: (value: T, source: SelectModel<T>) => UECA.MaybePromise;
        onFocus: (source: SelectModel<T>) => UECA.MaybePromise;
        onBlur: (source: SelectModel<T>) => UECA.MaybePromise;
    };
    methods: {
        _TriggerView: () => React.ReactElement;
        _ListView: () => React.ReactElement;
    };
}>;
type SelectParams<T = string> = EditBaseParams<SelectStruct<T>>;
type SelectModel<T = string> = EditBaseModel<SelectStruct<T>>;
declare function useSelect<T = string>(params?: SelectParams<T>): SelectModel<T>;
declare const Select: <T = string>(params: UECA.ComponentElementParams<SelectStruct<T>, UECA.BusMessages>) => UECA.ReactElement;
export { SelectModel, SelectOption, SelectParams, SelectVariant, SelectSize, useSelect, Select };
