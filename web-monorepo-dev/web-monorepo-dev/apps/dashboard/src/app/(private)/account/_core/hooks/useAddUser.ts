import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { usersKeys } from "@/core/factories/queryKeys.factory";
import UsersService from "@/core/services/users.service";
import { ApiErrorResponse } from "@/core/types";
import { UserCreationFormValues, userCreationValidationSchema } from "../types";

export const initialValues: UserCreationFormValues = {
  fullName: "",
  email: "",
  role: "Technician",
  regions: [],
};

export function useAddUserHook() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { mutate, ...userMutation } = useMutation({
    mutationFn: UsersService.createUser,
    mutationKey: ["createUser"],
    onError: async (error) => {
      let message = "Unable to create user, please try again";

      if (error instanceof Error && "response" in error && error.response) {
        try {
          const response = error.response as Response;

          const errorParsed: ApiErrorResponse = await response.json();

          message = Array.isArray(errorParsed.message)
            ? errorParsed.message.join(", ")
            : errorParsed.message;
        } catch (jsonParseError) {
          console.error("Failed to parse error response", jsonParseError);
        }
      }

      if (message.includes("Email already exists")) {
        form.setError("email", {
          message: "Email already exists",
        });
      }

      toast.error(message);
    },
    onSuccess: () => {
      toast.success("User created successfully");
      setIsDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries(usersKeys.list);
    },
    retry: false,
  });

  const form = useForm({
    defaultValues: initialValues,
    resolver: zodResolver(userCreationValidationSchema),
  });

  const onSubmit = form.handleSubmit((formValues: UserCreationFormValues) => {
    mutate(formValues);
  });

  return {
    ...userMutation,
    form,
    isDialogOpen,
    setDialogStatus: setIsDialogOpen,
    onSubmit,
  };
}
