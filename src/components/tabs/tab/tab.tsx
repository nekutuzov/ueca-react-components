import * as UECA from "ueca-react";
import { EditBaseModel, EditBaseParams, EditBaseStruct, TabsContainerModel, useEditBase, asyncSafe } from "ueca-react-components";
import "./tab.css";

type TabIconPosition = "top" | "bottom" | "start" | "end";

// Tab component
type TabStruct = EditBaseStruct<{
    props: {
        container: TabsContainerModel;
        tabId: string;
        selected: boolean;
        contentView: React.ReactNode;  // Rendered outside when this tab is selected
        visible: boolean;
        labelView: React.ReactNode;
        disabled: boolean;
        iconView: React.ReactNode;
        iconPosition: TabIconPosition;
        wrapped: boolean;
    };

    methods: {
        getTabId: () => string;
    };

    events: {
        onClick: (source: TabModel) => UECA.MaybePromise;
    };
}>;

type TabParams = EditBaseParams<TabStruct>;
type TabModel = EditBaseModel<TabStruct>;

function useTab(params?: TabParams): TabModel {
    const struct: TabStruct = {
        props: {
            id: useTab.name,
            container: undefined,
            tabId: undefined,
            selected: false,
            contentView: undefined,
            visible: true,
            labelView: undefined,
            disabled: false,
            iconView: undefined,
            iconPosition: "top",
            wrapped: false,
        },

        methods: {
            getTabId: () => model.tabId ? model.tabId : model.id,
        },

        View: () => {
            if (!model.visible) {
                return null;
            }

            const invalid = !model.isValid();
            const classNames = [
                "ueca-tab",
                model.selected ? "ueca-selected" : "",
                invalid ? "ueca-invalid" : "",
                model.iconView ? `ueca-icon-${model.iconPosition}` : "",
                model.wrapped ? "ueca-wrapped" : ""
            ].filter(Boolean).join(" ");

            // A tab of the WAI-ARIA tabs pattern. The strip is one Tab stop, and TabsContainer's tablist
            // moves along it with the arrow keys; the selected tab names the panel its content shows in.
            // Of type "button", so a strip inside a form no longer submits it.
            return (
                <button
                    id={model.htmlId()}
                    type="button"
                    role="tab"
                    aria-selected={model.selected}
                    aria-controls={model.selected ? model.container?.panelHtmlId() : undefined}
                    tabIndex={_isTabStop() ? 0 : -1}
                    className={classNames}
                    disabled={model.disabled}
                    onClick={() => {
                        if (model.disabled) {
                            return;
                        }
                        model.container.selectedTab = model;
                        asyncSafe(() => model.onClick?.(model));
                    }}
                >
                    {model.iconView && (
                        <span className="ueca-tab-icon">{model.iconView}</span>
                    )}
                    {model.labelView && (
                        <span className="ueca-tab-label">{model.labelView}</span>
                    )}
                </button>
            );
        }
    };

    const model = useEditBase(struct, params);
    return model;

    // Private methods
    // A tab outside a container has no strip to rove along, and stays reachable as a plain button.
    function _isTabStop(): boolean {
        return !model.container || model.container.getTabStop() === model;
    }
}

const Tab = UECA.getFC(useTab);

export { TabModel, TabParams, TabIconPosition, useTab, Tab };
