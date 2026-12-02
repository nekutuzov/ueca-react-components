import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../index';
import * as UECA from "ueca-react";
type EditBasePartialStruct = UIBaseStruct<{
    props: {
        modelsToValidate: EditBaseModel[];
        _internalValidationError: string;
    };
    methods: {
        getValidationError: () => string;
        validate: (errorText?: string) => Promise<void>;
        isValid: () => boolean;
        resetValidationErrors: () => void;
    };
    events: {
        onInternalValidate: () => Promise<string>;
        onValidate: () => Promise<string>;
    };
}>;
type EditBaseStruct<T extends UECA.GeneralComponentStruct> = EditBasePartialStruct & UIBaseStruct<T>;
type EditBaseParams<T extends EditBasePartialStruct = EditBaseStruct<UECA.GeneralComponentStruct>> = UIBaseParams<T>;
type EditBaseModel<T extends EditBasePartialStruct = EditBasePartialStruct> = UIBaseModel<T>;
declare function useEditBase<T extends EditBasePartialStruct>(extStruct?: T, params?: EditBaseParams<T>): EditBaseModel<T>;
declare function isEmptyValue(value: unknown): boolean;
export { EditBaseStruct, EditBaseParams, EditBaseModel, useEditBase, isEmptyValue };
