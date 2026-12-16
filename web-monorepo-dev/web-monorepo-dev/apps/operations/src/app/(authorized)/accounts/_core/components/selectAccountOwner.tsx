"use client";

import { Combobox, TextButton } from "@nclarity/ui";
import { UserRole } from "@nclarityai/contracts";
import { Fragment, useMemo, useState } from "react";
import { Controller } from "react-hook-form";

import { useAccountUsersQuery } from "@/app/(authorized)/accounts/_core/hooks/useAccountUsers";
import { AccountFormAttributes } from "@/app/(authorized)/accounts/_core/validations/accountSchema";

type SelectAccountOwnerProps = {
  accountId: number;
};

export function SelectAccountOwner(props: SelectAccountOwnerProps) {
  const { accountId } = props;
  const [isChanging, setIsChanging] = useState(false);
  const superAdmins = useAccountUsersQuery(accountId, UserRole.SuperAdmin);

  const options = useMemo(
    () => [
      { value: "", label: "Select an option..." },
      ...(superAdmins.data ?? []).map((user) => ({
        value: `${user.id}`,
        label: user.displayName ?? "",
      })),
    ],
    [superAdmins.data],
  );

  if ((superAdmins.data?.length ?? 0) <= 1) {
    return null;
  }

  return (
    <Fragment>
      <div className="mb-4 flex w-full justify-end">
        <TextButton type="button" onClick={() => setIsChanging(!isChanging)}>
          {isChanging ? "Keep current owner" : "Change account owner"}
        </TextButton>
      </div>
      {isChanging ? (
        <Controller<AccountFormAttributes>
          name="mainUserId"
          render={({ field }) => (
            <Combobox
              className="mb-4 flex w-full border-gray-300 shadow-none"
              label="Owner account"
              name={field.name}
              value={field.value?.toString() ?? ""}
              options={options}
              onChange={(value) => field.onChange(value)}
            />
          )}
        />
      ) : null}
    </Fragment>
  );
}
