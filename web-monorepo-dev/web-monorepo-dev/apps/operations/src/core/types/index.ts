/* eslint-disable camelcase */
import { AxiosRequestConfig } from "axios";

import { Permission } from "../permissions/permissions";

export type ApiResponse<TData = unknown> = {
  status: string | boolean;
  data: TData;
  offset?: number;
  count?: number;
};

export type PaginationQueryParams<TParams = unknown> =
  AxiosRequestConfig<TParams> & {
    params: { paginate: 1 | 0; page: number; pageSize: number };
  };

export interface OpsUserAttributes {
  id: number;
  userName: string;
  displayName: string;
  email: string;
  lastActivationRequest?: number | null;
  lostPasswordRequest?: number | null;
  active?: boolean;
  title?: string | null;
  signUpStamp: number;
  lastSignInStamp?: number | null;
  lastSignInStampApp?: number | null;
  enabled?: boolean;
  groupId?: number;
  price?: number | null;
  tax?: number | null;
  disableDate?: number | null;
  disableReason?: string | null;
  deleted?: boolean;
  deleteDate?: number | null;
  deleteReason?: string | null;
  role: Permission;
}
