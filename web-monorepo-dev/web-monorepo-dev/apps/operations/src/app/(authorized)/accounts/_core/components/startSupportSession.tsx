"use client";

import {
  Button,
  ClipboardTextField,
  Combobox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Textarea,
  toast,
} from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { env } from "@/env/client";
import { useAccountUsersQuery } from "../hooks/useAccountUsers";
import { AccountAttributes } from "../service";
import DelegatedSessionsService, {
  type StartedDelegatedSession,
} from "../services/delegatedSessions.client";
import {
  StartSupportSessionSchema,
  type StartSupportSessionFormValues,
} from "../validations/startSupportSessionSchema";

type StartSupportSessionProps = {
  account: AccountAttributes;
  onClose: () => void;
};

function handoffUrl(code: string) {
  const url = new URL("/support-session", env.NEXT_PUBLIC_DASHBOARD_URL);

  url.searchParams.set("code", code);

  return url.toString();
}

export function StartSupportSession({
  account,
  onClose,
}: StartSupportSessionProps) {
  const usersQuery = useAccountUsersQuery(account.id);
  const [session, setSession] = useState<StartedDelegatedSession | null>(null);
  const toastId = useRef<string | number>("");

  const form = useForm<StartSupportSessionFormValues>({
    resolver: zodResolver(StartSupportSessionSchema),
    defaultValues: { targetCustomerUserId: "", reason: "" },
  });

  const startMutation = useMutation({
    mutationFn: DelegatedSessionsService.start,
    mutationKey: ["delegated-sessions", "start"],
    onMutate: () => {
      toastId.current = toast.loading("Starting support session");
    },
    onSuccess: (result) => {
      toast.success("Support session started", { id: toastId.current });
      setSession(result);
    },
    onError: () => {
      toast.error("Unable to start the support session, please try again", {
        id: toastId.current,
      });
    },
    retry: false,
  });

  const userOptions = useMemo(
    () =>
      (usersQuery.data ?? []).map((user) => ({
        value: `${user.id}`,
        label: user.displayName ? user.displayName : user.email,
        sublabel: `${user.email} · ${user.role}`,
      })),
    [usersQuery.data],
  );

  // Each click mints a new code, because redemption spends it. Open the tab
  // before the await, or a popup blocker rejects it.
  const openDashboard = useMutation({
    mutationFn: async (sessionId: string) => {
      const tab = window.open("", "_blank");

      try {
        const { code } = await DelegatedSessionsService.createHandoff(
          sessionId,
        );

        if (tab) {
          tab.location.href = handoffUrl(code);
        }
      } catch (error) {
        tab?.close();
        throw error;
      }
    },
    mutationKey: ["delegated-sessions", "handoff"],
    onError: () => {
      toast.error(
        "Could not open the Dashboard — the session may have ended. Start a new one.",
      );
    },
    retry: false,
  });

  const actingAsLabel = useMemo(() => {
    const target = (usersQuery.data ?? []).find(
      (user) => user.id === session?.targetCustomerUserId,
    );

    return target?.displayName || target?.email || "the selected user";
  }, [usersQuery.data, session]);

  const onSubmit = form.handleSubmit((values) =>
    startMutation.mutate({
      targetCustomerUserId: Number(values.targetCustomerUserId),
      reason: values.reason,
    }),
  );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="my-1">
            Start support session — {account.companyName}
          </DialogTitle>
        </DialogHeader>
        <DialogDescription>
          {session ? (
            <div className="space-y-4">
              <dl className="m-0 grid grid-cols-[6rem_1fr] gap-x-4 gap-y-2 rounded-md border border-solid border-gray-200 bg-gray-50 p-3 text-sm">
                <dt className="text-gray-500">Acting as</dt>
                <dd className="m-0 font-medium text-black/80">
                  {actingAsLabel}
                </dd>
                <dt className="text-gray-500">Reason</dt>
                <dd className="m-0 text-black/80">{session.reason}</dd>
                <dt className="text-gray-500">Ends</dt>
                <dd className="m-0 text-black/80">
                  {DateTime.fromISO(
                    session.expiresAt as unknown as string,
                  ).toLocaleString(DateTime.DATETIME_MED)}
                </dd>
              </dl>

              <Button
                type="button"
                variant="filled"
                className="w-full"
                disabled={openDashboard.isLoading}
                onClick={() => openDashboard.mutate(session.id)}
              >
                Open Dashboard as this customer
              </Button>

              <details className="group">
                <summary className="cursor-pointer list-none text-xs text-gray-500 underline hover:text-gray-700 [&::-webkit-details-marker]:hidden">
                  Use the token directly
                </summary>
                <ClipboardTextField
                  isFullWidth
                  disabled={false}
                  id="delegated-session-token"
                  value={session.accessToken}
                  margin="dense"
                  fieldSize="small"
                />
                <p className="m-0 text-xs text-gray-500">
                  Cannot be refreshed — the session ends on its own when it
                  expires.
                </p>
              </details>

              <div className="flex justify-end border-0 border-t border-solid border-gray-200 pt-3">
                <Button type="button" variant="outlined" onClick={onClose}>
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={onSubmit}>
              <p className="m-0 text-sm text-gray-600">
                Starts a named session that acts as the selected user with their
                permissions, for up to 8 hours. Every session appears in the
                customer&apos;s support-access log.
              </p>
              <Controller
                name="targetCustomerUserId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <div>
                    <Combobox
                      className="flex w-full border-gray-300 shadow-none"
                      fieldLabel="Act as user"
                      name={field.name}
                      value={field.value}
                      options={userOptions}
                      placeholder="Search by name or email"
                      emptyLabel="No users found"
                      disabled={!userOptions.length}
                      label={
                        usersQuery.isLoading
                          ? "Loading users…"
                          : "Select a user"
                      }
                      onChange={field.onChange}
                    />
                    {usersQuery.isError ? (
                      <p className="m-0 mt-1 text-xs text-red-600">
                        Could not load this account&apos;s users:{" "}
                        {(usersQuery.error as Error).message}{" "}
                        <button
                          type="button"
                          className="cursor-pointer border-none bg-transparent p-0 underline"
                          onClick={() => usersQuery.refetch()}
                        >
                          Retry
                        </button>
                      </p>
                    ) : null}
                    {!usersQuery.isLoading &&
                    !usersQuery.isError &&
                    !userOptions.length ? (
                      <p className="m-0 mt-1 text-xs text-gray-500">
                        This account has no active users to act as.
                      </p>
                    ) : null}
                    {fieldState.error ? (
                      <p className="m-0 mt-1 text-xs text-red-600">
                        {fieldState.error.message}
                      </p>
                    ) : null}
                  </div>
                )}
              />
              <Controller
                name="reason"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Textarea
                    ref={field.ref}
                    isRequired
                    label="Reason"
                    name={field.name}
                    placeholder="Why support access is needed (shown to the customer)"
                    invalid={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outlined" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="filled"
                  disabled={startMutation.isLoading}
                >
                  Start session
                </Button>
              </div>
            </form>
          )}
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
