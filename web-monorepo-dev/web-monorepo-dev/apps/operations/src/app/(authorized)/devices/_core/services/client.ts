import type {
  Building,
  Corporate,
  Customer,
  Device,
  DeviceMeta,
  DeviceStatus,
  DeviceType,
  Equipment,
  EquipmentProfile,
  User,
} from "@nclarityai/contracts";

import { EquipmentFilterParams } from "@/app/(authorized)/devices/_core/queries/useGetAllEquipment";
import { HttpClient } from "@/core/services/client";
import { ApiResponse, PaginationQueryParams } from "@/core/types";

export type DeviceEventType =
  | "Reboot"
  | "FirmwareUpdate"
  | "ConfigSync"
  | "Alert"
  | "Online"
  | "Offline"
  | "NetworkChange"
  | "Error"
  | "Discovered";

export type DeviceEventSeverity = "Info" | "Warning" | "Error" | "Critical";

export type DeviceEventSource = "System" | "User" | "IoTHub";

export type GetAllEquipmentResponseData = {
  equipment: (Equipment & {
    building: Building & {
      customer: Customer & {
        corporate: Corporate & {
          users: User[];
        };
      };
    };
    type: DeviceType;
  })[];
};
export type GetAllEquipmentResponse = ApiResponse<GetAllEquipmentResponseData>;

export type DeviceStatusInfo = {
  status: string;
  lastRead: string | null;
  localIp: string | null;
  firmwareVersion: string | null;
  signalStrength: number | null;
  mac: string | null;
};

export type GetAllDeviceResponseData = Device & {
  type: DeviceType;
  equipment: Equipment;
  corporate: Corporate;
  mainUser: User;
  attachedDevices: Device[];
  building?: string | null;
  deviceStatus?: DeviceStatusInfo | null;
};
export type GetAllDeviceResponse = ApiResponse<GetAllDeviceResponseData[]>;

export type PulsesPaginationQueryParams =
  PaginationQueryParams<GetAllEquipmentResponse>;

export type EditPulseResponseData = Equipment & {
  building: Building & {
    customer: Customer & {
      corporate: Corporate;
    };
  };
};

export type EditPulseResponse = ApiResponse<EditPulseResponseData>;

export type DeletePulseResponseData = {
  usersAffected: string[];
  configData: EquipmentProfile;
};

export type DeletePulseResponse = ApiResponse<DeletePulseResponseData>;

export type IotcDevice = {
  credentials: {
    idScope: string;
    symmetricKey: {
      primaryKey: string;
      secondaryKey: string;
    };
  };
  displayName: string;
  template: string;
};

export type CreateDeviceVariables = {
  deviceId: string;
  devices?: string[];
  isGateway?: boolean;
  corporateId: number;
  typeId: string;
  meta?: DeviceMeta;
};

export type DeviceCredentials = {
  idScope: string;
  symmetricKey: {
    primaryKey: string;
    secondaryKey: string;
  };
};

export type BulkMoveDeviceVariables = {
  corporateId: number;
  deviceIds: string[];
  dryRun: boolean;
};

export type BulkMoveDeviceStatus = "unchanged" | "skipped" | "moved";

export type BulkMoveDeviceResult = {
  deviceId: string;
  status: BulkMoveDeviceStatus;
  corporateId: number;
  reason?: string;
  previousCorporateId?: number | null;
};

export type BulkMoveDeviceResponse = ApiResponse<BulkMoveDeviceResult[]>;

export type DeviceWithEquipment = Device & {
  type: DeviceType;
  equipment: Equipment & {
    building: Building & {
      customer: Customer & {
        corporate: Corporate;
      };
    };
    type: DeviceType;
  };
};

export default class EquipmentService extends HttpClient {
  static async getAllEquipment(
    filters?: EquipmentFilterParams,
  ): Promise<GetAllEquipmentResponseData> {
    const searchParams = new URLSearchParams();

    if (filters && filters.excludes) {
      searchParams.append("excludes", filters.excludes.join(","));
    }

    const response = await EquipmentService.client
      .get("v3/equipment/all", {
        searchParams,
      })
      .json<GetAllEquipmentResponse>();

    return response.data;
  }

  static async deleteEquipment(equipmentId: string) {
    const response = await EquipmentService.client
      .delete(`v3/equipment/${equipmentId}`)
      .json<ApiResponse<DeletePulseResponseData>>();

    return response.data;
  }
}

export class UnassignedPulsesService extends HttpClient {
  static async getAllEquipment() {
    const response = await UnassignedPulsesService.client
      .get("v3/equipment")
      .json<ApiResponse>();

    return response.data;
  }

  static async deleteUnassignedPulse(unassignedPulseId: string) {
    const response = await UnassignedPulsesService.client
      .delete(`v3/unassigned-pulses/${unassignedPulseId}`)
      .json<ApiResponse>();

    return response.data;
  }
}

export type BulkDeleteDeviceResult = {
  deviceId: string;
  status: "deleted" | "skipped" | "failed";
  reason?: string;
};

export type BulkDeleteDevicesResponseData = {
  results: BulkDeleteDeviceResult[];
  summary: { total: number; deleted: number; skipped: number; failed: number };
};

export type PaginatedDeviceParams = {
  startRow: number;
  endRow: number;
  sortModel?: { colId: string; sort: "asc" | "desc" }[];
  filterModel?: Record<string, unknown>;
  search?: string;
};

export type PaginatedDeviceResponse = ApiResponse<
  GetAllDeviceResponseData[]
> & {
  lastRow: number;
};

export type StaticNetworkPayload = {
  mode: "static";
  ip: string;
  subnet: string;
  gateway: string;
  dns: string;
};

export type DhcpNetworkPayload = { mode: "dhcp" };

export type UpdateNetworkActionPayload =
  | StaticNetworkPayload
  | DhcpNetworkPayload;

export type UpdateFirmwareActionPayload = {
  targetVersion: string;
  provider: string;
  name: string;
  deviceGroupId: string;
};

// Prefix-matched server-side against an allowlist (arguments after the
// prefix are permitted, e.g. "search logs security"), so this stays a plain
// string rather than a literal union — kept here for reference:
// help, info, meter, inputs, circuits, ipconfig, ifconfig, view logs,
// search logs, cpu, time, pool, events, listeners, reboot, dir, ls, dig,
// alloc, download.
export type ShellActionPayload = { command: string };

export type RebootActionRequest = { actionType: "reboot" };

export type SyncConfigActionPayload = {
  config?: {
    circuit?: number;
    ntcType?: number;
    power?: {
      phase?: number;
      voltage?: number;
      frequency?: number;
    };
    iotSendInterval?: number;
    liveData?: number;
  };
  relays?: {
    ch1?: number;
    ch2?: number;
  };
};

export type SyncConfigActionRequest = {
  actionType: "syncConfig";
  payload: SyncConfigActionPayload;
};

export type UpdateNetworkActionRequest = {
  actionType: "updateNetwork";
  payload: UpdateNetworkActionPayload;
};

export type UpdateFirmwareActionRequest = {
  actionType: "updateFirmware";
  payload: UpdateFirmwareActionPayload;
};

export type ShellActionRequest = {
  actionType: "shell";
  payload: ShellActionPayload;
};

export type DeviceActionRequest =
  | RebootActionRequest
  | SyncConfigActionRequest
  | UpdateNetworkActionRequest
  | UpdateFirmwareActionRequest
  | ShellActionRequest;

// `ipconfig` (the only shell command currently implemented by the device/
// emulator) replies with an array of "key: value" lines — see
// useNetworkConfigQuery's parseNetworkConfigLines. Other actionTypes don't
// have a settled response shape from the device yet, so they stay `unknown`.
export type DeviceActionResponseMap = {
  reboot: unknown;
  syncConfig: unknown;
  updateNetwork: unknown;
  updateFirmware: unknown;
  shell: string[];
};

export type DeviceActionResult<
  TActionType extends DeviceActionRequest["actionType"] = DeviceActionRequest["actionType"],
> = {
  actionId: string;
  actionType: TActionType;
  status: "Pending" | "InProgress" | "Completed" | "Failed";
  createdAt: string;
  completedAt?: string | null;
  deviceResponse?: DeviceActionResponseMap[TActionType];
  error?: string;
  errorCode?: string;
};

export type DeviceEvent = {
  id: string;
  type: DeviceEventType;
  severity: DeviceEventSeverity;
  title: string;
  details: string | null;
  source: DeviceEventSource;
  metadata: unknown;
  createdAt: string;
};

export type ListDeviceEventsResponseData = {
  total: number;
  events: DeviceEvent[];
  pagination?: {
    nextCursor: string | null;
    take?: number;
  };
};

export type ListDeviceEventsParams = {
  type?: DeviceEventType;
  severity?: DeviceEventSeverity;
  take?: number;
  cursor?: string;
};

export type RawTelemetryPlatform = "iotHub" | "iotCentral";

export type RawTelemetryMessageType = "report" | "live" | "legacy" | "unknown";

export type RawTelemetrySource = "device" | "gateway";

export type RawTelemetryParseStatus = "parsed" | "unparsed";

export type RawTelemetryEnvelope = {
  applicationId?: string;
  templateId?: string;
  enqueuedTime?: string;
  messageSource?: string;
  schema?: string;
  component?: string;
  enrichments?: Record<string, unknown>;
  [key: string]: unknown;
};

export type RawTelemetryRow = {
  id: string;
  receivedAt: string;
  deviceTimestamp: string | null;
  deviceTimestampEnd: string | null;
  platform: RawTelemetryPlatform;
  messageType: RawTelemetryMessageType;
  source: RawTelemetrySource;
  gatewayDeviceId: string | null;
  sliceKey: string | null;
  parseStatus: RawTelemetryParseStatus;
  sizeBytes: number;
  payloadText: string;
  payloadIsReserialized: boolean;
  envelope: RawTelemetryEnvelope | null;
  flags: string[];
};

export type RawTelemetryGap = {
  start: string;
  end: string;
  reason: string;
};

export type RawTelemetryMeta = {
  timezone: string | null;
  historyStartsAt: string;
  retentionDays: number;
  latestReceivedAt: string | null;
  window: { from: string; to: string };
  gaps: RawTelemetryGap[];
};

export type RawTelemetryPagination = {
  nextCursor: string | null;
  hasMore: boolean;
  limit: number;
};

export type RawTelemetryPage = {
  rows: RawTelemetryRow[];
  pagination: RawTelemetryPagination;
  meta: RawTelemetryMeta;
};

export type ListRawTelemetryParams = {
  from?: string;
  to?: string;
  limit?: number;
  cursor?: string;
};

type RawTelemetryHistoryResponse = ApiResponse<RawTelemetryRow[]> & {
  pagination: RawTelemetryPagination;
  meta: RawTelemetryMeta;
};

export class DeviceService extends HttpClient {
  static async getAllDevices(): Promise<GetAllDeviceResponseData[]> {
    const response = await DeviceService.client
      .get("v3/device/all")
      .json<GetAllDeviceResponse>();

    return response.data;
  }

  static async getAllDevicesPaginated(
    params: PaginatedDeviceParams,
  ): Promise<{ data: GetAllDeviceResponseData[]; lastRow: number }> {
    const searchParams = new URLSearchParams({
      startRow: params.startRow.toString(),
      endRow: params.endRow.toString(),
    });

    if (params.sortModel && params.sortModel.length > 0) {
      searchParams.set("sortModel", JSON.stringify(params.sortModel));
    }

    if (params.filterModel && Object.keys(params.filterModel).length > 0) {
      searchParams.set("filterModel", JSON.stringify(params.filterModel));
    }

    if (params.search) {
      searchParams.set("search", params.search);
    }

    const response = await DeviceService.client
      .get("v3/device/all", { searchParams })
      .json<PaginatedDeviceResponse>();

    return { data: response.data, lastRow: response.lastRow };
  }

  static async createOne(data: CreateDeviceVariables) {
    const response = await DeviceService.client
      .post("v3/device", {
        json: data,
      })
      .json<ApiResponse<Device & { iotcDevice?: IotcDevice }>>();

    return response.data;
  }

  static async deleteDevice(deviceId: string) {
    const response = await UnassignedPulsesService.client
      .delete(`v3/device/${deviceId}`)
      .json<ApiResponse<Device[]>>();

    return response.data;
  }

  static async bulkDeleteDevices(deviceIds: string[]) {
    const response = await DeviceService.client
      .post("v3/device/bulk/delete", { json: { deviceIds, confirm: true } })
      .json<ApiResponse<BulkDeleteDevicesResponseData>>();

    return response.data;
  }

  static async getDeviceStatus(deviceId: string): Promise<{
    status: DeviceStatus;
    lastRead: string | null;
    localIp: string | null;
    firmwareVersion: string | null;
    signalStrength: number | null;
    mac: string | null;
  } | null> {
    const response = await HttpClient.client
      .get(`v3/device/${deviceId}/status`)
      .json<
        ApiResponse<{
          status: DeviceStatus;
          lastRead: string | null;
          localIp: string | null;
          firmwareVersion: string | null;
          signalStrength: number | null;
          mac: string | null;
        } | null>
      >();

    return response.data;
  }

  static async getDevicesByCorporateId(
    corporateId: number,
    filters: {
      typeId?: string;
      /**
       * -1: all devices, including gateways,
       * 0: all devices that are not gateways,
       * 1: all devices that are gateways only
       */
      isGateway?: "-1" | "0" | "1";
      /*
       * undefined: no filtering based on the gatewayId
       * 0: all devices based on the isGateway filter and that are not assigned to a gateway
       * string: all devices based on the isGateway filter and that are assigned to the gateway with the given id
       */
      gatewayId?: string | "0";
    },
  ) {
    const searchParams = new URLSearchParams({
      isGateway: filters.isGateway ? filters.isGateway : "0",
      corporateId: corporateId.toString(),
    });

    if (filters.gatewayId) {
      searchParams.append("gatewayId", filters.gatewayId);
    }

    if (filters.typeId) {
      searchParams.append("typeId", filters.typeId);
    }

    const response = await HttpClient.client
      .get("v3/device", {
        searchParams,
      })
      .json<ApiResponse<Device[]>>();

    return response.data;
  }

  static async validateGwInternalId(params: {
    gatewayId: string;
    gatewayInternalId: string;
  }) {
    const response = await HttpClient.client
      .post(`v3/device/vigwid`, {
        json: {
          gatewayId: params.gatewayId,
          gwInternalId: params.gatewayInternalId,
        },
      })
      .json<
        ApiResponse<{
          gatewayId: string;
          gwInternalId: string;
          result: boolean;
        }>
      >();

    return response.data;
  }

  static async getDeviceById(params: {
    deviceId: string;
  }): Promise<Device | null> {
    const response = await HttpClient.client
      .get(`v3/device/${params.deviceId}`)
      .json<ApiResponse<Device>>();

    return response.data ?? null;
  }

  static async getDeviceByDeviceFriendlyId(params: {
    deviceFriendlyId: string;
  }): Promise<DeviceWithEquipment | null> {
    const response = await HttpClient.client
      .get(`v3/device/${params.deviceFriendlyId}`)
      .json<ApiResponse<DeviceWithEquipment>>();

    return response.data ?? null;
  }

  static async getDeviceCredentials(deviceId: string) {
    const response = await HttpClient.client
      .get(`v3/device/${deviceId}/credentials`)
      .json<ApiResponse<DeviceCredentials>>();

    return response.data;
  }

  static async bulkMove(
    data: BulkMoveDeviceVariables,
  ): Promise<BulkMoveDeviceResult[]> {
    const response = await HttpClient.client
      .post("v3/device/bulk/move", {
        json: data,
      })
      .json<BulkMoveDeviceResponse>();

    return response.data;
  }

  static async updateDeviceType(deviceId: string, typeId: string) {
    const response = await HttpClient.client
      .patch(`v3/device/${deviceId}/type`, {
        json: { deviceId, typeId },
      })
      .json<ApiResponse<Device>>();

    return response.data;
  }

  // Not wired up to any UI yet — implemented ahead of the Network Settings
  // form's submit handler being connected.
  //
  // Backend matches this route's param against the `deviceId` column
  // (the friendly id, e.g. "P52166") — NOT the `id` UUID primary key
  // (execute-action/useCase.ts: `device.findFirstOrThrow({ where: { deviceId } })`).
  // Pass `device.deviceId`, never `device.id`.
  static async executeAction<TAction extends DeviceActionRequest>(
    deviceFriendlyId: string,
    action: TAction,
  ): Promise<DeviceActionResult<TAction["actionType"]>> {
    const response = await HttpClient.client
      .post(`v3/device/${deviceFriendlyId}/actions`, {
        json: action,
      })
      .json<ApiResponse<DeviceActionResult<TAction["actionType"]>>>();

    return response.data;
  }

  static async listDeviceEvents(
    deviceFriendlyId: string,
    params?: ListDeviceEventsParams,
  ): Promise<ListDeviceEventsResponseData> {
    const searchParams = new URLSearchParams();

    if (params?.type) searchParams.set("type", params.type);
    if (params?.severity) searchParams.set("severity", params.severity);
    if (params?.take) searchParams.set("take", params.take.toString());
    if (params?.cursor) searchParams.set("cursor", params.cursor);

    const response = await HttpClient.client
      .get(`v3/device/${deviceFriendlyId}/events`, { searchParams })
      .json<ApiResponse<ListDeviceEventsResponseData>>();

    return response.data;
  }

  static async listRawTelemetry(
    deviceFriendlyId: string,
    params?: ListRawTelemetryParams,
  ): Promise<RawTelemetryPage> {
    const searchParams = new URLSearchParams();

    if (params?.from) searchParams.set("from", params.from);
    if (params?.to) searchParams.set("to", params.to);
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.cursor) searchParams.set("cursor", params.cursor);

    const response = await HttpClient.client
      .get(`v3/device/${deviceFriendlyId}/raw-telemetry`, { searchParams })
      .json<RawTelemetryHistoryResponse>();

    return {
      rows: response.data,
      pagination: response.pagination,
      meta: response.meta,
    };
  }
}
