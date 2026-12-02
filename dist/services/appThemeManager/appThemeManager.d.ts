import { BaseModel, BaseParams, BaseStruct, ThemeDescriptor, ThemeId } from '../../index';
import * as UECA from "ueca-react";
type AppThemeManagerStruct = BaseStruct<{
    props: {
        themes: ThemeDescriptor[];
        storageKey: string;
        defaultTheme: ThemeId;
        retiredThemes: Record<string, ThemeId>;
        theme: ThemeId;
    };
    methods: {
        apply: (id: ThemeId) => Promise<void>;
        toggle: () => Promise<ThemeId>;
    };
}>;
type AppThemeManagerParams = BaseParams<AppThemeManagerStruct>;
type AppThemeManagerModel = BaseModel<AppThemeManagerStruct>;
declare function useAppThemeManager(params?: AppThemeManagerParams): AppThemeManagerModel;
declare const AppThemeManager: (params: UECA.ComponentElementParams<AppThemeManagerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AppThemeManagerParams, AppThemeManagerModel, useAppThemeManager, AppThemeManager };
