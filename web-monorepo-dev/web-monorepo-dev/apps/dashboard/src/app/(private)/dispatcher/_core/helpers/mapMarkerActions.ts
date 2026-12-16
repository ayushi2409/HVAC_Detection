import atlas, { MapMouseEvent } from "azure-maps-control";

function onClusterClick(event: MapMouseEvent) {
  const cluster = event?.shapes?.[0] as atlas.data.Feature<
    atlas.data.Geometry,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    any
  >;

  if (cluster) {
    const dataSource = event.map.sources.getById(
      "BuildingsDataSource",
    ) as atlas.source.DataSource;

    dataSource
      .getClusterExpansionZoom(cluster.properties.cluster_id)
      .then((zoom: number) => {
        // Update the map camera to be centered over the cluster.
        event.map.setCamera({
          center: cluster.geometry.coordinates,
          zoom,
          type: "ease",
        });
      });
  }
}

function onMouseEnter(event: MapMouseEvent) {
  event.map.getCanvas().style.cursor = "pointer";
}

function onMouseLeave(event: MapMouseEvent) {
  event.map.getCanvas().style.cursor = "";
}

export const mapMarkerActions = {
  onClusterClick,
  onMouseEnter,
  onMouseLeave,
};
