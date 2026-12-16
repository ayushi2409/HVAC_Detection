"use client";

import { Fragment } from "react";

import { useGetRulesQuery } from "@/app/(private)/insights/_core/hooks/customInsights.queries";
import { useGetAllEquipmentQuery } from "@/core/queries/equipment.queries";
import Loader from "../../../components/loader/Loader";
import useAuthenticationContext from "../../../core/contexts/Authentication/useAuthenticationContext";
import { useGetUserPreferencesQuery } from "../../../core/queries/preferences.queries";
import { Notifications } from "../../../features/notifications/components";

export default function NotificationsPage() {
  const { user } = useAuthenticationContext();

  const equipmentQuery = useGetAllEquipmentQuery();
  const rulesQuery = useGetRulesQuery();
  const userId = user.data?.id as number;
  const preferencesQuery = useGetUserPreferencesQuery(userId);

  return (
    <Fragment>
      {equipmentQuery.isLoading &&
      rulesQuery.isLoading &&
      preferencesQuery.isLoading ? (
        <Loader />
      ) : null}
      {equipmentQuery.isSuccess &&
      rulesQuery.isSuccess &&
      preferencesQuery.isSuccess ? (
        <Notifications />
      ) : null}
    </Fragment>
  );
}
