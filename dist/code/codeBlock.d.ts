import { IconButtonModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../index';
import { CodeLanguage } from './highlight';
import * as UECA from "ueca-react";
type CodeBlockLabels = {
    copy: string;
    copied: string;
};
type CodeBlockStruct = UIBaseStruct<{
    props: {
        code: string;
        language: CodeLanguage;
        title: React.ReactNode;
        header: boolean;
        copyable: boolean;
        labels: Partial<CodeBlockLabels>;
        _copied: boolean;
        __copiedTimer: ReturnType<typeof setTimeout>;
        __highlighted: {
            code: string;
            language: CodeLanguage;
            view: React.ReactNode;
        };
    };
    children: {
        copyButton: IconButtonModel;
    };
    methods: {
        copy: () => Promise<void>;
    };
}>;
type CodeBlockParams = UIBaseParams<CodeBlockStruct>;
type CodeBlockModel = UIBaseModel<CodeBlockStruct>;
declare function useCodeBlock(params?: CodeBlockParams): CodeBlockModel;
declare const CodeBlock: (params: UECA.ComponentElementParams<CodeBlockStruct, UECA.BusMessages>) => UECA.ReactElement;
export { CodeBlockLabels, CodeBlockParams, CodeBlockModel, useCodeBlock, CodeBlock };
