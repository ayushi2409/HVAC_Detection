export const integrationsKeys = {
  pelicanSites: (accountId: string) => ["pelican-sites", accountId],
  buildopsConnection: () => ["buildops", "connection"],
  buildopsCatalogSites: () => ["buildops", "catalog", "sites"],
  buildopsCatalogAssets: (siteId: string) => [
    "buildops",
    "catalog",
    "assets",
    siteId,
  ],
  buildopsSiteMappings: () => ["buildops", "site-mappings"],
  buildopsOpenJobsCount: () => ["buildops", "open-jobs-count"],
  buildopsAssetMappings: (siteMappingId: string | null) => [
    "buildops",
    "site-mappings",
    siteMappingId,
    "asset-mappings",
  ],
  thermostats: (userId: string) => ["thermostats", userId],
  linkedThermostats: (equipmentId: string) => [
    "linked-thermostats",
    equipmentId,
  ],
  thermostatSchedule: (equipmentId: string) => [
    "thermostat-schedule",
    equipmentId,
  ],
};
