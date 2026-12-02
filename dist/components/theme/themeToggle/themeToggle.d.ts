import { IconButtonModel, UIBaseModel, UIBaseParams, UIBaseStruct, ThemeMode } from '../../../index';
import * as UECA from "ueca-react";
type ThemeToggleStruct = UIBaseStruct<{
    props: {
        mode: ThemeMode;
    };
    children: {
        button: IconButtonModel;
    };
    methods: {
        toggle: () => Promise<void>;
    };
}>;
type ThemeToggleParams = UIBaseParams<ThemeToggleStruct>;
type ThemeToggleModel = UIBaseModel<ThemeToggleStruct>;
declare function useThemeToggle(params?: ThemeToggleParams): ThemeToggleModel;
declare const ThemeToggle: (params: UECA.ComponentElementParams<ThemeToggleStruct, UECA.BusMessages>) => UECA.ReactElement;
export { ThemeToggleParams, ThemeToggleModel, useThemeToggle, ThemeToggle };
