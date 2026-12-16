import { buildCursorSearchParams } from "@nclarity/shared";
import {
  Building,
  CompositeRule,
  Customer,
  Device,
  DeviceType,
  Equipment,
  EquipmentNote,
  EquipmentProfile,
  EquipmentStatusRecord,
  WeekDay,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { AxiosResponse } from "axios";

import type { EquipmentNoteResponse } from "@/app/(private)/equipment/_core/service.ssr";
import { EquipmentAddFormPrerequisites } from "@/app/(private)/equipment/add/_core/types";
import { WebHttpClient } from "@/core/services/service";
import { privateAxios } from "../../../../config/axios";
import { ApiResponse, EquipmentTag } from "../../../../core/types";
import type {
  GetEquipmentServerSideParams,
  GetEquipmentServerSideResponse,
} from "./types";

export type Tag = {
  id: string;
  category: TagCategory;
  description: string;
  corporateId: number;
  equipment: string[];
  updatedAt: Date;
  createdAt: Date;
};

export enum TagCategory {
  Accessories = "Accessories",
  Location = "Location",
  AreaServed = "AreaServed",
}

export const CTRange = {
  ZeroToOneHundredAmps: "ZeroToOneHundredAmps",
  ZeroToThreeHundredAmps: "ZeroToThreeHundredAmps",
  ZeroToOneThousandAmps: "ZeroToOneThousandAmps",
} as const;

// Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
export type GetAllEquipmentResponseData = Equipment & {
  building: Building & { customer: Customer };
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
export type GetAllEquipmentResponse = ApiResponse<
  GetAllEquipmentResponseData[]
>;

export type CreatedEquipment = Equipment & {
  documentId: string;
  building: Building & {
    customer: Customer;
  };
  configData: EquipmentProfile;
};
export type CreatedEquipmentResponse = ApiResponse<CreatedEquipment>;

export type GetEquipmentResponseData = Equipment & {
  building: Building & {
    customer: Customer;
  };
  device?: Device;
  insights: {
    insightRule: CompositeRule;
    equipmentId: string;
    isActive: boolean;
  }[];
  profile: xEquipmentProfiles.EquipmentProfile & {
    ctRange: keyof typeof CTRange;
    serialNumber: string;
  };
  trainedModel?: boolean;
  modelActive?: boolean;
  modelStatus?: string;
  modelStatusReason?: string;
};
export type GetEquipmentResponse = ApiResponse<GetEquipmentResponseData>;

export type GetTagsByPulseResponse = ApiResponse<EquipmentTag[]>;

export type GetEquipmentPhotosData = {
  name: string;
  displayUrl: string;
  objectReplicationMetada: string;
  metadata: {
    fileid: string;
    originalname: string;
  };
};
export type GetEquipmentPhotosResponse = ApiResponse<GetEquipmentPhotosData[]>;

export type GetTagsByAccountResponse = ApiResponse<Tag[]>;

export type CreateTagPayload<T extends TagCategory> = {
  category: T;
  description: string;
  equipmentIds: Array<string>;
};

export type CreateTagResponse<T extends TagCategory> = ApiResponse<
  CreateTagPayload<T>[]
>;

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

type TimeRange = {
  startTime: string;
  endTime: string;
};

type Schedule = {
  days: WeekDay[];
  timeRanges: TimeRange[];
};

export type CreateEquipmentSchedulePayload = {
  equipmentId: string;
  schedules: Schedule[];
};

export type Thermostat = {
  id: string;
  serialNumber: string;
  name: string;
  isMaster: boolean;
  pelicanSiteId: string;
};

export type ThermostatSchedule = {
  serialNo: string;
  dayOfWeek: string;
  startTime: string;
  system: string;
  heatSetting: number;
  coolSetting: number;
  fan: string;
};

export default class EquipmentService {
  static async deleteEquipment(equipmentId: string): Promise<Equipment> {
    const response = await WebHttpClient.client
      .delete(`v3/equipment/${equipmentId}`)
      .json<ApiResponse<Equipment>>();

    return response.data;
  }

  static async getAllEquipmentForUser(version?: string) {
    const searchParams = new URLSearchParams();

    if (version) {
      searchParams.append("version", version);
    }

    const response = await WebHttpClient.client
      .get("v3/equipment", {
        searchParams,
      })
      .json<GetAllEquipmentResponse>();

    return response;
  }

  static async getAllEquipmentServerSide(
    params: GetEquipmentServerSideParams,
  ): Promise<GetEquipmentServerSideResponse> {
    const searchParams = buildCursorSearchParams(params);

    if (params.expand?.length) {
      searchParams.push(["expand", params.expand.join(",")]);
    }

    if (params.filters) {
      for (const [field, value] of Object.entries(params.filters)) {
        if (Array.isArray(value)) {
          for (const item of value) {
            searchParams.push([`filters[${field}][]`, item]);
          }
        } else if (value) {
          searchParams.push([`filters[${field}]`, value]);
        }
      }
    }

    const response = await WebHttpClient.client
      .get("v3/equipment", { searchParams })
      .json<GetEquipmentServerSideResponse>();

    return response;
  }

  static async getAllEquipmentPaginatedForUser(
    take: number,
    cursor?: string,
  ): Promise<GetAllEquipmentResponse> {
    const response = await privateAxios.get<
      GetAllEquipmentResponse,
      AxiosResponse<GetAllEquipmentResponse>
    >("/v3/equipment", {
      params: {
        take,
        cursor,
      },
    });

    return response.data;
  }

  static async enableInsightsModel(params: {
    deviceId: string;
    enableModel: boolean;
  }): Promise<void> {
    await WebHttpClient.client
      .post("v3/aifaults/enable-model", {
        json: {
          deviceId: params.deviceId,
          enableModel: params.enableModel,
        },
      })
      .json<ApiResponse<unknown>>();
  }

  static async createEquipment(
    payload: EquipmentAddFormPrerequisites,
  ): Promise<CreatedEquipmentResponse> {
    const response = await WebHttpClient.client
      .post("v3/equipment", {
        json: {
          ...payload,
        },
      })
      .json<CreatedEquipmentResponse>();

    return response;
  }

  static async updateEquipment(payload: Partial<Equipment> & { id: string }) {
    const response = await WebHttpClient.client
      .put(`v3/equipment/${payload.id}`, {
        json: {
          ...payload,
        },
      })
      .json<ApiResponse<Equipment & { device?: Device; building: Building }>>();

    return response.data;
  }

  static async getEquipmentById(
    equipmentId: string,
    version?: string,
  ): Promise<GetEquipmentResponseData> {
    const searchParams = new URLSearchParams();

    if (version) {
      searchParams.append("version", version);
    }

    const response = await WebHttpClient.client
      .get(`v3/equipment/${equipmentId}`, {
        searchParams,
      })
      .json<GetEquipmentResponse>();

    return response.data;
  }

  static async getEquipmentByPulseId(
    pulseId: string,
  ): Promise<GetEquipmentResponseData> {
    const response = await privateAxios.get<GetEquipmentResponse>(
      `/v3/equipment`,
      {
        params: {
          pulseId,
        },
      },
    );

    return response.data.data;
  }

  static async getTagsByAccount() {
    const response = await WebHttpClient.client
      .get("v3/equipment/tags")
      .json<GetTagsByAccountResponse>();

    return response;
  }

  static async createTag<T extends TagCategory>(
    tagPayload: CreateTagPayload<T>,
  ) {
    const response = await WebHttpClient.client
      .post("v3/equipment/tags", {
        json: tagPayload,
      })
      .json<ApiResponse<Tag>>();

    return response.data;
  }

  static async deleteTag(tagId: string, equipmentId: string) {
    const searchParams = new URLSearchParams();

    searchParams.append("equipmentId", equipmentId);

    const response = await WebHttpClient.client
      .delete(`v3/equipment/tags/${tagId}`, {
        searchParams,
      })
      .json<ApiResponse<EquipmentTag>>();

    return response.data;
  }

  static async unassignTag(tagId: string, equipmentId: string) {
    const searchParams = new URLSearchParams();

    searchParams.append("tagId", tagId);
    searchParams.append("equipmentId", equipmentId);

    const response = await WebHttpClient.client
      .patch(`v3/equipment/tags/unassign`, {
        searchParams,
      })
      .json<ApiResponse<Tag>>();

    return response.data;
  }

  static async getAllTagsByEquipmentId(params: { equipmentId: string }) {
    const response = await WebHttpClient.client
      .get(`v3/equipment/tags`, {
        searchParams: { equipmentId: params.equipmentId },
      })
      .json<ApiResponse<Tag[]>>();

    return response.data;
  }

  static async uploadEquipmentPhotos(params: {
    equipmentId: string;
    files: FileList;
  }): Promise<string> {
    const formData = new FormData();

    for (let i = 0; i < params.files.length; i++) {
      formData.append("equipmentPhotos", params.files[i]);
    }

    const response = await privateAxios.post<ApiResponse<string>>(
      `/v3/equipment/${params.equipmentId}/photos`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return response.data.data;
  }

  static async getEquipmentPhotos(
    equipmentId: string,
  ): Promise<GetEquipmentPhotosData[]> {
    const response = await privateAxios.get<GetEquipmentPhotosResponse>(
      `/v3/equipment/${equipmentId}/photos`,
    );

    return response.data.data;
  }

  static async deleteEquipmentPhoto(params: {
    equipmentId: string;
    photoId: string;
  }): Promise<void> {
    await privateAxios.delete<void>(
      `/v3/equipment/${params.equipmentId}/photos/${params.photoId}`,
    );
  }

  static async getNotesByEquipmentId(equipmentId: string) {
    const response = await WebHttpClient.client
      .get(`v3/equipment/${equipmentId}/note`)
      .json<ApiResponse<EquipmentNoteResponse[]>>();

    return response.data;
  }

  static async createNote(params: {
    equipmentId: string;
    payload: Partial<EquipmentNote>;
  }) {
    const response = await WebHttpClient.client
      .post(`v3/equipment/${params.equipmentId}/note`, {
        json: {
          ...params.payload,
        },
      })
      .json<ApiResponse<EquipmentNoteResponse>>();

    return response.data;
  }

  static async updateNote(params: {
    equipmentId: string;
    noteId: string;
    payload: Partial<EquipmentNote>;
  }) {
    const response = await WebHttpClient.client
      .patch(`v3/equipment/${params.equipmentId}/note/${params.noteId}`, {
        json: {
          ...params.payload,
        },
      })
      .json<ApiResponse<EquipmentNoteResponse>>();

    return response.data;
  }

  static async deleteNote(params: { equipmentId: string; noteId: string }) {
    const response = await WebHttpClient.client
      .delete(`v3/equipment/${params.equipmentId}/note/${params.noteId}`)
      .json<ApiResponse<EquipmentNote>>();

    return response;
  }

  static async createEquipmentSchedule(params: {
    equipmentId: string;
    payload: CreateEquipmentSchedulePayload;
  }) {
    const response = await WebHttpClient.client
      .post(`v3/equipment/${params.equipmentId}/schedule`, {
        json: {
          ...params.payload,
        },
      })
      .json<ApiResponse<EquipmentSchedule[]>>();

    return response.data;
  }

  static async deleteEquipmentSchedule(params: {
    equipmentId: string;
    scheduleId: string;
  }) {
    const response = await WebHttpClient.client
      .delete(
        `v3/equipment/${params.equipmentId}/schedule/${params.scheduleId}`,
      )
      .json<ApiResponse<EquipmentSchedule>>();

    return response.data;
  }

  static async deleteEquipmentScheduleItem(params: {
    equipmentId: string;
    itemId: string; //this is the id of the day or time range
    type: "day" | "time-range";
  }) {
    const searchParams = new URLSearchParams();

    searchParams.append("itemId", params.itemId);
    searchParams.append("type", params.type);

    const response = await WebHttpClient.client
      .delete(`v3/equipment/${params.equipmentId}/schedule`, {
        searchParams,
      })
      .json<ApiResponse<EquipmentSchedule>>();

    return response.data;
  }

  static async getEquipmentSchedule(params: { equipmentId: string }) {
    const response = await WebHttpClient.client
      .get(`v3/equipment/${params.equipmentId}/schedule`)
      .json<ApiResponse<EquipmentSchedule[]>>();

    return response.data;
  }

  static async updateEquipmentSchedule(params: {
    equipmentId: string;
    payload: Partial<EquipmentSchedule>;
  }) {
    const response = await WebHttpClient.client
      .patch(`v3/equipment/${params.equipmentId}/schedule`, {
        json: params.payload,
      })
      .json<ApiResponse<EquipmentSchedule[]>>();

    return response.data;
  }

  static async linkThermostatToEquipment(params: {
    equipmentId: string;
    payload: {
      serialNumber: string;
      name: string;
      isMaster: boolean;
      pelicanSiteId: string;
    };
  }) {
    const response = await WebHttpClient.client
      .post(`v3/equipment/${params.equipmentId}/thermostats`, {
        json: params.payload,
        //The timeout is set to 2 minutes because the thermostat linking process is fetching the information to infer the thermostat's schedule.
        timeout: 120000,
      })
      .json<ApiResponse<Thermostat>>();

    return response.data;
  }

  static async getThermostatByEquipmentId(params: { equipmentId: string }) {
    const response = await WebHttpClient.client
      .get(`v3/equipment/${params.equipmentId}/thermostats`)
      .json<ApiResponse<Thermostat>>();

    return response.data;
  }

  static async getThermostatsSchedule(equipmentId: string) {
    const response = await WebHttpClient.client
      .get(`v3/equipment/${equipmentId}/thermostats/schedules`)
      .json<ApiResponse<ThermostatSchedule[]>>();

    return response.data;
  }
}
