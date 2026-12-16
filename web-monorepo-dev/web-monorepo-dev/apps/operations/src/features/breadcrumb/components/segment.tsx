import { ChevronRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { Fragment } from "react";

import { MANAGE_PAGES } from "../../../core/permissions/permissions";

export default function Segment({
  segment,
  position,
}: {
  segment: string;
  position: number;
}) {
  const navItem = MANAGE_PAGES.find((item) => item.route.includes(segment));
  const title = navItem?.title ?? "Detail";

  return (
    <Fragment>
      {position > 1 ? (
        <ChevronRightIcon
          className="h-5 w-5 flex-shrink-0 text-gray-400"
          aria-hidden="true"
        />
      ) : null}
      <li key={segment} className="mx-0">
        <div className="flex">
          <Link
            href={segment}
            className="hover:text-brand-700 text-sm font-medium text-gray-500 no-underline"
          >
            {title}
          </Link>
        </div>
      </li>
    </Fragment>
  );
}
