import * as UECA from "ueca-react";
import {
    Icon, IconButtonModel, UIBaseModel, UIBaseParams, UIBaseStruct, useIconButton, useUIBase
} from "ueca-react-components";
import { CodeLanguage, codeLanguageLabel, highlightCode } from "./highlight";
import "./codeBlock.css";

// The block's own words, for an app in another language.
type CodeBlockLabels = {
    // The copy button's name and tooltip.
    copy: string;
    // What it says for a moment after copying.
    copied: string;
};

const DEFAULT_LABELS: CodeBlockLabels = {
    copy: "Copy code",
    copied: "Copied"
};

// How long the copy button says "Copied".
const COPIED_MS = 2000;

// A read-only code listing, highlighted in the theme's code colours, under a header with the
// language and a copy button. The code is shown exactly as given; a language the block does not
// know (see registerCodeLanguage) is shown as plain text.
type CodeBlockStruct = UIBaseStruct<{
    props: {
        code: string;
        language: CodeLanguage;
        // The header's text: the language's name when not given.
        title: React.ReactNode;
        // False shows the listing alone, with no header and so no copy button.
        header: boolean;
        // The copy button in the header.
        copyable: boolean;
        labels: Partial<CodeBlockLabels>;
        // The button says "Copied" for a moment after a copy.
        _copied: boolean;
        __copiedTimer: ReturnType<typeof setTimeout>;
        // The last highlighting, kept while the code and the language stay the same.
        __highlighted: { code: string; language: CodeLanguage; view: React.ReactNode };
    };

    children: {
        copyButton: IconButtonModel;
    };

    methods: {
        // Puts the code on the clipboard, as given.
        copy: () => Promise<void>;
    };
}>;

type CodeBlockParams = UIBaseParams<CodeBlockStruct>;
type CodeBlockModel = UIBaseModel<CodeBlockStruct>;

function useCodeBlock(params?: CodeBlockParams): CodeBlockModel {
    const struct: CodeBlockStruct = {
        props: {
            id: useCodeBlock.name,
            code: "",
            language: "tsx",
            title: undefined,
            header: true,
            copyable: true,
            labels: undefined,
            _copied: false,
            __copiedTimer: undefined,
            __highlighted: undefined
        },

        children: {
            // Icon-only, so `title` is both its accessible name and its tooltip.
            copyButton: useIconButton({
                iconView: () => <Icon name={model._copied ? "check" : "copy"} size="md" />,
                title: () => model._copied ? _label("copied") : _label("copy"),
                color: "inherit",
                size: "small",
                onClick: async () => await model.copy()
            })
        },

        methods: {
            copy: async () => {
                await model.copyToClipboard(model.code);
                model._copied = true;
                clearTimeout(model.__copiedTimer);
                model.__copiedTimer = setTimeout(() => {
                    model._copied = false;
                }, COPIED_MS);
            }
        },

        unmount: () => {
            clearTimeout(model.__copiedTimer);
            model._copied = false;
        },

        View: () => (
            <div id={model.htmlId()} className="ueca-code-block">
                {model.header
                    ? (
                        <div className="ueca-code-block-header">
                            <span className="ueca-code-block-title">{model.title ?? codeLanguageLabel(model.language)}</span>
                            <model.copyButton.View render={model.copyable} />
                        </div>
                    )
                    : null}
                {/* Focusable, so a listing wider than the block can be scrolled from the keyboard. */}
                <pre className="ueca-code-block-body" tabIndex={0}><code>{_highlighted()}</code></pre>
            </div>
        )
    };

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    function _label(key: keyof CodeBlockLabels): string {
        return model.labels?.[key] ?? DEFAULT_LABELS[key];
    }

    // Highlighted once per code and language, not on every render (a copy re-renders the header).
    function _highlighted(): React.ReactNode {
        const last = model.__highlighted;
        if (last?.code === model.code && last.language === model.language) {
            return last.view;
        }
        const view = highlightCode(model.code ?? "", model.language);
        model.__highlighted = { code: model.code, language: model.language, view };
        return view;
    }
}

const CodeBlock = UECA.getFC(useCodeBlock);

export { CodeBlockLabels, CodeBlockParams, CodeBlockModel, useCodeBlock, CodeBlock };
