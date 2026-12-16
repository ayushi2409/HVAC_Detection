import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { FormikProps, useFormik } from "formik";
import { useRef, useState } from "react";

import OpsUsersService from "../../../core/services/opsUsers.service";
import { OpsUserAttributes } from "../../../core/types";
import { opsUserSchema } from "../AddOpsUser/useAddOpsUser.hook";
import { OpsUserFormAttributes } from "../OpsUserForm/OpsUserForm.component";

export default function useEditOpsUser(
  values: OpsUserAttributes,
  onSuccessCallback: () => void,
) {
  const [isDialogOpen, setIsDialogOpen] = useState(Boolean(values));
  const toastId = useRef<string | number>("");

  const initialValues: OpsUserFormAttributes = {
    email: values.email,
    userName: values.displayName,
    role: values.role,
  };

  const editOpsUserMutation = useMutation(OpsUsersService.editOpsUser, {
    mutationKey: ["ops-user-edit"],
    onMutate: () => {
      toastId.current = toast.loading("Updating user");
    },
    onSuccess: () => {
      toast.success("User updated successfully", {
        id: toastId.current,
      });

      setIsDialogOpen(false);
      onSuccessCallback();
      form.resetForm();
    },
    onError: () => {
      toast.error("Unable to edit user, please try again", {
        id: toastId.current,
      });
    },
    retry: false,
  });

  const form: FormikProps<OpsUserFormAttributes> = useFormik({
    initialValues,
    validationSchema: opsUserSchema,
    onSubmit: (formValues: OpsUserFormAttributes) => {
      const payload = {
        ...formValues,
        id: values.id,
      };

      editOpsUserMutation.mutate(payload);
    },
  });

  return {
    isDialogOpen,
    setDialogStatus: setIsDialogOpen,
    form,
    isLoading: editOpsUserMutation.isLoading,
  };
}
