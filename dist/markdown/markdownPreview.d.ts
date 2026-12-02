import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../index';
import * as UECA from "ueca-react";
type MarkdownPreviewStruct = UIBaseStruct<{
    props: {
        source: string;
        skipHtml: boolean;
    };
}>;
type MarkdownPreviewParams = UIBaseParams<MarkdownPreviewStruct>;
type MarkdownPreviewModel = UIBaseModel<MarkdownPreviewStruct>;
declare function useMarkdownPreview(params?: MarkdownPreviewParams): MarkdownPreviewModel;
declare const MarkdownPreviewComponent: (params: UECA.ComponentElementParams<MarkdownPreviewStruct, UECA.BusMessages>) => UECA.ReactElement;
export { MarkdownPreviewModel, MarkdownPreviewParams, useMarkdownPreview, MarkdownPreviewComponent as MarkdownPreview };
