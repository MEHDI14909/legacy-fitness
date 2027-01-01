"use client";

import { useState } from "react";
import { Map, type MapProps } from "./nicaragua-map-utils/map";
import { useMapContext } from "./nicaragua-map-utils/map-context";
import { pakistanMapData } from "./nicaragua-map-utils/pakistan-data";

export type PakistanRegionId = (typeof pakistanMapData)["regions"][number]["id"];

export interface PakistanCity {
  id: string;
  name: string;
  province: string;
  address: string;
  x: number;
  y: number;
  tier: 1 | 2;
  featured?: boolean;
  align?: "left" | "right";
}

export const PAKISTAN_CITIES: PakistanCity[] = [
  { id: "karachi", name: "Karachi", province: "Sindh", address: "DHA Phase 6 & Block 4, Clifton", x: 272, y: 630, tier: 1, featured: true, align: "right" },
  { id: "hyderabad", name: "Hyderabad", province: "Sindh", address: "Auto Bhan Road, Latifabad", x: 329, y: 599, tier: 2, align: "right" },
  { id: "sukkur", name: "Sukkur", province: "Sindh", address: "Military Road, Sukkur", x: 351, y: 481, tier: 2, align: "right" },
  { id: "quetta", name: "Quetta", province: "Balochistan", address: "Zarghoon Road, Cantt", x: 269, y: 354, tier: 1, align: "left" },
  { id: "gwadar", name: "Gwadar", province: "Balochistan", address: "Marine Drive, West Bay", x: 64, y: 613, tier: 2, align: "right" },
  { id: "multan", name: "Multan", province: "Punjab", address: "Main Boulevard, Gulgasht", x: 469, y: 355, tier: 1, align: "left" },
  { id: "bahawalpur", name: "Bahawalpur", province: "Punjab", address: "Model Town A, Bahawalpur", x: 476, y: 394, tier: 2, align: "right" },
  { id: "faisalabad", name: "Faisalabad", province: "Punjab", address: "D Ground, Peoples Colony", x: 540, y: 289, tier: 2, align: "left" },
  { id: "lahore", name: "Lahore", province: "Punjab", address: "MM Alam Road, Gulberg III", x: 593, y: 285, tier: 1, align: "right" },
  { id: "gujranwala", name: "Gujranwala", province: "Punjab", address: "Satellite Town, Gujranwala", x: 586, y: 251, tier: 2, align: "right" },
  { id: "sialkot", name: "Sialkot", province: "Punjab", address: "Cantt Avenue, Sialkot", x: 601, y: 235, tier: 2, align: "right" },
  { id: "rawalpindi", name: "Rawalpindi", province: "Punjab", address: "Civic Center, Bahria Town", x: 534, y: 180, tier: 2, align: "left" },
  { id: "islamabad", name: "Islamabad", province: "Islamabad", address: "Jinnah Super, F-7 Markaz", x: 536, y: 174, tier: 1, align: "right" },
  { id: "peshawar", name: "Peshawar", province: "Khyber Pakhtunkhwa", address: "Ring Road, Hayatabad Phase 2", x: 469, y: 157, tier: 1, align: "left" },
  { id: "abbottabad", name: "Abbottabad", province: "Khyber Pakhtunkhwa", address: "Supply Bazaar, Mansehra Rd", x: 543, y: 149, tier: 2, align: "left" },
  { id: "muzaffarabad", name: "Muzaffarabad", province: "Azad Jammu & Kashmir", address: "Chatter Kalas, Muzaffarabad", x: 554, y: 139, tier: 2, align: "right" },
  { id: "gilgit", name: "Gilgit", province: "Gilgit-Baltistan", address: "Jutial, Shahrah-e-Quaid-e-Azam", x: 591, y: 60, tier: 1, align: "left" },
  { id: "skardu", name: "Skardu", province: "Gilgit-Baltistan", address: "Yadgar Chowk, Skardu", x: 650, y: 91, tier: 2, align: "left" },
];

interface CityLayerProps {
  selectedCityId: string | null;
  onCitySelect?: (city: PakistanCity) => void;
}

function PakistanCityLayer({ selectedCityId, onCitySelect }: CityLayerProps) {
  const { zoomState } = useMapContext();
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);
  const scale = zoomState.scale || 1;
  const inv = 1 / Math.pow(scale, 0.85);

  const showTier1Labels = scale >= 1.3;
  const showTier2Labels = scale >= 1.95;

  return (
    <g data-slot="pakistan-cities">
      {PAKISTAN_CITIES.map((city) => {
        const isSelected = selectedCityId === city.id;
        const isHovered = hoveredCityId === city.id;
        const showDot = city.tier === 1 || scale >= 1.25 || isSelected;
        if (!showDot) return null;

        const showLabel =
          isSelected ||
          isHovered ||
          (city.tier === 1 && showTier1Labels) ||
          (city.tier === 2 && showTier2Labels);

        const dotR = (city.featured ? 7.5 : city.tier === 1 ? 5.2 : 4.2) * inv;
        const fontSize = (city.featured ? 15.5 : 13.5) * inv;
        const dx = (city.align === "left" ? -10 : 10) * inv;
        const textAnchor = city.align === "left" ? "end" : "start";

        return (
          <g
            key={city.id}
            transform={`translate(${city.x}, ${city.y})`}
            style={{ cursor: "pointer" }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onCitySelect?.(city);
            }}
            onPointerEnter={() => setHoveredCityId(city.id)}
            onPointerLeave={() => setHoveredCityId(null)}
          >
            {(city.featured || isSelected || isHovered) && (
              <circle
                r={dotR * 2.15}
                fill="#E05A14"
                opacity={isSelected || isHovered ? 0.34 : 0.22}
              />
            )}
            <circle
              r={dotR}
              fill={city.featured || isSelected || isHovered ? "#E05A14" : "#F4F1EC"}
              stroke="#141414"
              strokeWidth={1.6 * inv}
            />
            {showLabel && (
              <g
                style={{
                  pointerEvents: "none",
                  transition: "opacity 180ms ease",
                }}
              >
                <text
                  x={dx}
                  y={fontSize * 0.34}
                  textAnchor={textAnchor}
                  fontSize={fontSize}
                  fontWeight={city.featured || isSelected ? 700 : 600}
                  fontFamily="Inter Tight, Plus Jakarta Sans, system-ui, sans-serif"
                  fill="#141414"
                  stroke="#F4F1EC"
                  strokeWidth={3.6 * inv}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {city.name}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

export interface PakistanMapProps extends Omit<MapProps, "data" | "children"> {
  selectedCityId?: string | null;
  onCitySelect?: (city: PakistanCity) => void;
}

export function PakistanMap({ selectedCityId = null, onCitySelect, ...props }: PakistanMapProps) {
  return (
    <Map data={pakistanMapData} {...props}>
      <PakistanCityLayer selectedCityId={selectedCityId} onCitySelect={onCitySelect} />
    </Map>
  );
}

export { pakistanMapData };
export default PakistanMap;
