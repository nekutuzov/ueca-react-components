declare function tabbableIn(panel: HTMLElement): HTMLElement[];
declare function isModalEscape(e: KeyboardEvent): boolean;
declare function keepTabInside(e: KeyboardEvent, panel: HTMLElement): void;
export { isModalEscape, keepTabInside, tabbableIn };
