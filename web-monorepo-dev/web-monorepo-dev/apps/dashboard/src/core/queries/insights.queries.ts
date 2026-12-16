// import { AxiosError } from "axios";
// import { QueryClient, useQuery, UseQueryOptions } from "react-query";
// import { defer, LoaderFunction } from "react-router-dom";

// import { insightsKeys } from "../factories/queryKeys.factory";
// import {
//   GetInsightsByPulsesResponse,
//   GetInsightsByPulsesResponseData,
// } from "../services/insights.service";
// import { ApiResponse } from "../types";

// export function getAllInsightsByPulsesLoader(
//   queryClient: QueryClient,
//   pulseIds: string[],
// ): LoaderFunction {
//   return () => {
//     const queryKey = insightsKeys.byPulses(pulseIds);

//     const query = {
//       queryFn: () => InsightsService.getInsightsByPulses(pulseIds),
//       queryKey,
//     };

//     const queryData = queryClient.getQueryData(queryKey);

//     if (!queryData) {
//       return defer({
//         insightsByPulsesData: Promise.resolve(queryData),
//       });
//     }

//     const response = queryClient.fetchQuery(query);

//     return defer({
//       insightsByPulsesData: response,
//     });
//   };
// }

// export function useGetAllInsightsByPulses(
//   pulseIds: string[],
//   optionsParam?: UseQueryOptions<
//     GetInsightsByPulsesResponse,
//     AxiosError,
//     ApiResponse<GetInsightsByPulsesResponseData[]>
//   >,
// ) {
//   const queryKey = insightsKeys.byPulses(pulseIds);
//   const { enabled = true } = optionsParam || {};

//   return useQuery<
//     GetInsightsByPulsesResponse,
//     AxiosError,
//     ApiResponse<GetInsightsByPulsesResponseData[]>
//   >({
//     ...optionsParam,
//     queryKey,
//     queryFn: () => InsightsService.getInsightsByPulses(pulseIds),
//     enabled,
//   });
// }

export {};
