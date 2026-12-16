import { AuthenticationType } from "azure-maps-control";

import { env } from "@/env/client";

export const AZ_MAPS_DEFAULT_CENTER = [-98, 40];

export const mapOptions = {
  authOptions: {
    authType: AuthenticationType.subscriptionKey,
    subscriptionKey: env.NEXT_PUBLIC_AZURE_MAPS_KEY,
  },
  center: AZ_MAPS_DEFAULT_CENTER,
  zoom: 3,
  view: "Auto",
  showLogo: false,
  style: "grayscale_light",
  enableAccessibility: true,
};
