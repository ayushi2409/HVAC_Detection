import {
  ChartMapping,
  ChartMeasures,
  TSDB,
  TelemetryCalculatedCallData,
  TelemetryCalculatedValues,
  TelemetryData,
  TelemetryTargetCalculatedValues,
} from "@nclarityai/contracts";

import { privateAxios } from "@/config/axios";
import { WebHttpClient } from "@/core/services/service";
import { ApiResponse } from "@/core/types";

export type RawTelemetry = TelemetryData &
  TelemetryCalculatedValues &
  TelemetryTargetCalculatedValues &
  TelemetryCalculatedCallData;

export type ChartMeasuresResponse<T extends boolean = true> = T extends true
  ? ChartMapping[keyof ChartMapping][]
  : ChartMapping;

export default class ChartsService extends WebHttpClient {
  static async getChartMeasures<T extends boolean = true>(
    params: { sorted: boolean } = { sorted: true },
  ) {
    const response = await WebHttpClient.client
      .get(`v3/charts/measures`, {
        searchParams: {
          sorted: params.sorted ? "1" : "0",
        },
      })
      .json<ApiResponse<ChartMeasuresResponse<T>>>();

    return response.data;
  }

  static async getTelemetry(params: {
    equipmentId: string;
    lastCall: boolean;
    range: string;
    measures?: ChartMeasures[];
  }) {
    const response = await privateAxios.get<ApiResponse<RawTelemetry>>(
      "/v3/telemetry",
      {
        params,
      },
    );

    return response.data.data;
  }
}

export class TelemetryService extends WebHttpClient {
  static async getTelemetryById(
    params: {
      telemetryId: string;
      timeReference: string;
    },
    options?: {
      signal?: AbortSignal;
    },
  ) {
    const searchParams = new URLSearchParams();

    searchParams.append("timeReference", params.timeReference);

    const response = await WebHttpClient.client
      .get(`v3/telemetry/${params.telemetryId}`, {
        searchParams,
        signal: options?.signal,
      })
      .json<ApiResponse<TSDB.QlTelemetryRecord>>();

    return response.data;
  }

  static async getTelemetryWithQuery<
    T extends TSDB.TelemetryRecord = TSDB.TelemetryRecord & {
      spaceTemp: number;
    },
  >(query: string) {
    const response = await WebHttpClient.client
      .post("v3/telemetry/query", {
        json: { query },
      })
      .json<ApiResponse<T[]>>();

    return response.data;
  }

  static async getTelemetryForGauges(params: {
    equipmentId: string;
    selectedCircuit?: number;
    from?: string;
    to?: string;
  }) {
    const searchParams = new URLSearchParams();

    searchParams.append("equipmentId", params.equipmentId);
    if (params.selectedCircuit) {
      searchParams.append("selectedCircuit", params.selectedCircuit.toString());
    }
    if (params.from) {
      searchParams.append("from", params.from);
    }
    if (params.to) {
      searchParams.append("to", params.to);
    }

    const response = await WebHttpClient.client
      .get("v3/telemetry/gauges", {
        searchParams,
      })
      .json<ApiResponse<TSDB.TelemetryRecord>>();

    return response.data;
  }
}
