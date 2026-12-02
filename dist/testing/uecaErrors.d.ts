declare function installUecaErrorCollector(): void;
declare function takeUecaErrors(): Error[];
declare function assertNoUecaErrors(): void;
export { installUecaErrorCollector, takeUecaErrors, assertNoUecaErrors };
