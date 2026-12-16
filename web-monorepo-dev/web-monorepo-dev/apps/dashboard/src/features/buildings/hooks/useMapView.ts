"use client";

import { ControlPosition, Map, MapEvent, control } from "azure-maps-control";
import { useEffect, useRef } from "react";

import { mapOptions } from "@/app/(private)/dispatcher/_core/components/map-view/mapConfig";

export function useMapView(
  opts: {
    isInteractive?: boolean;
    mountElementId?: string;
    mapReadyCallback?: (event: MapEvent) => void;
  } = {
    isInteractive: false,
    mountElementId: "mapDrawerBuilding",
  },
) {
  const mapRef = useRef<Map>();

  const onMapReady = (event: MapEvent) => {
    const { map } = event;

    map.imageSprite.add("branded-marker", "/markers/branded.svg");

    if (opts.mapReadyCallback) {
      opts.mapReadyCallback(event);
    }
  };

  useEffect(() => {
    const map = new Map(opts.mountElementId as string, {
      ...mapOptions,
      style: "satellite_road_labels",
    });

    map.controls.add(
      [
        new control.StyleControl({
          mapStyles: "all",
        }),
        new control.ZoomControl(),
        new control.CompassControl(),
      ],
      {
        position: ControlPosition.TopRight,
      },
    );

    map.events.add("ready", onMapReady);

    mapRef.current = map;

    return () => {
      map?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    mapRef,
  };
}
