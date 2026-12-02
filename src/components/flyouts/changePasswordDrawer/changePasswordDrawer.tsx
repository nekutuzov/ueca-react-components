import * as UECA from "ueca-react";
import { Block, ButtonModel, Col, EditDrawerModel, Row, TextFieldModel, UIBaseModel, UIBaseParams, UIBaseStruct, useButton, useCancelButton, useEditDrawer, usePasswordField, useUIBase } from "ueca-react-components";

// The change-password drawer, over EditDrawer. Its footer is Cancel/Apply rather than the standard
// Cancel/Save, so it fills `footerView` instead of using mode="edit".
//
// Plain password fields, NOT secured-visibility ones: the user is choosing new secrets here, not
// editing stored ones, so there is no placeholder to clear and nothing to keep hidden until focus.
//
// `isOwnPassword` drives both the title and whether the current password is asked for: an
// administrator resetting someone else's password does not know it.

// The drawer's words, for an app in another language. Any left out keep their English default.
type ChangePasswordDrawerLabels = {
    ownTitle: string;
    userTitle: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
    // The confirmation's validation error when it differs from the new password.
    mismatch: string;
    cancel: string;
    apply: string;
};

const DEFAULT_LABELS: ChangePasswordDrawerLabels = {
    ownTitle: "Change own Password",
    userTitle: "Change user's Password",
    currentPassword: "Current Password",
    newPassword: "New Password",
    confirmPassword: "Confirm New Password",
    mismatch: "Confirm Password value is different from Password",
    cancel: "Cancel",
    apply: "Apply"
};

type ChangePasswordDrawerStruct = UIBaseStruct<{
    props: {
        open: boolean;
        isOwnPassword: boolean;
        labels: Partial<ChangePasswordDrawerLabels>;
        _currentPassword: string;
        _newPassword: string;
        _confirmPassword: string;
        // Set when hide() closes the drawer. Cleared on every opening, so a hide() that closed
        // nothing cannot mark the next close.
        __closedByHide: boolean;
    };

    children: {
        editDrawer: EditDrawerModel;
        currentPasswordField: TextFieldModel;
        newPasswordField: TextFieldModel;
        confirmPasswordField: TextFieldModel;
        cancelButton: ButtonModel;
        applyButton: ButtonModel;
    };

    methods: {
        show: () => void;
        hide: () => void;
        _ContentView: () => React.JSX.Element;
        _FooterView: () => React.JSX.Element;
    };

    events: {
        onApply: (currentPassword: string, newPassword: string) => UECA.MaybePromise;
        onCancel: () => UECA.MaybePromise;
    };
}>;

type ChangePasswordDrawerParams = UIBaseParams<ChangePasswordDrawerStruct>;
type ChangePasswordDrawerModel = UIBaseModel<ChangePasswordDrawerStruct>;

function useChangePasswordDrawer(params?: ChangePasswordDrawerParams): ChangePasswordDrawerModel {
    const struct: ChangePasswordDrawerStruct = {
        props: {
            id: useChangePasswordDrawer.name,
            open: UECA.bind(() => model.editDrawer, "open"),
            isOwnPassword: false,
            labels: undefined,
            _currentPassword: "",
            _newPassword: "",
            _confirmPassword: "",
            __closedByHide: false
        },

        children: {
            editDrawer: useEditDrawer({
                titleView: () => model.isOwnPassword ? _text().ownTitle : _text().userTitle,
                contentView: () => <model._ContentView />,
                footerView: () => <model._FooterView />,
                onOpen: () => {
                    model.__closedByHide = false;
                    _reset();
                },
                // A custom footer makes EditDrawer treat no close as a dismissal (that is mode="edit"),
                // so the drawer tells the two kinds apart itself: every close but hide() is a cancel,
                // the × and the backdrop included, which never reached onCancel. The passwords go with
                // the drawer: kept until it opened again, they sat in a cached model meanwhile.
                onClose: async () => {
                    _reset();
                    if (!model.__closedByHide) {
                        await model.onCancel?.();
                    }
                }
            }),

            currentPasswordField: usePasswordField({
                labelView: () => _text().currentPassword,
                required: true,
                value: UECA.bind(() => model, "_currentPassword")
            }),

            newPasswordField: usePasswordField({
                labelView: () => _text().newPassword,
                required: true,
                value: UECA.bind(() => model, "_newPassword")
            }),

            confirmPasswordField: usePasswordField({
                labelView: () => _text().confirmPassword,
                required: true,
                value: UECA.bind(() => model, "_confirmPassword"),
                onValidate: async () => {
                    if (model._newPassword !== model._confirmPassword) {
                        return _text().mismatch;
                    }
                    return undefined;
                }
            }),

            cancelButton: useCancelButton({
                contentView: () => _text().cancel,
                size: "small",
                skipConfirmation: true,
                onClick: async () => {
                    model.hide();
                    await model.onCancel?.();
                }
            }),

            applyButton: useButton({
                contentView: () => _text().apply,
                variant: "contained",
                size: "small",
                onClick: async () => await _apply()
            })
        },

        methods: {
            show: () => model.open = true,

            hide: () => {
                model.__closedByHide = true;
                model.open = false;
            },

            _ContentView: () => (
                <Col id={model.htmlId()} spacing="small">
                    <model.currentPasswordField.View render={model.isOwnPassword} />
                    <model.newPasswordField.View />
                    <model.confirmPasswordField.View />
                </Col>
            ),

            _FooterView: () => (
                <Row spacing="default" verticalAlign="center">
                    <Block fill />
                    <model.cancelButton.View />
                    <model.applyButton.View />
                </Row>
            )
        },

        View: () => <model.editDrawer.View />
    };

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    function _text(): ChangePasswordDrawerLabels {
        return { ...DEFAULT_LABELS, ...model.labels };
    }

    function _fields(): TextFieldModel[] {
        return [model.currentPasswordField, model.newPasswordField, model.confirmPasswordField];
    }

    function _reset() {
        model._currentPassword = "";
        model._newPassword = "";
        model._confirmPassword = "";
        _fields().forEach(field => field.resetValidationErrors());
    }

    async function _apply() {
        await Promise.all(_fields().map(field => field.validate()));

        if (!model.newPasswordField.isValid() || !model.confirmPasswordField.isValid()) {
            return;
        }
        if (model.isOwnPassword && !model.currentPasswordField.isValid()) {
            return;
        }

        const currentPassword = model.isOwnPassword ? model._currentPassword : undefined;
        await model.onApply?.(currentPassword, model._newPassword);
    }
}

const ChangePasswordDrawer = UECA.getFC(useChangePasswordDrawer);

export {
    ChangePasswordDrawerLabels, ChangePasswordDrawerParams, ChangePasswordDrawerModel, useChangePasswordDrawer,
    ChangePasswordDrawer
};
