import globalAxios, {
  AxiosError,
  AxiosRequestConfig,
  AxiosResponse,
} from "axios";

import { env } from "@/env/client";
import { getTokenCookie, setTokenCookie } from "../utils/cookie";
import queryClient from "./queryClient";

const bodyTokenAxios = globalAxios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
});

const privateAxios = globalAxios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
});

const publicAxios = globalAxios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
});

function bodyTokenRequestInterceptor(request: AxiosRequestConfig) {
  return {
    ...request,
    transformRequest: [
      (data: Record<string, unknown>) => ({
        ...data,
        token: getTokenCookie()?.accessToken,
      }),
    ],
  };
}

function privateAxiosRequestInterceptor(config: AxiosRequestConfig) {
  const { accessToken } = getTokenCookie() || {};

  return {
    ...config,
    headers: {
      Authorization: accessToken ? `Bearer ${accessToken}` : "",
      ...config.headers,
    },
  };
}

let isAlreadyFetchingAccessToken = false;

type ResponseError = {
  message: string;
};

async function privateAxiosResponseErrorInterceptor(
  error: AxiosError<ResponseError>,
) {
  const { response } = error;
  const refreshToken = getTokenCookie()?.refreshToken;

  if (!refreshToken) {
    return Promise.reject(error);
  }

  if (
    response?.data &&
    (response?.data.message === "Authentication - Invalid token" ||
      response?.data.message === "Token expired or invalid")
  ) {
    const abortController = new AbortController();

    queryClient.cancelQueries();

    if (!isAlreadyFetchingAccessToken) {
      isAlreadyFetchingAccessToken = true;

      globalAxios
        .post(
          "/v3/authentication/dashboard/token",
          {
            refreshToken,
          },
          {
            baseURL: env.NEXT_PUBLIC_API_URL,
          },
        )
        .then(
          (
            refreshResponse: AxiosResponse<{
              data: { accessToken: string };
            }>,
          ) => {
            setTokenCookie({
              ...getTokenCookie(),
              accessToken: refreshResponse.data.data.accessToken,
            });
            isAlreadyFetchingAccessToken = false;
            queryClient.refetchQueries();
          },
        )
        .catch(() => {
          isAlreadyFetchingAccessToken = false;
          abortController.abort();
          queryClient.cancelQueries();
        });
    }
  }

  return Promise.reject(error);
}

bodyTokenAxios.interceptors.request.use(bodyTokenRequestInterceptor);
privateAxios.interceptors.request.use(privateAxiosRequestInterceptor);
privateAxios.interceptors.response.use(
  (response) => response,
  privateAxiosResponseErrorInterceptor,
);

export { bodyTokenAxios, privateAxios, publicAxios };
