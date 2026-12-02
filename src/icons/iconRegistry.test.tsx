import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { getIconSource, IconName, iconNames, ICONS, IconSource, MicrophoneIcon, registerIcons } from "ueca-react-components";

describe("icon registry", () => {
    it("names every registered role and hands out its source", () => {
        expect(iconNames()).toEqual(Object.keys(ICONS));

        for (const name of iconNames()) {
            expect(getIconSource(name), name).toBe(ICONS[name]);
        }
    });

    // Call sites name a role; whatever the registry maps it to has to draw.
    it("draws every role as a decorative svg glyph", () => {
        for (const name of iconNames()) {
            const source = getIconSource(name);
            expect(source.kind, name).toBe("svg");

            const { container, unmount } = render(<>{source.kind === "svg" ? source.component() : null}</>);
            expect(container.querySelector("svg[aria-hidden='true']"), name).not.toBeNull();
            unmount();
        }
    });

    // A Dictate button names the role; the microphone is only today's drawing of it.
    it("draws the dictate role as a microphone from the outline family", () => {
        expect(getIconSource("dictate")).toEqual({ kind: "svg", component: MicrophoneIcon });

        const svg = render(<>{MicrophoneIcon()}</>).container.querySelector("svg");
        expect(svg.getAttribute("stroke")).toBe("currentColor");
        expect(svg.getAttribute("stroke-width")).toBe("1.75");
    });
});

describe("registering icons", () => {
    // An app's own role. Typed through Register in an app; cast here, where nothing is registered.
    const ROCKET = "rocket" as IconName;
    const rocket: IconSource = { kind: "url", src: "/icons/rocket.svg", alt: "Rocket" };
    const bin: IconSource = { kind: "url", src: "/icons/bin.svg" };
    const trash: IconSource = { kind: "url", src: "/icons/trash.svg" };

    it("adds an app role beside the package's, and takes it away again", () => {
        const restore = registerIcons({ [ROCKET]: rocket });

        expect(getIconSource(ROCKET)).toBe(rocket);
        expect(iconNames()).toEqual([...Object.keys(ICONS), "rocket"]);

        restore();

        expect(getIconSource(ROCKET)).toBeUndefined();
        expect(iconNames()).toEqual(Object.keys(ICONS));
    });

    it("redraws one of the package's roles for the whole app", () => {
        const restore = registerIcons({ delete: bin });

        expect(getIconSource("delete")).toBe(bin);
        expect(iconNames().filter((name) => name === "delete")).toHaveLength(1);

        restore();

        expect(getIconSource("delete")).toBe(ICONS.delete);
    });

    it("undoes nested registrations in reverse, each back to what it replaced", () => {
        const restoreBin = registerIcons({ delete: bin });
        const restoreTrash = registerIcons({ delete: trash });
        expect(getIconSource("delete")).toBe(trash);

        restoreTrash();
        expect(getIconSource("delete")).toBe(bin);

        restoreBin();
        expect(getIconSource("delete")).toBe(ICONS.delete);
    });
});
