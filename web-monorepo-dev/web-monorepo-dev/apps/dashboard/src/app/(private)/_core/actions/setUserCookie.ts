"use server";

import { cookies } from "next/headers";

export async function setUserCookie(useId: number) {
  cookies().set("userId", useId.toString(), {
    path: "/",
    sameSite: "strict",
    expires: new Date(Date.now() + 1000 * 60 * 60 * 48),
    httpOnly: true,
  });
}
