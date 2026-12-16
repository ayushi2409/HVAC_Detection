import { MapEvent, Shape, data, layer, source } from "azure-maps-control";
import { HTMLProps, useCallback, useEffect, useRef } from "react";

import usePrevious from "../../../core/hooks/usePrevious";
import { useMapView } from "../hooks/useMapView";

export function StaticMapView(
  props: HTMLProps<HTMLDivElement> & {
    longitude?: number;
    latitude?: number;
  } = {
    longitude: -98.35, // USA center
    latitude: 39.5, // USA center
  },
) {
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
  }, []);

  const { latitude, longitude } = props;

  const onMapReady = useCallback(
    (event: MapEvent) => {
      const { map } = event;

      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const position = new data.Position(longitude!, latitude!);
      const feat = new data.Feature(new data.Point(position));
      const dataSource = new source.DataSource();

      dataSource.add(feat);

      const layerPoint = new layer.SymbolLayer(dataSource, undefined, {
        iconOptions: {
          image: "branded-marker",
          anchor: "center",
          allowOverlap: true,
          ignorePlacement: true,
        },
      });

      map.sources.add(dataSource);
      map.layers.add(layerPoint);

      map.setCamera({
        center: position,
        zoom: 16,
        type: "ease",
      });

      mapRef.current = map;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [latitude, longitude],
  );

  const { mapRef } = useMapView({
    mapReadyCallback: onMapReady,
    mountElementId: "mapDrawerBuilding",
    isInteractive: false,
  });

  return (
    <div className="mb-2">
      <div
        id="mapDrawerBuilding"
        className="min-h-[12rem] min-w-full rounded-lg bg-white shadow-md"
      />
    </div>
  );
}

export function InteractiveSearchMapView(props: {
  onChange?: (longitude: number, latitude: number) => void;
  position?: {
    longitude: number;
    latitude: number;
  };
}) {
  const { onChange, position: coordinates } = props;
  const previousCoordinates = usePrevious(coordinates);
  const selectedShape = useRef<Shape | null>(null);
  const defaultPosition = useRef(
    data.Position.fromLatLng({
      longitude: -98.35, // USA center
      latitude: 39.5, // USA center
    }),
  );

  const position =
    coordinates?.longitude && coordinates?.latitude
      ? data.Position.fromLatLng(coordinates)
      : null;

  //Create a pin at the center of the map and pass in some properties that are unique to the pin.
  const featureRef = useRef(
    new data.Feature(new data.Point(position ?? defaultPosition.current)),
  );
  //Create a data source and add it to the map.
  const datasourceRef = useRef(new source.DataSource());
  const symbolLayerRef = useRef(
    new layer.SymbolLayer(datasourceRef.current, undefined, {
      iconOptions: {
        image: "branded-marker",
        ignorePlacement: true, //To skip label collision detection for better performance.
        allowOverlap: true, //To ensure smooth rendering when dragging, allow symbol to overlap all other symbols on the map.
      },
    }),
  );

  const onMapReady = (event: MapEvent) => {
    const { map } = event;

    datasourceRef.current.add(featureRef.current);

    map.sources.add(datasourceRef.current);
    map.layers.add(symbolLayerRef.current);

    map.setCamera({
      center: position ?? defaultPosition.current,
      zoom: 16,
      type: "ease",
    });

    map.events.add("mousedown", symbolLayerRef.current, (e) => {
      if (e.shapes && e.shapes.length > 0) {
        //Capture the selected shape.
        const shape = e.shapes[0] as Shape;

        selectedShape.current = shape;

        //Lock the maps ability to pan so that we can drag the symbol.
        map.setUserInteraction({
          dragPanInteraction: false,
        });
      }
    });

    map.events.add("mousemove", (mapEvent) => {
      //Update the position of the selected shape.
      if (selectedShape.current && mapEvent.position) {
        selectedShape.current.setCoordinates(mapEvent.position);
      }
    });

    map.events.add("mouseup", () => {
      //Make map panable again.
      map.setUserInteraction({
        dragPanInteraction: true,
      });

      //Stop tracking the selected shape.
      selectedShape.current = null;
    });

    map.events.add("click", (mapEvent) => {
      const position = mapEvent.position;

      if (position && onChange) {
        onChange(position[0], position[1]);
      }
    });

    map.events.add("mouseup", symbolLayerRef.current, (mapEvent) => {
      const newLongitude = parseFloat(
        mapEvent.position?.[0].toPrecision(8) ?? "0",
      );
      const newLatitude = parseFloat(
        mapEvent.position?.[1].toPrecision(8) ?? "0",
      );

      if (
        !data.Position.areEqual(
          new data.Position(newLongitude, newLatitude),
          position ?? defaultPosition.current,
          8,
        ) &&
        onChange
      ) {
        onChange(newLongitude, newLatitude);
      }
    });
  };

  const { mapRef } = useMapView({
    isInteractive: true,
    mapReadyCallback: onMapReady,
    mountElementId: "mapDrawerBuilding",
  });

  useEffect(() => {
    if (previousCoordinates === undefined) {
      return;
    }

    const areTheSameCoordinates = data.Position.areEqual(
      new data.Position(
        coordinates?.longitude ?? 0,
        coordinates?.latitude ?? 0,
      ),
      new data.Position(
        previousCoordinates?.longitude ?? 0,
        previousCoordinates?.latitude ?? 0,
      ),
      8,
    );

    if (
      coordinates?.latitude &&
      coordinates?.longitude &&
      !areTheSameCoordinates
    ) {
      const newPosition = new data.Position(
        Number(coordinates?.longitude) ?? 0,
        Number(coordinates?.latitude) ?? 0,
      );

      const newFeature = new data.Feature(new data.Point(newPosition));

      datasourceRef.current.clear();
      datasourceRef.current.add(newFeature);

      mapRef.current?.setCamera({
        center: newPosition,
        zoom: 16,
        type: "ease",
      });

      featureRef.current = newFeature;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coordinates?.latitude, coordinates?.longitude, previousCoordinates]);

  return (
    <div className="my-4">
      <div
        id="mapDrawerBuilding"
        className="min-h-[22rem] min-w-full rounded-lg bg-white shadow-md"
      />
    </div>
  );
}
