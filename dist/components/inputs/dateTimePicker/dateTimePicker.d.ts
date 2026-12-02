import { default as React } from 'react';
import { EditBaseModel, EditBaseParams, EditBaseStruct, PopoverModel, TextFieldModel } from '../../../index';
import { DateTimeMode } from './dateTimeFormat';
import * as UECA from "ueca-react";
type CalendarLevel = "days" | "months" | "years";
type DateTimePickerStruct = EditBaseStruct<{
    props: {
        value: string;
        mode: DateTimeMode;
        format: string;
        labelView: React.ReactNode;
        ariaLabel: string;
        placeholder: string;
        disabled: boolean;
        readOnly: boolean;
        required: boolean;
        error: boolean;
        helperTextView: React.ReactNode;
        fullWidth: boolean;
        min: string;
        max: string;
        secondsShown: boolean;
        firstDayOfWeek: number;
        clearable: boolean;
        _text: string;
        _viewMonthAt: number;
        _focusedDayAt: number;
        _level: CalendarLevel;
        __rootRef: React.RefObject<HTMLDivElement>;
        __toggleRef: React.RefObject<HTMLButtonElement>;
        __repeat: {
            delay?: ReturnType<typeof setTimeout>;
            tick?: ReturnType<typeof setInterval>;
        };
    };
    children: {
        input: TextFieldModel;
        popover: PopoverModel;
    };
    events: {
        onChange: (value: string, source: DateTimePickerModel) => UECA.MaybePromise;
    };
    methods: {
        open: () => void;
        close: () => void;
        valueAsDate: () => Date;
        setValueAsDate: (value: Date) => void;
        _PanelView: () => React.ReactElement;
        _CalendarView: () => React.ReactElement;
        _TimeView: () => React.ReactElement;
    };
}>;
type DateTimePickerParams = EditBaseParams<DateTimePickerStruct>;
type DateTimePickerModel = EditBaseModel<DateTimePickerStruct>;
declare function useDateTimePicker(params?: DateTimePickerParams): DateTimePickerModel;
declare const DateTimePicker: (params: UECA.ComponentElementParams<DateTimePickerStruct, UECA.BusMessages>) => UECA.ReactElement;
declare function useTimePicker(params?: DateTimePickerParams): DateTimePickerModel;
declare const TimePicker: (params: UECA.ComponentElementParams<DateTimePickerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { DateTimePickerModel, DateTimePickerParams, useDateTimePicker, DateTimePicker, useTimePicker, TimePicker };
