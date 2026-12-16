import { LogoIcon } from "@nclarity/ui";
import Link from "next/link";

export default function PrivateLayout(
  props: React.PropsWithChildren<Record<string, unknown>>,
) {
  const { children } = props;

  return (
    <div className="grid h-screen min-h-screen place-items-center bg-gray-50">
      <LogoIcon />
      <main className="flex w-full max-w-screen-sm flex-col items-center justify-center rounded-md border border-solid border-gray-200 bg-white p-4 text-gray-800 shadow-md sm:max-w-screen-md">
        {children}
      </main>
      <div className="w-full max-w-sm py-5 text-center sm:max-w-xl">
        <ul className="m-0 mb-2 flex list-none items-center justify-center p-0">
          <li>
            <Link
              href="/privacy"
              className="text-brand decoration-brand p-4 no-underline"
            >
              Privacy
            </Link>
          </li>
          <li>
            <Link
              href="/tos"
              className="text-brand decoration-brand p-4 no-underline"
            >
              Terms
            </Link>
          </li>
        </ul>
        <p className="my-0">
          &copy; {new Date().getFullYear()} nClarity, LLC. All rights reserved.
        </p>
      </div>
    </div>
  );
}
