type NavigableOption = {
    label: string;
    disabled?: boolean;
};
declare const PAGE_STEP = 10;
declare const TYPE_AHEAD_RESET_MS = 700;
declare function firstEnabledIndex(options: NavigableOption[]): number;
declare function lastEnabledIndex(options: NavigableOption[]): number;
declare function stepIndex(options: NavigableOption[], from: number, delta: number): number;
declare function typeAheadIndex(options: NavigableOption[], buffer: string, from: number): number;
declare function nextTypeAheadBuffer(buffer: string, key: string, elapsedMs: number): string;
declare function isTypeAheadKey(key: string): boolean;
export { NavigableOption, PAGE_STEP, TYPE_AHEAD_RESET_MS, firstEnabledIndex, lastEnabledIndex, stepIndex, typeAheadIndex, nextTypeAheadBuffer, isTypeAheadKey };
