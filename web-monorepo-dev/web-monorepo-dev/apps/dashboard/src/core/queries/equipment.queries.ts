import {
  UseInfiniteQueryOptions,
  UseQueryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import type { GetServerSideProps } from "next";

import EquipmentService, {
  GetAllEquipmentResponse,
  GetEquipmentPhotosData,
  GetEquipmentResponseData,
} from "@/app/(private)/equipment/_core/service.client";
import queryClient from "@/config/queryClient";
import { equipmentKeys } from "../factories/queryKeys.factory";

export function useGetAllEquipmentQuery(
  options?: UseQueryOptions<
    GetAllEquipmentResponse,
    AxiosError,
    GetAllEquipmentResponse
  >,
) {
  const queryKey = equipmentKeys.list;

  return useQuery<GetAllEquipmentResponse, AxiosError, GetAllEquipmentResponse>(
    {
      ...options,
      onSuccess: options?.onSuccess,
      queryFn: () => EquipmentService.getAllEquipmentForUser(),
      queryKey: [...queryKey],
      retry: false,
      refetchOnWindowFocus: false,
    },
  );
}

export function useGetAllEquipmentPaginatedForUserQuery(
  take: number,
  cursor?: string,
  options?: UseInfiniteQueryOptions<
    GetAllEquipmentResponse,
    AxiosError,
    GetAllEquipmentResponse
  >,
) {
  return useInfiniteQuery<
    GetAllEquipmentResponse,
    AxiosError,
    GetAllEquipmentResponse
  >(
    equipmentKeys.paginate(take, cursor),
    ({ pageParam }) =>
      EquipmentService.getAllEquipmentPaginatedForUser(take, pageParam),
    {
      ...options,
      onSuccess: options?.onSuccess,
      getNextPageParam: (lastPage) => lastPage.pagination?.nextCursor,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
    },
  );
}

// export function getAllEquipmentLoader(): LoaderFunction {
//   return async () => {
//     const queryKey = equipmentKeys.list;

//     const query = {
//       queryFn: () => EquipmentService.getAllEquipmentForUser(),
//       queryKey,
//     };

//     const queryData = queryClient.getQueryData(queryKey);

//     if (!queryData) {
//       return {
//         equipmentListData: Promise.resolve(queryData),
//       };
//     }

//     const response = await queryClient.fetchQuery(query);

//     return {
//       equipmentListData: response,
//     };
//   };
// }

export const getServerSideProps: GetServerSideProps = async () => {
  const queryKey = equipmentKeys.list;
  const query = {
    queryFn: () => EquipmentService.getAllEquipmentForUser(),
    queryKey,
  };

  const queryData = queryClient.getQueryData(queryKey);

  if (!queryData) {
    return {
      props: {
        equipmentListData: null,
      },
    };
  }

  const response = await queryClient.fetchQuery(query);

  return {
    props: {
      equipmentListData: response,
    },
  };
};

export function getEquipmentByIdQueryDef(equipmentId: string) {
  const queryKey = [...equipmentKeys.detail(equipmentId)];

  return {
    queryKey,
    queryFn: () => EquipmentService.getEquipmentById(equipmentId),
  };
}

export function useGetEquipmentByIdQuery(
  equipmentId: string,
  options?: UseQueryOptions<GetEquipmentResponseData>,
) {
  const queryDefinition = getEquipmentByIdQueryDef(equipmentId);

  return useQuery<GetEquipmentResponseData>({
    ...options,
    ...queryDefinition,
  });
}

export function getEquipmentPhotosQueryDefinition(
  equipmentId: string,
): UseQueryOptions<GetEquipmentPhotosData[], AxiosError> {
  const queryKey = equipmentKeys.photos(equipmentId);

  return {
    queryKey,
    queryFn: () => EquipmentService.getEquipmentPhotos(equipmentId),
  };
}

export function useGetEquipmentPhotosQuery(
  equipmentId: string,
  options?: UseQueryOptions<GetEquipmentPhotosData[], AxiosError>,
) {
  const queryDefinition = getEquipmentPhotosQueryDefinition(equipmentId);

  return useQuery<GetEquipmentPhotosData[], AxiosError>({
    ...options,
    ...queryDefinition,
  });
}
