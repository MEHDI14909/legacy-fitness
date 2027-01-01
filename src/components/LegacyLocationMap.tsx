/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import {
  PakistanMap,
  pakistanMapData,
  type PakistanCity,
} from './ui/pakistan-map';
import type { RegionEvent } from './ui/nicaragua-map-utils/types';

const DEFAULT_CITY = {
  name: 'DHA Phase 6, Karachi',
  province: 'Sindh, Pakistan',
  address: 'Block 4, Clifton & DHA Phase 6, Karachi',
};

export function LegacyLocationMap() {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<PakistanCity | null>(null);

  const activeRegion = selectedRegion
    ? pakistanMapData.regions.find((r) => r.id === selectedRegion) ?? null
    : null;

  const handleRegionClick = ({ region }: RegionEvent) => {
    setSelectedCity(null);
    setSelectedRegion((prev) => (prev === region.id ? null : region.id));
  };

  const handleCitySelect = (city: PakistanCity) => {
    setSelectedRegion(null);
    setSelectedCity((prev) => (prev?.id === city.id ? null : city));
  };

  const heading = selectedCity
    ? selectedCity.name
    : activeRegion
      ? activeRegion.name
      : DEFAULT_CITY.name;

  const subtitle = selectedCity
    ? `${selectedCity.address} — ${selectedCity.province}, Pakistan`
    : activeRegion
      ? `${activeRegion.name}, Pakistan — click any city pin to inspect club details.`
      : `${DEFAULT_CITY.address} — click any city pin across Pakistan to view club details.`;

  return (
    <div
      className="mt-14 pt-12 border-t border-[#141414]/10"
      aria-label="Interactive Pakistan map"
    >
      <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-16">
        {/* Clean, frameless static Pakistan map — no zoom, clean clickable pins */}
        <div className="relative w-full max-w-[460px] shrink-0 overflow-hidden">
          <PakistanMap
            selectedRegion={selectedRegion}
            selectedCityId={selectedCity?.id ?? null}
            onRegionClick={handleRegionClick}
            onCitySelect={handleCitySelect}
            showLabels={false}
            showTooltips
            enableZoom={false}
            aria-label="Map of Pakistan"
            className="w-full"
          />
        </div>

        {/* Location & Contact Details Column */}
        <div className="w-full flex-1 max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E05A14]">
            Pakistan Network
          </p>
          <h3 className="mt-2.5 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#141414] leading-tight">
            {heading}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#524C45]">
            {subtitle}
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E05A14]/12 text-[#E05A14]">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#141414]">
                  Location
                </p>
                <p className="mt-1 text-sm text-[#524C45] leading-snug">
                  {selectedCity ? selectedCity.address : 'DHA Phase 6, Karachi'}
                  <br />
                  {selectedCity ? `${selectedCity.province}, Pakistan` : 'Pakistan'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E05A14]/12 text-[#E05A14]">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#141414]">
                  Phones
                </p>
                <a
                  href="tel:+923215550194"
                  className="mt-1 inline-block text-sm text-[#524C45] transition hover:text-[#E05A14]"
                >
                  +92 321 5550194
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E05A14]/12 text-[#E05A14]">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#141414]">
                  Hours
                </p>
                <p className="mt-1 text-sm text-[#524C45] leading-snug">
                  Open 24 Hours · 7 Days
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E05A14]/12 text-[#E05A14]">
                <Mail className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#141414]">
                  Email
                </p>
                <a
                  href="mailto:syedmehdi.deve@gmail.com"
                  className="mt-1 inline-block text-sm text-[#524C45] transition hover:text-[#E05A14] break-all"
                >
                  syedmehdi.deve@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LegacyLocationMap;
