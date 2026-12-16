import globalAxios, { AxiosRequestConfig } from "axios";

import { env } from "@/env/client";

function paramTokeRequestInterceptor(request: AxiosRequestConfig) {
  const accessToken = localStorage.getItem("accessToken");

  return {
    ...request,
    params: {
      ...request.params,
      token: accessToken,
    },
  };
}

function bodyTokenRequestInterceptor(request: AxiosRequestConfig) {
  const accessToken = localStorage.getItem("accessToken");

  return {
    ...request,
    transformRequest: [
      (data: Record<string, unknown>) => ({
        ...data,
        token: accessToken,
      }),
    ],
  };
}

function privateAxiosRequestInterceptor(config: AxiosRequestConfig) {
  const accessToken = localStorage.getItem("accessToken");

  return {
    ...config,
    headers: {
      Authorization: accessToken ? `Bearer ${accessToken}` : "",
      ...config.headers,
    },
  };
}

const paramTokenAxios = globalAxios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
});

const bodyTokenAxios = globalAxios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
});

const privateAxios = globalAxios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
});

const publicAxios = globalAxios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
});

paramTokenAxios.interceptors.request.use(paramTokeRequestInterceptor);
bodyTokenAxios.interceptors.request.use(bodyTokenRequestInterceptor);
privateAxios.interceptors.request.use(privateAxiosRequestInterceptor);

export { bodyTokenAxios, paramTokenAxios, privateAxios, publicAxios };
