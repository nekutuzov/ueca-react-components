import { RegisteredThemeId } from './register';
type ThemeId = RegisteredThemeId;
type ThemeMode = "light" | "dark";
type ThemeDescriptor = {
    id: ThemeId;
    label: string;
    mode: ThemeMode;
    pair?: ThemeId;
};
declare const THEMES: ThemeDescriptor[];
declare const THEME_STORAGE_KEY = "ueca-theme";
declare function isThemeId(value: string, themes?: ThemeDescriptor[]): value is ThemeId;
declare function themeIdForMode(mode: ThemeMode, themes?: ThemeDescriptor[], from?: ThemeId): ThemeId;
declare function themeMode(id: ThemeId, themes?: ThemeDescriptor[]): ThemeMode;
declare function preferredThemeId(themes?: ThemeDescriptor[]): ThemeId;
export { ThemeId, ThemeMode, ThemeDescriptor, THEMES, THEME_STORAGE_KEY, isThemeId, themeIdForMode, themeMode, preferredThemeId };
