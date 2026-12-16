import { useQuery } from "@tanstack/react-query";

import { TerminalService } from "../services/terminal.client";

export type NetworkConfig = {
  mode?: "dhcp" | "static";
  ip?: string;
  subnet?: string;
  gateway?: string;
  dns?: string;
};

// The shell `ipconfig` response is an array of "key: value" lines, e.g.
// ["mode: dhcp", "ip: 192.168.1.114", "subnet: 255.255.255.0", ...].
function parseNetworkConfigLines(lines: string[] | undefined): NetworkConfig {
  const config: NetworkConfig = {};

  for (const line of lines ?? []) {
    const separatorIndex = line.indexOf(":");

    if (separatorIndex === -1) continue;

    const key = line.slice(0, separatorIndex).trim().toLowerCase();
    const value = line.slice(separatorIndex + 1).trim();

    if (!value) continue;

    switch (key) {
      case "mode":
        if (
          value.toLowerCase() === "dhcp" ||
          value.toLowerCase() === "static"
        ) {
          config.mode = value.toLowerCase() as "dhcp" | "static";
        }
        break;
      case "ip":
        config.ip = value;
        break;
      case "subnet":
        config.subnet = value;
        break;
      case "gateway":
        config.gateway = value;
        break;
      case "dns":
        config.dns = value;
        break;
    }
  }

  return config;
}

export const networkConfigQueryKeys = {
  detail: (deviceId: string) => ["network-config", deviceId],
};

export function useNetworkConfigQuery(deviceId: string, enabled = true) {
  return useQuery({
    queryKey: networkConfigQueryKeys.detail(deviceId),
    queryFn: async ({ signal }): Promise<NetworkConfig> => {
      const response = await TerminalService.executeShellCommand(
        deviceId,
        { command: "ipconfig" },
        signal,
      );

      if (response.status !== "Completed") {
        throw new Error("Failed to read current network configuration");
      }

      return parseNetworkConfigLines(response.deviceResponse);
    },
    enabled,
    retry: false,
    staleTime: 30_000,
  });
}
