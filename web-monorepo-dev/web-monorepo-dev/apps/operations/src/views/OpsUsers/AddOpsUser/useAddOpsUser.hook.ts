import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { AxiosResponse } from "axios";
import { FormikProps, useFormik } from "formik";
import { useRef, useState } from "react";
import * as yup from "yup";

import OpsUsersService from "../../../core/services/opsUsers.service";
import { OpsUserFormAttributes } from "../OpsUserForm/OpsUserForm.component";

export const opsUserSchema: yup.SchemaOf<OpsUserFormAttributes> = yup
  .object()
  .shape({
    userName: yup.string().required("User Name is required"),
    email: yup.string().required("Email Address is required"),
    role: yup.string().required("Role is required"),
  });

const emptyInitialValues = {
  userName: "",
  email: "",
  role: "Administrator",
};

export default function useAddOpsUser(onSuccessCallback: () => void) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const toastId = useRef<string | number>("");

  const accountMutation = useMutation(OpsUsersService.createOpsUser, {
    mutationKey: ["ops-user-create"],
    onMutate: () => {
      toastId.current = toast.loading("Creating user");
    },
    onSuccess: () => {
      toast.success("User successfully created", {
        id: toastId.current,
      });

      setIsDialogOpen(false);
      onSuccessCallback();
      form.resetForm();
    },
    onError: ({ response }: { response: AxiosResponse }) => {
      if (response.data?.message) {
        if (response.data.message === "OpsUsers - Email already exists") {
          form.setFieldError("email", "Email is already in use");
        }
      }
      toast.error("Unable to create user, please try again", {
        id: toastId.current,
      });
    },
    retry: false,
  });

  const handleSubmit = (values: OpsUserFormAttributes) => {
    accountMutation.mutate(values);
  };

  const form: FormikProps<OpsUserFormAttributes> = useFormik({
    initialValues: emptyInitialValues,
    validationSchema: opsUserSchema,
    onSubmit: handleSubmit,
  });

  return {
    isDialogOpen,
    setDialogStatus: setIsDialogOpen,
    form,
    isLoading: accountMutation.isLoading,
  };
}
