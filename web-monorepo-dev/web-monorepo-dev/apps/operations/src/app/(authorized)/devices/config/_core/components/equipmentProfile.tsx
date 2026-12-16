"use client";

import { UiLink } from "@nclarity/ui";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { Fragment } from "react";

import { useGetDeviceConfigDetail } from "@/app/(authorized)/devices/config/_core/queries/useGetEquipmentInfo";
import { devicesConfigQueryKeys } from "@/app/(authorized)/devices/config/_core/queryKeys";
import {
  DevicesConfigService,
  GetDeviceInitialConfigResponse,
} from "@/app/(authorized)/devices/config/_core/service.client";
import { env } from "@/env/client";

function phaseLookup(phase: number) {
  const phaseLookupData: Record<number, string> = {
    1: "Single Phase",
    2: "Two Phase",
    3: "Three Phase",
  };

  return phaseLookupData[phase] as string;
}

function voltageLookup(voltage: number) {
  const voltageData: Record<number, string> = {
    120: "120V",
    240: "240V",
    208: "208V",
    460: "460V",
  };

  return voltageData[voltage] as string;
}

export function EquipmentProfileSpecificConfig() {
  const { deviceConfigId } = useParams<{ deviceConfigId: string }>();

  const deviceConfigData = useQuery({
    queryKey: devicesConfigQueryKeys.deviceConfigDetail(deviceConfigId),
    queryFn: () => DevicesConfigService.getDeviceConfigRecord(deviceConfigId),
  });

  if (!deviceConfigData.data) {
    return null;
  }

  return (
    <div className="mt-8">
      <h2 className="mt-6 font-semibold leading-6 text-gray-900">
        Equipment Profile Specific
      </h2>
      <InfoTextForDashboardLink deviceConfigData={deviceConfigData.data} />
      <dl className="mt-6 divide-x-0 divide-y divide-solid divide-gray-100 rounded-md border-t border-gray-100 bg-white px-4 shadow-md">
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">
            Amount of Circuits
          </dt>
          <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
            {deviceConfigData.data.circuit}
          </dd>
        </div>
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">
            Condenser Phase
          </dt>
          <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
            {phaseLookup(deviceConfigData.data.phase)}
          </dd>
        </div>
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">
            Condenser Nominal Voltage
          </dt>
          <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
            {voltageLookup(deviceConfigData.data.voltage)}
          </dd>
        </div>
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
          <dt className="text-sm font-medium leading-6 text-gray-900">
            System Frequency
          </dt>
          <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
            {deviceConfigData.data.frequency} Hz
          </dd>
        </div>
      </dl>
    </div>
  );
}

function InfoTextForDashboardLink(props: {
  deviceConfigData: GetDeviceInitialConfigResponse;
}) {
  const { deviceConfigData } = props;
  const deviceQuery = useGetDeviceConfigDetail(deviceConfigData.deviceId);

  let url = new URL(`/equipment`, env.NEXT_PUBLIC_DASHBOARD_URL);

  if (deviceQuery.data && deviceQuery.data.equipment) {
    url = new URL(
      `/equipment/${deviceQuery.data.equipment?.id}/edit?equipmentProfileId=${deviceQuery.data.equipment?.documentId}`,
      env.NEXT_PUBLIC_DASHBOARD_URL,
    );
  }

  return (
    <Fragment>
      <p className="mr-1 inline-block">
        These are the specific configurations for the Equipment Profile and they
        can only be modified in{" "}
      </p>
      {deviceQuery.isLoading ? (
        <span className="animate-pulse">
          <span className="h-4 w-28 rounded-md bg-gray-200" />
        </span>
      ) : (
        <UiLink href={url.toString()} target="_blank">
          Dashboard
        </UiLink>
      )}
    </Fragment>
  );
}
