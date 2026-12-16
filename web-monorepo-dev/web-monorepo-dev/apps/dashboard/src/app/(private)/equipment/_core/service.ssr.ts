import {
  Building,
  Customer,
  Device,
  DeviceType,
  Equipment,
  EquipmentNote,
  EquipmentStatusRecord,
  TSDB,
  WeekDay,
  xEquipmentProfiles,
} from "@nclarityai/contracts";

import {
  CTRange,
  GetEquipmentResponseData,
  Thermostat,
  ThermostatSchedule,
} from "@/app/(private)/equipment/_core/service.client";
import { HttpClient } from "@/core/services/SsrService";
import { ApiResponse, EquipmentTag } from "@/core/types";

export type ScheduleDay = {
  id: string;
  scheduleEquipmentId: string;
  day: WeekDay;
};

export type ScheduleTimeRange = {
  id: string;
  scheduleBlockId: string;
  startTime: string;
  endTime: string;
};

export type EquipmentSchedule = {
  id: string;
  equipmentId: string;
  days: ScheduleDay[];
  timeRanges: ScheduleTimeRange[];
};

type EquipmentResponse = Equipment & {
  building: Building & { customer: Customer };
  // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
  equipmentProfile:
    | (xEquipmentProfiles.EquipmentProfile & {
        ctRange: keyof typeof CTRange;
        serialNumber: string;
      })
    | null;
  statusRecord: EquipmentStatusRecord;
  type: DeviceType;
  device: Device & { type: DeviceType };
  modelActive?: boolean;
  modelStatus?: string;
  modelStatusReason?: string;
};

export type EquipmentNoteResponse = EquipmentNote & {
  creator: {
    id: number;
    displayName: string;
    userName: string;
    email: string;
  };
  updater: {
    id: number;
    displayName: string;
    userName: string;
    email: string;
  } | null;
};

export class SsrEquipmentService {
  static async getEquipmentByDeviceId(equipmentId: string) {
    const response = await HttpClient.client
      .get("v3/equipment", {
        searchParams: new URLSearchParams({
          equipmentId,
        }),
      })
      .json();

    return response;
  }

  static async getNotesByEquipmentId(equipmentId: string) {
    const response = await HttpClient.client
      .get(`v3/equipment/${equipmentId}/note`)
      .json<ApiResponse<EquipmentNoteResponse[]>>();

    return response.data;
  }

  static async getAllTagsByEquipmentId(equipmentId: string) {
    const response = await HttpClient.client
      .get(`v3/equipment/${equipmentId}/tags`)
      .json<ApiResponse<EquipmentTag[]>>();

    return response;
  }

  static async getEquipmentById(equipmentId: string) {
    const response = await HttpClient.client
      .get(`v3/equipment/${equipmentId}`)
      .json<ApiResponse<GetEquipmentResponseData>>();

    return response.data;
  }

  static async getEquipmentList(): Promise<EquipmentResponse[]> {
    const response = await HttpClient.client
      .get("v3/equipment")
      .json<ApiResponse<EquipmentResponse[]>>();

    return response.data;
  }

  static async getEquipmentProfileById(equipmentProfileId: string) {
    const response = await HttpClient.client
      .get(`v3/equipment-profile/${equipmentProfileId}`)
      .json<ApiResponse<xEquipmentProfiles.EquipmentProfile>>();

    return response.data;
  }

  static async getEquipmentSchedule(equipmentId: string) {
    const response = await HttpClient.client
      .get(`v3/equipment/${equipmentId}/schedule`)
      .json<ApiResponse<EquipmentSchedule[]>>();

    return response.data;
  }

  static async getThermostatByEquipmentId(params: { equipmentId: string }) {
    const response = await HttpClient.client
      .get(`v3/equipment/${params.equipmentId}/thermostats`)
      .json<ApiResponse<Thermostat>>();

    return response.data;
  }

  static async getThermostatsSchedule(equipmentId: string) {
    const response = await HttpClient.client
      .get(`v3/equipment/${equipmentId}/thermostats/schedules`)
      .json<ApiResponse<ThermostatSchedule[]>>();

    return response.data;
  }
}

export class SsrTelemetryService {
  static async getTelemetryWithQuery(query: string) {
    const response = await HttpClient.client
      .post("v3/telemetry/query", {
        json: { query },
      })
      .json<ApiResponse<TSDB.TelemetryRecord[]>>();

    return response.data;
  }

  static async getTelemetryForGauges(params: {
    equipmentId: string;
    selectedCircuit?: number;
  }) {
    const searchParams = new URLSearchParams();

    searchParams.append("equipmentId", params.equipmentId);

    if (params.selectedCircuit) {
      searchParams.append("selectedCircuit", params.selectedCircuit.toString());
    }

    const response = await HttpClient.client
      .get("v3/telemetry/gauges", {
        searchParams,
      })
      .json<ApiResponse<TSDB.TelemetryRecord>>();

    return response.data;
  }
}
