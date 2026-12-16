import axios, { AxiosInstance } from "axios";

import { env } from "@/env/client";

type AtlasAddress = {
  streetNumber: string;
  streetName: string;
  municipality: string;
  countrySecondarySubdivision: string;
  countrySubdivision: string;
  countrySubdivisionName: string;
  postalCode: string;
  extendedPostalCode: string;
  countryCode: string;
  country: string;
  countryCodeISO3: string;
  freeformAddress: string;
  localName: string;
};

type AtlasPoint = {
  lat: number;
  lon: number;
};

type AtlasEntryPoint = {
  type: string;
  position: AtlasPoint;
};

export type AtlasSearchAddressResultItem = {
  address: AtlasAddress;
  type: string;
  id: string;
  matchConfidence: {
    score: number;
  };
  position: AtlasPoint;
  viewPort: {
    topLeftPoint: AtlasPoint;
    btmRightPoint: AtlasPoint;
  };
  entryPoints: AtlasEntryPoint[];
};

export type AtlasSearchAddressResult = {
  results: AtlasSearchAddressResultItem[];
  summary: {
    query: string;
    queryType: string;
    queryTime: number;
    numResults: number;
    offset: number;
    totalResults: number;
    fuzzyLevel: number;
  };
};

export default class AtlasAddressesService {
  private static axiosInstance: AxiosInstance = axios.create({
    baseURL: "https://atlas.microsoft.com",
    headers: { "Content-Type": "application/json" },
    params: {
      "subscription-key": env.NEXT_PUBLIC_AZURE_MAPS_KEY,
      "api-version": 1.0,
      language: "en-US",
    },
  });

  static async getAddress(query: string) {
    const response = await this.axiosInstance.get<AtlasSearchAddressResult>(
      "/search/address/json",
      {
        params: {
          query,
        },
      },
    );

    return response.data;
  }
}
