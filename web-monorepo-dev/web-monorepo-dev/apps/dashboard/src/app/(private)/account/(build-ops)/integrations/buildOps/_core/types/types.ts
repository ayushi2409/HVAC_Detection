import { z } from "zod";

//Validation Types
export const credentialSchema = z.object({
  clientId: z
    .string()
    .trim()
    .min(1, "Client ID is required")
    .regex(/^[A-Za-z0-9+/]{32}$/, "Client ID must be exactly 32 characters"),
  clientSecret: z
    .string()
    .trim()
    .min(1, "Client Secret is required")
    .regex(
      /^[A-Za-z0-9_-]{52,}$/,
      "Client Secret must be at least 52 characters",
    ),
  tenantId: z
    .string()
    .trim()
    .min(1, "Tenant ID is required")
    .regex(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
      "Tenant ID must be a valid UUID",
    ),
});

export type FormValues = z.infer<typeof credentialSchema>;
export type FormErrors = Partial<Record<keyof FormValues, string>>;
export type State = "idle" | "loading" | "error";

export type BuildOpsProperty = {
  id: string;
  name: string;
  address: string;
};

export type BuildingMapping = {
  id: string;
  siteMappingId: string | null;
  nClarityBuilding: {
    name: string;
    address: string;
    equipmentMapped: number;
    equipmentTotal: number;
  };
  buildOpsProperty: BuildOpsProperty | null;
  suggestedBuildOpsSite: BuildOpsProperty | null;
};

export type Equipment = { id: string; name: string; pulseId?: string | null };
export type SiteSelection = { siteId: string; siteName: string };
export type AssetSelection = {
  assetId: string;
  assetName: string;
  confirmed?: boolean;
};

export type BuildOpsSiteMapping = {
  id: string;
  integrationId: string;
  buildOpsSiteId: string;
  buildOpsSiteName: string;
  buildingId: string;
  createdAt: string;
  updatedAt: string;
};
