import { ThemeDescriptor, ThemeId } from '../../index';
type ThemeRestoreOptions = {
    themes?: ThemeDescriptor[];
    storageKey?: string;
    defaultTheme?: ThemeId;
    retiredThemes?: Record<string, ThemeId>;
};
declare function themeRestoreScript(options?: ThemeRestoreOptions): string;
export { ThemeRestoreOptions, themeRestoreScript };
