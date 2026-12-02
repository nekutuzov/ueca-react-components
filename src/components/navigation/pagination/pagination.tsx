import * as UECA from "ueca-react";
import {
    Block, Button, ButtonModel, Icon, Row, UIBaseModel, UIBaseParams, UIBaseStruct, useButton, useUIBase
} from "ueca-react-components";

// Page navigation for a long list: the first and the last page, a window of pages either side of the
// current one, gaps for what lies between, and Previous/Next. Any page is a click or two away, and the
// row keeps its length as the reader moves, so the buttons do not jump about.
//
// It only navigates: `page` is the current page (1-based), bound to the owner's, and the owner shows
// that page, fetched or sliced from what it holds. The automatic `onChangePage` tells an owner that
// has to load a page that it changed. Nothing is drawn for a single page.

// A page number, or a gap standing for the pages between two that are shown.
type PaginationItem = number | "gap";

// The control's words, for an app in another language. Any left out keep their English default;
// {page} is filled in.
type PaginationLabels = {
    previous: string;
    next: string;
    // The navigation landmark's name.
    pages: string;
    // A page button's tooltip and accessible name, and the current page's.
    page: string;
    currentPage: string;
};

const DEFAULT_LABELS: PaginationLabels = {
    previous: "Previous",
    next: "Next",
    pages: "Pages",
    page: "Page {page}",
    currentPage: "Page {page}, shown"
};

type PaginationStruct = UIBaseStruct<{
    props: {
        page: number;
        pageCount: number;
        // Pages shown either side of the current one.
        siblings: number;
        disabled: boolean;
        labels: Partial<PaginationLabels>;
    };

    children: {
        previousButton: ButtonModel;
        nextButton: ButtonModel;
    };

    methods: {
        items: () => PaginationItem[];
        goTo: (page: number) => void;
    };
}>;

type PaginationParams = UIBaseParams<PaginationStruct>;
type PaginationModel = UIBaseModel<PaginationStruct>;

function usePagination(params?: PaginationParams): PaginationModel {
    const struct: PaginationStruct = {
        props: {
            id: usePagination.name,
            page: 1,
            pageCount: 0,
            siblings: 2,
            disabled: false,
            labels: undefined
        },

        children: {
            // Text buttons like the pages between them, so the row reads as one control and a
            // disabled end is painted as one.
            previousButton: useButton({
                size: "small",
                variant: "text",
                contentView: () => _text().previous,
                startIconView: <Icon name="chevronLeft" size="sm" />,
                disabled: () => model.disabled || model.page <= 1,
                onClick: () => model.goTo(model.page - 1)
            }),

            nextButton: useButton({
                size: "small",
                variant: "text",
                contentView: () => _text().next,
                endIconView: <Icon name="chevronRight" size="sm" />,
                disabled: () => model.disabled || model.page >= model.pageCount,
                onClick: () => model.goTo(model.page + 1)
            })
        },

        methods: {
            items: () => paginationItems(model.page, model.pageCount, model.siblings),

            goTo: (page) => {
                model.page = Math.min(Math.max(1, page), Math.max(1, model.pageCount));
            }
        },

        View: () => {
            if (model.pageCount <= 1) {
                return null;
            }
            return (
                <Row id={model.htmlId()} role="navigation" aria-label={_text().pages} spacing="tiny" verticalAlign="center">
                    <model.previousButton.View />
                    {model.items().map((item, index) => item === "gap"
                        ? <Block key={`gap${index}`} aria-hidden={true}>…</Block>
                        // Keyed and named by POSITION: the row keeps its length, so each slot's model is
                        // reused as the window moves, and a JSX-instantiated child takes its props again
                        // on every render.
                        : <Button
                            key={`slot${index}`}
                            id={`slot${index}`}
                            size="small"
                            variant={item === model.page ? "contained" : "text"}
                            contentView={item.toLocaleString()}
                            title={(item === model.page ? _text().currentPage : _text().page).replace("{page}", item.toLocaleString())}
                            disabled={model.disabled}
                            onClick={() => model.goTo(item)}
                        />
                    )}
                    <model.nextButton.View />
                </Row>
            );
        }
    };

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    function _text(): PaginationLabels {
        return { ...DEFAULT_LABELS, ...model.labels };
    }
}

// The pages to show for `page` of `pageCount`: all of them when they fit in the row, otherwise the
// first, the last, `siblings` either side of the current page, and gaps between. The row is always
// 2 * siblings + 5 long once the pages outnumber it; near either end the window widens instead of a
// gap appearing for a single page, which would hide a page behind a symbol as wide as its number.
function paginationItems(page: number, pageCount: number, siblings = 2): PaginationItem[] {
    const length = 2 * siblings + 5;
    if (pageCount <= length) {
        return _range(1, pageCount);
    }
    const left = Math.max(page - siblings, 1);
    const right = Math.min(page + siblings, pageCount);
    const leftGap = left > 3;
    const rightGap = right < pageCount - 2;
    if (!leftGap) {
        return [..._range(1, length - 2), "gap", pageCount];
    }
    if (!rightGap) {
        return [1, "gap", ..._range(pageCount - (length - 3), pageCount)];
    }
    return [1, "gap", ..._range(left, right), "gap", pageCount];
}

function _range(from: number, to: number): number[] {
    return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
}

const Pagination = UECA.getFC(usePagination);

export { PaginationItem, PaginationLabels, PaginationParams, PaginationModel, usePagination, Pagination, paginationItems };
