"use client";

import { useParams } from "next/navigation";

import { DeviceTemplateField } from "@/app/(authorized)/devices/config/_core/components/fields/deviceTemplate";
import {
  DeviceConfigDefinitionData,
  DeviceConfigTextField,
} from "@/app/(authorized)/devices/config/_core/components/fields/index";
import { useGetDeviceConfigDetailQuery } from "@/app/(authorized)/devices/config/_core/queries/useGetDeviceConfigDetail";
import { useDeviceTemplatesQuery } from "@/app/(authorized)/devices/config/_core/queries/useGetDeviceTemplates";

export function DeviceSpecific() {
  const { deviceConfigId } = useParams<{ deviceConfigId: string }>();
  const deviceTemplates = useDeviceTemplatesQuery();
  const deviceConfigData = useGetDeviceConfigDetailQuery(deviceConfigId);

  if (!deviceConfigData.data) {
    return null;
  }

  const deviceTemplate = deviceTemplates.data?.find(
    (template) =>
      template.iotCentralTemplateId === deviceConfigData.data.modelId,
  );

  return (
    <dl className="mt-6 divide-x-0 divide-y divide-solid divide-gray-100 rounded-md border-t border-gray-100 bg-white px-4 shadow-md">
      <div className="items-center px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
        <dt className="font-medium text-gray-900">Send Interval</dt>
        <DeviceConfigDefinitionData
          value={deviceConfigData.data.iotSendInterval}
          path="iotSendInterval"
        >
          {(_, setShouldEdit) => (
            <DeviceConfigTextField
              value={deviceConfigData.data.iotSendInterval}
              path="iotSendInterval"
              setShouldEdit={setShouldEdit}
            />
          )}
        </DeviceConfigDefinitionData>
      </div>
      <div className="items-center px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
        <dt className="font-medium text-gray-900">Message Buffer</dt>
        <DeviceConfigDefinitionData
          value={deviceConfigData.data.messageBuffer}
          path="messageBuffer"
        >
          {(_, setShouldEdit) => (
            <DeviceConfigTextField
              value={deviceConfigData.data.messageBuffer}
              path="messageBuffer"
              setShouldEdit={setShouldEdit}
            />
          )}
        </DeviceConfigDefinitionData>
      </div>
      <div className="items-center px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
        <dt className="font-medium text-gray-900">Netdog Error Threshold</dt>
        <DeviceConfigDefinitionData
          value={deviceConfigData.data.netdogErrorTreshold}
          path="netdogErrorTreshold"
        >
          {(_, setShouldEdit) => (
            <DeviceConfigTextField
              value={deviceConfigData.data.netdogErrorTreshold}
              path="netdogErrorTreshold"
              setShouldEdit={setShouldEdit}
            />
          )}
        </DeviceConfigDefinitionData>
      </div>
      <div className="items-center px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
        <dt className="font-medium text-gray-900">Sensor Sample Rate</dt>
        <DeviceConfigDefinitionData
          value={deviceConfigData.data.sensorSampleRate}
          path="sensorSampleRate"
        >
          {(_, setShouldEdit) => (
            <DeviceConfigTextField
              value={deviceConfigData.data.sensorSampleRate}
              path="sensorSampleRate"
              setShouldEdit={setShouldEdit}
            />
          )}
        </DeviceConfigDefinitionData>
      </div>
      <div className="items-center px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
        <dt className="font-medium text-gray-900">
          Azure IoT Central Template ID
        </dt>
        {deviceTemplates.isLoading ? (
          <dd className="mt-1 flex animate-pulse items-center justify-between leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
            <div className="h-8 w-1/5 rounded bg-gray-200" />
          </dd>
        ) : (
          <DeviceConfigDefinitionData
            value={deviceTemplate?.name ?? "Unknown"}
            path="modelId"
          >
            {(_, setShouldEdit) => (
              <DeviceTemplateField
                value={deviceConfigData.data.modelId}
                path="modelId"
                setShouldEdit={setShouldEdit}
              />
            )}
          </DeviceConfigDefinitionData>
        )}
      </div>
    </dl>
  );
}
