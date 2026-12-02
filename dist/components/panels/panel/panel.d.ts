import { BlockProps, IconButtonModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type PanelStruct = UIBaseStruct<{
    props: {
        open: boolean;
        titleView: React.ReactNode;
        contentView: React.ReactNode;
        closable: boolean;
        className: string;
        padding: BlockProps["padding"];
        sx: React.CSSProperties;
    };
    children: {
        closeButton: IconButtonModel;
    };
    events: {
        onClose: (source: PanelModel) => UECA.MaybePromise;
    };
}>;
type PanelParams = UIBaseParams<PanelStruct>;
type PanelModel = UIBaseModel<PanelStruct>;
declare function usePanel(params?: PanelParams): PanelModel;
declare const Panel: (params: UECA.ComponentElementParams<PanelStruct, UECA.BusMessages>) => UECA.ReactElement;
export { PanelModel, PanelParams, usePanel, Panel };
