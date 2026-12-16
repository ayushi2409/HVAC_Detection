import { HTTPError } from "ky";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

import { AppMain } from "@/app/(private)/_core/shared/app-main";
import { Sidebar } from "@/app/(private)/_core/sidebar/components";
import { Topbar } from "@/app/(private)/_core/topbar/components";
import { SsrBroadcastMessagesService } from "@/core/services/broadcastMessages.ssr";
import { SsrAuthService } from "../../core/services/auth.ssr";

export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = SsrAuthService.getToken();

  try {
    const response = await SsrAuthService.getMe(token?.accessToken ?? "");
    const messages = await SsrBroadcastMessagesService.getActiveMessages();

    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar messagesLength={messages.data?.length ?? 1} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar user={response.data} />
          <AppMain user={response.data}>{children}</AppMain>
        </div>
      </div>
    );
  } catch (error) {
    if (error instanceof HTTPError) {
      if (error.response.status === 401) {
        console.log("token expired or invalid, redirecting to login");

        redirect("/login");
      } else {
        console.error("unexpected error", error);

        return NextResponse.error();
      }
    }
  }
}
