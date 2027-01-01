"use client";

import { Map, type MapProps } from "./nicaragua-map-utils/map";
import { nicaraguaMapData } from "./nicaragua-map-utils/nicaragua-data";

export type RegionId = (typeof nicaraguaMapData)["regions"][number]["id"];

export interface NicaraguaMapProps extends Omit<MapProps, "data"> {}

export function NicaraguaMap(props: NicaraguaMapProps) {
  return <Map data={nicaraguaMapData} {...props} />;
}

export { MapControls } from "./nicaragua-map-utils/map-controls";
export { nicaraguaMapData } from "./nicaragua-map-utils/nicaragua-data";
export type { RegionEvent, MapRegionData, MarkerEvent, MapMarkerData } from "./nicaragua-map-utils/types";

export default NicaraguaMap;
