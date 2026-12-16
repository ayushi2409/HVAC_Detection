"use client";

import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";

export default function GeneralPage() {
  const { user } = useAuthenticationContext();

  return (
    <div className="rounded-xl border border-solid  border-gray-200 bg-white px-7 py-8">
      <div className="">
        <h2 className="mb-4 mt-0 text-lg font-semibold text-gray-900">
          Corporate Information
        </h2>

        <div className="grid grid-cols-1 space-y-5 md:grid-cols-3">
          <div>
            <p className="m-0 text-sm text-gray-600">Corporate Name</p>
            <p className="m-0 text-sm font-medium text-gray-900">
              {user?.data?.account?.companyName}
            </p>
          </div>
          <div>
            <p className="m-0 text-sm text-gray-600">Contact Name</p>
            <p className="m-0 text-sm font-medium text-gray-900">
              {user?.data?.displayName}
            </p>
          </div>
          <div>
            <p className="m-0 text-sm text-gray-600">Contact Phone</p>
            <p className="m-0 text-sm font-medium text-gray-900">
              {user?.data?.account?.contactPhone}
            </p>
          </div>
        </div>
        <div>
          <p className="m-0 text-sm text-gray-600">Address</p>
          <p className="m-0 text-sm font-medium text-gray-900">
            {user?.data?.account.address1}
          </p>
        </div>
      </div>
    </div>
  );
}
