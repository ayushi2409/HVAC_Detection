import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  AccountUpdateFormValues,
  accountUpdateValidationSchema,
} from "./types";

type User = {
  user_id: string;
  displayName: string;
  email: string;
  username: string;
  signUpStamp: string;
};

type UseUpdateAccountDetailsProps = {
  user: User;
  changePassword: (userDetails: { user_id: string; password: string }) => void;
};

export function useUpdateAccountDetails({
  user,
  changePassword,
}: UseUpdateAccountDetailsProps) {
  console.log(user);

  const form = useForm<AccountUpdateFormValues>({
    defaultValues: {
      displayName: user?.displayName || user?.username || "",
      emailAddress: user?.email || "",
      newPassword: "",
      confirmPassword: "",
    },
    resolver: zodResolver(accountUpdateValidationSchema),
  });

  const onSubmit = form.handleSubmit((formValues) => {
    const userDetails = {
      user_id: user.user_id,
      password: formValues.newPassword,
    };

    changePassword(userDetails);

    // Reset password fields after submission
    form.setValue("newPassword", "");
    form.setValue("confirmPassword", "");
  });

  return {
    form,
    onSubmit,
  };
}
