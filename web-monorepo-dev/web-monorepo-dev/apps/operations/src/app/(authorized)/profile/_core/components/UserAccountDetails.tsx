"use client";

import { Button, TextField } from "@nclarity/ui";
import { DateTime } from "luxon";
import { Controller } from "react-hook-form";
import { ConnectedProps, connect } from "react-redux";

import * as userActions from "../../../../../redux/actions/account";
import { useUpdateAccountDetails } from "../hooks/useUpdateAccountDetails";

type User = {
  user_id: string;
  displayName: string;
  email: string;
  username: string;
  signUpStamp: string;
};

type RootState = {
  authentication: {
    user: User;
  };
};

const mapState = (state: RootState) => {
  const { user } = state.authentication;

  return { user };
};

const actionCreators = {
  updateAccountDetail: userActions.updateAccountDetail,
  changePassword: userActions.reset,
};

const connector = connect(mapState, actionCreators);

type PropsFromRedux = ConnectedProps<typeof connector>;

function UserAccountDetails({ user, changePassword }: PropsFromRedux) {
  const { signUpStamp } = user || {};

  const { form, onSubmit } = useUpdateAccountDetails({
    user,
    changePassword,
  });

  const { control, formState } = form;

  return (
    <div className="container mx-auto">
      <div className="mx-auto mt-4 max-w-xl rounded-lg bg-white text-left shadow-md">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Account Details
          </h2>
        </div>
        <div className="p-6">
          <form noValidate onSubmit={onSubmit}>
            <div className="flex flex-col gap-4">
              <Controller
                control={control}
                name="displayName"
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    disabled
                    isFullWidth
                    value={field.value || ""}
                    label="User Name"
                    margin="dense"
                    fieldSize="medium"
                    invalid={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="emailAddress"
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    disabled
                    isFullWidth
                    label="Email Address"
                    margin="dense"
                    fieldSize="medium"
                    invalid={!!fieldState.error}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <TextField
                disabled
                isFullWidth
                label="Registered Since"
                margin="dense"
                fieldSize="medium"
                value={DateTime.fromISO(signUpStamp).toLocaleString(
                  DateTime.DATETIME_SHORT,
                )}
              />
              <div className="flex gap-3">
                <Controller
                  control={control}
                  name="newPassword"
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      isFullWidth
                      type="password"
                      label="New Password"
                      margin="dense"
                      fieldSize="medium"
                      invalid={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      isFullWidth
                      type="password"
                      label="Confirm Password"
                      margin="dense"
                      fieldSize="medium"
                      invalid={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
              </div>
              <Button
                type="submit"
                className="mt-4 w-full"
                disabled={formState.isSubmitting}
              >
                Update Account
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default connector(UserAccountDetails);
