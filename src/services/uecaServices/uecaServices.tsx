import * as UECA from "ueca-react";
import {
    AbortExecutionException, AlertLabels, AppAlertManagerModel, AppBusyDisplayModel, AppDialogManagerModel,
    AppTooltipManagerModel, FileSelectorModel, UIBaseModel, UIBaseParams, UIBaseStruct, useAppAlertManager,
    useAppBusyDisplay, useAppDialogManager, useAppTooltipManager, useFileSelector, useUIBase
} from "ueca-react-components";

type AnchorOrigin = { vertical: "top" | "bottom"; horizontal: "left" | "center" | "right" };

// Every overlay service a UECA app needs, as one child: dialogs, toasts, the busy display, the single
// tooltip and the file picker - plus the two app-wide answers that belong with them:
//   - App.SelectFiles, through the hidden file picker;
//   - App.UnhandledException, shown in the exception dialog. An AbortExecutionException is a normal
//     business-logic bail-out and shows nothing.
//
// Own it in the app shell and render its View once, beside the app view:
//
//     children: { services: useUecaServices() },
//     View: () => <Col fill spacing="none"><model.appView /><model.services.View /></Col>
//
// Its hosts are flex children of whatever holds this View (it adds no box of its own), which is why
// the shell above uses spacing "none": a gap would show as a strip under the app. An app that wants a
// service set up differently, or one left out, owns the services one by one instead - and must not
// answer App.SelectFiles or App.UnhandledException a second time, because unicast refuses two answers.
type UecaServicesStruct = UIBaseStruct<{
    props: {
        // Where toasts appear.
        alertAnchorOrigin: AnchorOrigin;
        // The severity words a toast speaks before its message, for an app in another language.
        alertLabels: Partial<AlertLabels>;
    };

    children: {
        dialogManager: AppDialogManagerModel;
        alertManager: AppAlertManagerModel;
        busyDisplay: AppBusyDisplayModel;
        tooltipManager: AppTooltipManagerModel;
        fileSelector: FileSelectorModel;
    };
}>;

type UecaServicesParams = UIBaseParams<UecaServicesStruct>;
type UecaServicesModel = UIBaseModel<UecaServicesStruct>;

function useUecaServices(params?: UecaServicesParams): UecaServicesModel {
    const struct: UecaServicesStruct = {
        props: {
            id: useUecaServices.name,
            alertAnchorOrigin: { vertical: "top", horizontal: "right" },
            alertLabels: undefined
        },

        children: {
            dialogManager: useAppDialogManager(),
            alertManager: useAppAlertManager({
                anchorOrigin: () => model.alertAnchorOrigin,
                labels: () => model.alertLabels
            }),
            busyDisplay: useAppBusyDisplay(),
            tooltipManager: useAppTooltipManager(),
            fileSelector: useFileSelector()
        },

        messages: {
            "App.SelectFiles": async (p) => await model.fileSelector.select(p.fileMask, p.multiselect),

            // Not awaited: the dialog answers only once the reader closes it, and the code that
            // reported the error must not wait for that. Its own failure is logged rather than left
            // as a rejection nobody holds: this is the end of the line for an error, and an
            // unhandled rejection would come back here through the app's error handler.
            "App.UnhandledException": async (error) => {
                if (error instanceof AbortExecutionException) {
                    return;
                }
                model.bus.unicast("Dialog.Exception", { error }).catch((failure) => {
                    console.error("The exception dialog failed:", failure, "while reporting:", error);
                });
            }
        },

        View: () =>
            <div id={model.htmlId()} style={{ display: "contents" }}>
                <model.busyDisplay.View />
                <model.dialogManager.View />
                <model.alertManager.View />
                <model.tooltipManager.View />
                <model.fileSelector.View />
            </div>
    };

    const model = useUIBase(struct, params);
    return model;
}

const UecaServices = UECA.getFC(useUecaServices);

export { UecaServicesParams, UecaServicesModel, useUecaServices, UecaServices };
