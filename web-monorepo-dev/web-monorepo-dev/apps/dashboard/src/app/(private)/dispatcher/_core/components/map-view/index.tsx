"use client";

import { RuleAlertSeverity } from "@nclarityai/contracts";
import {
  ControlPosition,
  Map,
  MapEvent,
  MapMouseEvent,
  Popup,
  Shape,
  control,
  data,
  layer,
  source,
} from "azure-maps-control";
import { useCallback, useEffect, useRef } from "react";
import { renderToString } from "react-dom/server";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import { BuildingsWithCustomers } from "@/app/(private)/buildings/_core/client";
import {
  useGetAllBuildingsQuery,
  useGetBuildingsConditionQuery,
} from "@/core/queries/buildings.queries";
import { mapMarkerActions } from "../../helpers/mapMarkerActions";
import {
  BuildingDetailPopupStore,
  buildingDetailPopupStore,
} from "../../hooks/buildingDetailStore";
import { customerFilterStore } from "../../hooks/customerFilter";
import { BuildingModal } from "./buildingModal";
import { mapOptions } from "./mapConfig";

function markerClicked(event: MapMouseEvent) {
  // shape is where the data for the equipment is stored
  const shape = event.shapes?.[0] as Shape;
  const building = shape.getProperties() as BuildingsWithCustomers;

  buildingDetailPopupStore.setState(
    () =>
      ({
        shouldShow: true,
        building: building,
        position: event.position,
        map: event.map,
      } as BuildingDetailPopupStore),
  );
}

export function DispatcherMapView() {
  const { customer } = useSyncExternalStore(
    customerFilterStore.subscribe,
    customerFilterStore.getState,
    customerFilterStore.getState,
  );
  const buildingsQuery = useGetAllBuildingsQuery();

  const buildingsConditionQuery = useGetBuildingsConditionQuery();
  const mapRef = useRef<Map>();
  const buildingsDataSourceRef = useRef<source.DataSource>();

  useEffect(() => {
    const unsubscribe = customerFilterStore.subscribe(({ customer }) => {
      if (mapRef.current && buildingsDataSourceRef.current) {
        let filteredCustomerData = buildingsQuery.data;

        if (customer) {
          filteredCustomerData = buildingsQuery.data?.filter(
            (building) => building.customerId === customer.id,
          );
        }

        const buildingsDataSource = buildingsDataSourceRef.current;

        const filteredBuildingsDataSource = getBuildingsDataSource(
          filteredCustomerData?.map((item) => ({
            ...item,
            buildingCondition: (buildingsConditionQuery.data
              ?.find((building) => building.id === item.id)
              ?.condition?.toLowerCase() ?? "stable") as RuleAlertSeverity,
          })) ?? [],
        );

        buildingsDataSource.remove(buildingsDataSource.getShapes());
        buildingsDataSource.add(filteredBuildingsDataSource.getShapes());
      }
    });

    return () => {
      unsubscribe();
    };
  }, [buildingsConditionQuery.data, buildingsQuery.data]);

  const onMapReady = useCallback(
    (event: MapEvent) => {
      const { map } = event;

      const buildingsData = buildingsQuery.data;

      const buildingsConditionData = buildingsConditionQuery.data;

      let filteredCustomerData = buildingsData;

      if (customer) {
        filteredCustomerData = buildingsQuery.data?.filter(
          (building) => building.customerId === customer.id,
        );
      }

      const buildingsDataSource = getBuildingsDataSource(
        filteredCustomerData?.map((item) => ({
          ...item,
          buildingCondition: (buildingsConditionData
            ?.find((building) => building.id === item.id)
            ?.condition?.toLowerCase() ?? "stable") as RuleAlertSeverity,
        })) ?? [],
      );
      const layers = getLayers(buildingsDataSource);
      const [clusterBubbleLayer, , buildingsLayer] = layers;

      map.sources.add(buildingsDataSource);
      map.layers.add(layers);

      addEvents(map, clusterBubbleLayer, buildingsLayer);
      centerMap(map, buildingsDataSource);
      createNoEquipmentPopup(map, buildingsDataSource.getShapes().length > 0);

      mapRef.current = map;
      buildingsDataSourceRef.current = buildingsDataSource;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [buildingsConditionQuery.isLoading, buildingsQuery.isLoading, customer],
  );

  const onLoadDiv = useCallback(() => {
    const map = new Map("mapDrawer", mapOptions);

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

    addMarkersIcons(map);
  }, [onMapReady]);

  useEffect(() => {
    const canLoadDiv =
      buildingsConditionQuery.isStale && !buildingsConditionQuery.isLoading;

    if (canLoadDiv) {
      onLoadDiv();
    }

    return () => {
      mapRef.current?.dispose();
    };
  }, [
    buildingsConditionQuery.isStale,
    buildingsConditionQuery.isLoading,
    onLoadDiv,
  ]);

  return (
    <div className="mb-2">
      <div
        id="mapDrawer"
        className="min-h-[24rem] min-w-full rounded-lg bg-white shadow-md"
      />
      <BuildingModal />
    </div>
  );
}

function centerMap(map: Map, buildingsDataSource: source.DataSource) {
  const allCoordinates = buildingsDataSource
    .getShapes()
    .map((shape) => shape.getCoordinates());

  const boundingBox = data.BoundingBox.fromPositions(
    allCoordinates as data.Position[],
  );

  map.setCamera({
    bounds: boundingBox,
    padding: 40,
  });
}

function addMarkersIcons(map: Map) {
  map.imageSprite.add("stable-marker", "/markers/stable.svg");
  map.imageSprite.add("general-marker", "/markers/general.svg");
  map.imageSprite.add("moderate-marker", "/markers/moderate.svg");
  map.imageSprite.add("critical-marker", "/markers/critical.svg");
  map.imageSprite.add("reviewed-marker", "/markers/reviewed.svg");
}

function addEvents(
  map: Map,
  clusterBubbleLayer: layer.BubbleLayer,
  buildingsLayer: layer.SymbolLayer,
) {
  map.events.add(
    "mouseenter",
    clusterBubbleLayer,
    mapMarkerActions.onMouseEnter,
  );
  map.events.add(
    "mouseleave",
    clusterBubbleLayer,
    mapMarkerActions.onMouseLeave,
  );
  map.events.add("click", clusterBubbleLayer, mapMarkerActions.onClusterClick);
  map.events.add(
    "dblclick",
    clusterBubbleLayer,
    mapMarkerActions.onClusterClick,
  );
  map.events.add("click", buildingsLayer, markerClicked);
}

function getLayers(buildingsDataSource: source.DataSource) {
  const clusterBubbleLayer = new layer.BubbleLayer(
    buildingsDataSource,
    "ClustersLayer",
    {
      createIndicators: true,
      radius: [
        "step",
        ["get", "point_count"],
        20, // Default radius pixel.
        100,
        30, // If point_count >= 100, radius is 30 pixels.
        750,
        40, // If point_count >= 750, radius is 40 pixels.
      ],
      // Color of the cluster based on the value on the point_cluster property of the cluster.
      color: [
        "step",
        ["get", "point_count"],
        "rgba(179, 229, 252, 0.5)", // Default layer color
        10,
        "rgba(3, 169, 244, 0.5)", // If the point_count >= 100, color is yellow.
        20,
        "rgba(1, 87, 155, 0.5)", // If the point_count >= 750, color is red.
      ],
      strokeWidth: 0,
      filter: ["has", "point_count"], // Only rendered data points which have a point_count property, which clusters do.
    },
  );

  const countOfBuildingsPerClusterLayer = new layer.SymbolLayer(
    buildingsDataSource,
    "CountOfBuildingsPerClusterLayer",
    {
      iconOptions: {
        image: "none",
      },
      textOptions: {
        textField: ["get", "point_count_abbreviated"],
        offset: [0, 0.4],
      },
    },
  );

  const buildingsLayer = new layer.SymbolLayer(
    buildingsDataSource,
    "BuildingsLayer",
    {
      iconOptions: {
        image: [
          "match",
          ["get", "buildingCondition"],
          "general",
          "general-marker",
          "moderate",
          "moderate-marker",
          "critical",
          "critical-marker",
          "reviewed",
          "reviewed-marker",
          "stable-marker",
        ],
      },
      filter: ["!", ["has", "point_count"]],
    },
  );

  return [clusterBubbleLayer, countOfBuildingsPerClusterLayer, buildingsLayer];
}

type BuildingWithCondition = BuildingsWithCustomers & {
  buildingCondition: RuleAlertSeverity;
};

function getBuildingsDataSource(
  buildingsWithCondition: BuildingWithCondition[],
) {
  const buildingsDataSource = new source.DataSource("BuildingsDataSource", {
    cluster: true,
    clusterRadius: 50,
  });

  const buildingsWithConditionFeatures: data.Feature<
    data.Point,
    BuildingWithCondition
  >[] = buildingsWithCondition.map(
    (building) =>
      new data.Feature(
        new data.Point(
          new data.Position(building.longitude, building.latitude),
        ),
        building,
        `Feature:Building:${building.id}`,
      ),
  );

  buildingsDataSource.add(buildingsWithConditionFeatures);

  return buildingsDataSource;
}

function createNoEquipmentPopup(map: Map, thereAreDevices: boolean) {
  const popup = new Popup({
    pixelOffset: [0, -30],
    closeButton: true,
    position: mapOptions.center,
    content: renderToString(
      <div className="m-2 min-w-[450px] font-sans font-medium">
        There are no devices deployed yet.
        <br />
        Please deploy devices to view them on the map.
      </div>,
    ),
  });

  if (!thereAreDevices) {
    popup.open(map);
  }

  return popup;
}
