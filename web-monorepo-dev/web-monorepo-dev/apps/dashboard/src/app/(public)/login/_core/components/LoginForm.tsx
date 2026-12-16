"use client";

import { Button, TextField, UiLink } from "@nclarity/ui";
import clsx from "classnames";
import Link from "next/link";

import useLogin from "../hooks/useLogin";
import MfaChallengeForm from "./MfaChallengeForm";

interface LoginFormProps {
  redirectTo?: string;
}

/**
 * Client island for `/login`: the interactive credentials form and its
 * in-memory MFA step. The card wrapper + logo are server-rendered by the page.
 */
function LoginForm({ redirectTo }: LoginFormProps) {
  const { form, loginMutation, onSubmit, mfaChallengeId, cancelMfa } =
    useLogin(redirectTo);

  if (mfaChallengeId) {
    return (
      <MfaChallengeForm challengeId={mfaChallengeId} onCancel={cancelMfa} />
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="m-6 flex flex-col p-6">
        <TextField
          isFullWidth
          data-testid="username-input"
          fieldSize="medium"
          label="Email*"
          invalid={Boolean(form.formState.errors.username)}
          helperText={form.formState.errors.username?.message}
          disabled={loginMutation.isLoading}
          className={clsx("mb-4 min-h-[40px] min-w-[320px]")}
          {...form.register("username")}
        />
        <TextField
          isFullWidth
          data-testid="password-input"
          type="password"
          fieldSize="medium"
          label="Password*"
          invalid={Boolean(form.formState.errors.password)}
          helperText={form.formState.errors.password?.message}
          disabled={loginMutation.isLoading}
          className={clsx("mb-4 min-h-[40px] min-w-[320px]")}
          {...form.register("password")}
        />
        <div className="mb-8 mt-2 flex justify-end">
          <UiLink
            component={Link}
            href="/forgot-password"
            className="text-brand text-sm no-underline"
          >
            Forgot Password?
          </UiLink>
        </div>
        <Button
          data-testid="login-button"
          variant="filled"
          type="submit"
          disabled={loginMutation.isLoading}
          className={clsx("bg-brand mt-4 min-w-[320px]")}
        >
          Log In
        </Button>
      </div>
    </form>
  );
}

export default LoginForm;
