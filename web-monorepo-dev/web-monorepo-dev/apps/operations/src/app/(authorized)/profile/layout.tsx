import { RedirectType } from "next/dist/client/components/redirect";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SsrAuthService } from "../../../core/services/auth.ssr";
import ProfileProvider from "./provider";

export default async function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookie = cookies().get("accessToken");
  const token = cookie?.value;

  if (!token) {
    console.log("no cookie, redirecting to login");

    redirect("/auth/login", RedirectType.push);
  }

  const response = await SsrAuthService.getMe(token);

  return <ProfileProvider profile={response.data}>{children}</ProfileProvider>;
}
