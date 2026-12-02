import { ChartLayout } from './chartTypes';
declare function chartThemeLayout(element: HTMLElement): ChartLayout;
declare function cssColor(probe: HTMLElement, value: string): string;
declare function srgbToRgba(color: string): string;
declare function mergeUnder<T>(base: T, over: unknown): T;
declare function plainCopy<T>(value: T): T;
export { chartThemeLayout, cssColor, srgbToRgba, mergeUnder, plainCopy };
