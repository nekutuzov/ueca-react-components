import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pagination, paginationItems } from "ueca-react-components";
import { mount, settle, stubMessages } from "ueca-react-components/testing";

// Any page a click or two away: the first and the last always shown, a window either side of the
// current page, gaps between, and a row that keeps its length, so the buttons do not jump about.

describe("paginationItems", () => {
    it("shows every page while they fit in the row", () => {
        expect(paginationItems(1, 1)).toEqual([1]);
        expect(paginationItems(4, 9)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });

    it("shows nothing for no pages", () => {
        expect(paginationItems(1, 0)).toEqual([]);
    });

    it("shows the first, the last, and two either side of the current page", () => {
        expect(paginationItems(25, 400)).toEqual([1, "gap", 23, 24, 25, 26, 27, "gap", 400]);
    });

    // A gap standing for a single page would hide a page behind a symbol as wide as its number.
    it("widens the window near an end rather than gapping a single page", () => {
        expect(paginationItems(1, 400)).toEqual([1, 2, 3, 4, 5, 6, 7, "gap", 400]);
        expect(paginationItems(5, 400)).toEqual([1, 2, 3, 4, 5, 6, 7, "gap", 400]);
        expect(paginationItems(396, 400)).toEqual([1, "gap", 394, 395, 396, 397, 398, 399, 400]);
        expect(paginationItems(400, 400)).toEqual([1, "gap", 394, 395, 396, 397, 398, 399, 400]);
    });

    it("keeps the row one length wherever the current page is", () => {
        for (let page = 1; page <= 40; page++) {
            expect(paginationItems(page, 40)).toHaveLength(9);
        }
    });

    it("takes a narrower window", () => {
        expect(paginationItems(25, 400, 1)).toEqual([1, "gap", 24, 25, 26, "gap", 400]);
    });
});

describe("Pagination", () => {
    async function mountPager(params: Parameters<typeof Pagination>[0]) {
        const bus = await stubMessages({
            "App.Tooltip.Show": vi.fn(async (_p: { contentView: unknown }) => { }),
            "App.Tooltip.Hide": vi.fn(async () => { })
        });
        return { ...await mount(Pagination, { id: "pager", ...params }), bus };
    }

    // What the tooltip of the page button showing `text` says.
    async function tooltipOf(bus: Awaited<ReturnType<typeof mountPager>>["bus"], text: string) {
        bus["App.Tooltip.Show"].mockClear();
        await userEvent.hover(screen.getByRole("button", { name: text }));
        return bus["App.Tooltip.Show"].mock.calls[0][0].contentView;
    }

    function labels(): string[] {
        return screen.queryAllByRole("button").map((button) => button.textContent);
    }

    function current(): string {
        return document.querySelector(".ueca-button-contained")?.textContent;
    }

    it("marks the current page and goes to the one clicked", async () => {
        const onChangePage = vi.fn();
        const { model } = await mountPager({ page: 25, pageCount: 400, onChangePage });
        expect(current()).toBe("25");

        await userEvent.click(screen.getByRole("button", { name: "400" }));
        await settle();

        expect(model.page).toBe(400);
        expect(onChangePage).toHaveBeenCalledOnce();
        expect(onChangePage.mock.lastCall[0]).toBe(400);
        expect(current()).toBe("400");
        expect(labels()).toEqual(["Previous", "1", "394", "395", "396", "397", "398", "399", "400", "Next"]);
    });

    it("steps with Previous and Next, and stops at the ends", async () => {
        const { model } = await mountPager({ page: 1, pageCount: 3 });
        const previous = () => screen.getByRole("button", { name: "Previous" });
        const next = () => screen.getByRole("button", { name: "Next" });
        expect(previous()).toBeDisabled();

        await userEvent.click(next());
        await userEvent.click(next());
        await settle();

        expect(model.page).toBe(3);
        expect(next()).toBeDisabled();
        expect(previous()).toBeEnabled();
    });

    it("draws nothing for a single page", async () => {
        await mountPager({ page: 1, pageCount: 1 });

        expect(screen.queryByRole("navigation")).toBeNull();
    });

    it("keeps a page it is told about within the pages there are", async () => {
        const { model } = await mountPager({ page: 3, pageCount: 5 });

        model.goTo(9);
        expect(model.page).toBe(5);

        model.goTo(0);
        expect(model.page).toBe(1);
    });

    it("disables every button while disabled", async () => {
        await mountPager({ page: 2, pageCount: 3, disabled: true });

        expect(screen.getAllByRole("button").every((button) => (button as HTMLButtonElement).disabled)).toBe(true);
    });

    it("is a named landmark whose page buttons say which page, and which is shown", async () => {
        const { bus } = await mountPager({ page: 2, pageCount: 3 });

        expect(screen.getByRole("navigation", { name: "Pages" })).toBeInTheDocument();
        expect(await tooltipOf(bus, "3")).toBe("Page 3");
        expect(await tooltipOf(bus, "2")).toBe("Page 2, shown");
    });

    it("speaks the app's own words", async () => {
        const { bus } = await mountPager({
            page: 2, pageCount: 3,
            labels: { previous: "Zurück", next: "Weiter", pages: "Seiten", page: "Seite {page}", currentPage: "Seite {page}, angezeigt" }
        });

        expect(screen.getByRole("navigation", { name: "Seiten" })).toBeInTheDocument();
        expect(labels()).toEqual(["Zurück", "1", "2", "3", "Weiter"]);
        expect(await tooltipOf(bus, "3")).toBe("Seite 3");
        expect(await tooltipOf(bus, "2")).toBe("Seite 2, angezeigt");
    });
});
