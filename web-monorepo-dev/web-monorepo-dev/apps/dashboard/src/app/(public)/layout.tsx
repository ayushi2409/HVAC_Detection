"use server";

import Link from "next/link";
import React from "react";

export default async function AuthLayout(
  props: React.PropsWithChildren<Record<string, unknown>>,
) {
  const { children } = props;

  return (
    <div className="bg-publicLayout flex h-screen min-h-screen flex-col items-center justify-between bg-cover">
      <div className="flex h-full w-full max-w-screen-sm items-center justify-center">
        <main className="w-full rounded-md border border-solid border-gray-200 bg-white text-gray-800 shadow-md">
          {children}
        </main>
      </div>
      <div className="w-full max-w-sm py-5 text-center sm:max-w-xl">
        <ul className="m-0 mb-2 flex list-none items-center justify-center p-0">
          <li>
            <Link
              href="/privacy"
              className="decoration-brand p-4 text-white no-underline"
            >
              Privacy
            </Link>
          </li>
          <li>
            <Link
              href="/tos"
              className="decoration-brand p-4 text-white no-underline"
            >
              Terms
            </Link>
          </li>
        </ul>
        <p className="my-0 text-white">
          &copy; {new Date().getFullYear()} nClarity, LLC. All rights reserved.
        </p>
      </div>
    </div>
  );
}
