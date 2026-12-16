export function isFeatureFlagActive(
  featureFlag: string | undefined,
  activeFlags: Record<string, boolean>,
) {
  if (!featureFlag) return true;

  return Boolean(activeFlags[featureFlag]);
}
