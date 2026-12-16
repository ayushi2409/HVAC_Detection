import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { useGetBuildingQuery } from "@/app/(private)/buildings/[buildingId]/_core/hooks/useGetBuildingQuery";
import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import { ApiErrorResponse } from "@/core/types";
import { useGetLinkedThermostats } from "./useThermostats";

interface UseThermostatLinkingProps {
  buildingId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function useThermostatLinking({
  buildingId,
  isOpen,
  onClose,
}: UseThermostatLinkingProps) {
  const params = useParams();
  const equipmentId = params.equipmentId as string;
  const queryClient = useQueryClient();
  const toastId = useRef<string | undefined>();

  const [selectedSerialNos, setSelectedSerialNos] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const building = useGetBuildingQuery(buildingId);

  const mutation = useMutation({
    mutationKey: ["link-thermostat"],
    mutationFn: (variables: {
      equipmentId: string;
      payload: {
        serialNumber: string;
        name: string;
        isMaster: boolean;
        pelicanSiteId: string;
      };
    }) => EquipmentService.linkThermostatToEquipment(variables),
  });

  const { linkedThermostatsQuery, thermostatsQuery } = useGetLinkedThermostats({
    buildingId,
    isOpen,
  });

  useEffect(() => {
    if (isOpen && !linkedThermostatsQuery.isLoading) {
      const data = linkedThermostatsQuery.data;
      const thermostat = Array.isArray(data) ? data[0] : data;

      const sn = thermostat?.serialNumber || thermostat?.serialNo;

      if (sn) {
        setSelectedSerialNos([sn]);
      } else {
        setSelectedSerialNos([]);
      }
    }
  }, [isOpen, linkedThermostatsQuery.data, linkedThermostatsQuery.isLoading]);

  const thermostats = useMemo(
    () => thermostatsQuery.data || [],
    [thermostatsQuery.data],
  );

  const filteredThermostats = useMemo(() => {
    return thermostats.filter((t) => {
      const searchLower = search.toLowerCase();

      return (
        t.name.toLowerCase().includes(searchLower) ||
        t.serialNo.toLowerCase().includes(searchLower)
      );
    });
  }, [thermostats, search]);

  const handleLinkThermostats = async () => {
    try {
      if (selectedSerialNos.length === 0) return;

      const serialNo = selectedSerialNos[0];
      const currentThermostat = thermostats.find(
        (thermostat) => thermostat.serialNo === serialNo,
      );

      const payload = {
        serialNumber: currentThermostat?.serialNo || "",
        name: currentThermostat?.name || "",
        isMaster: false,
        pelicanSiteId: building.data?.pelicanSites[0].id || "",
      };

      await mutation.mutateAsync({
        equipmentId,
        payload,
      });

      toast.success("Thermostat linked successfully", {
        id: toastId.current,
      });

      queryClient.invalidateQueries(
        integrationsKeys.linkedThermostats(equipmentId),
      );

      queryClient.invalidateQueries(
        integrationsKeys.thermostatSchedule(equipmentId),
      );

      setSelectedSerialNos([]);
      onClose();
    } catch (error) {
      console.error("Full error object:", error);
      console.error("Error details:", JSON.stringify(error, null, 2));

      let message = "Failed to link thermostat";

      if (error instanceof Error && "response" in error && error.response) {
        try {
          const response = error.response as Response;
          const errorParsed: ApiErrorResponse = await response.json();

          message = Array.isArray(errorParsed.message)
            ? errorParsed.message.join(", ")
            : errorParsed.message.split("-")[1]?.trim() || message;
        } catch (jsonParseError) {
          console.error("Failed to parse error response", jsonParseError);
        }
      }

      toast.error(message, {
        id: toastId.current,
      });
    }
  };

  return {
    selectedSerialNos,
    setSelectedSerialNos,
    search,
    setSearch,
    filteredThermostats,
    isLoadingThermostats: thermostatsQuery.isLoading,
    isLinking: mutation.isLoading,
    handleLinkThermostats,
    building: building.data,
    thermostatsQuery,
  };
}
