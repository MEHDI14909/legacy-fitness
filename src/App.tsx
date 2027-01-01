/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CreatineShowcase } from './components/CreatineShowcase';
import { ProteinPortal } from './components/ProteinPortal';
import { SupplementShowcase } from './components/SupplementShowcase';
import { PROTEIN_ITEMS } from './data/supplements';

export default function App() {
  return (
    <div className="bg-white text-[#111315]">
      {/* 1. Seamless single-canvas NUTRITION aperture reveal straight onto live 3D Protein stage */}
      <ProteinPortal>
        <SupplementShowcase items={PROTEIN_ITEMS} sectionId="protein" sectionLabel="PROTEIN" initialIndex={1} />
      </ProteinPortal>

      {/* 2. Seamless single-canvas CREATINE aperture reveal + scroll-driven 3D Creatine stage */}
      <CreatineShowcase />
    </div>
  );
}
