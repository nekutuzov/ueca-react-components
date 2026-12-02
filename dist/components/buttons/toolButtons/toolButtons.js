import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useButton } from "../button/button.js";
import { useIconButton } from "../iconButton/iconButton.js";
import { Icon } from "../../misc/icon/icon.js";
function useSaveButton(params) {
  return useButton({
    contentView: "Save",
    variant: "contained",
    startIconView: /* @__PURE__ */ jsx(Icon, { name: "save", size: "sm" }),
    ...params
  });
}
const SaveButton = UECA.getFC(useSaveButton);
function useAddNewButton(params) {
  return useButton({
    contentView: "Add new",
    variant: "outlined",
    // 16px — its 20px advance is what makes the button's width.
    startIconView: /* @__PURE__ */ jsx(Icon, { name: "addCircle", size: "md" }),
    ...params
  });
}
const AddNewButton = UECA.getFC(useAddNewButton);
function useEditButton(params) {
  return useButton({
    contentView: "Edit",
    variant: "outlined",
    startIconView: /* @__PURE__ */ jsx(Icon, { name: "edit", size: "sm" }),
    ...params
  });
}
const EditButton = UECA.getFC(useEditButton);
function useCancelButton(params) {
  const { skipConfirmation = false, onClick, ...rest } = params ?? {};
  const model = useButton({
    contentView: "Cancel",
    variant: "outlined",
    ...rest,
    onClick: async (source) => {
      if (!skipConfirmation) {
        const confirmed = await model.dialogYesNo(
          "Confirmation",
          "All unsaved changes will be lost! Are you sure you want to cancel?"
        );
        if (!confirmed) {
          return;
        }
      }
      if (onClick) {
        await onClick(source);
      }
    }
  });
  return model;
}
const CancelButton = UECA.getFC(useCancelButton);
function useDeleteButton(params) {
  const { showDialog = true, dialogTitle, dialogMessage, onClick, ...rest } = params ?? {};
  const model = useButton({
    contentView: "Delete",
    variant: "outlined",
    color: "error.main",
    startIconView: /* @__PURE__ */ jsx(Icon, { name: "delete", size: "sm" }),
    ...rest,
    onClick: async (source) => {
      if (showDialog) {
        const confirmed = await model.dialogConfirmAction(dialogTitle, dialogMessage, "Delete");
        if (!confirmed) {
          return;
        }
      }
      if (onClick) {
        await onClick(source);
      }
    }
  });
  return model;
}
const DeleteButton = UECA.getFC(useDeleteButton);
function useRefreshButton(params) {
  return useIconButton({
    kind: "refresh",
    title: "Refresh",
    ...params
  });
}
const RefreshButton = UECA.getFC(useRefreshButton);
export {
  AddNewButton,
  CancelButton,
  DeleteButton,
  EditButton,
  RefreshButton,
  SaveButton,
  useAddNewButton,
  useCancelButton,
  useDeleteButton,
  useEditButton,
  useRefreshButton,
  useSaveButton
};
//# sourceMappingURL=toolButtons.js.map
