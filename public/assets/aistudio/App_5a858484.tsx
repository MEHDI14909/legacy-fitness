/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CreatineShowcase } from './components/CreatineShowcase';
import { SupplementShowcase } from './components/SupplementShowcase';
import { PROTEIN_ITEMS } from './data/supplements';

export default function App() {
  return (
    <div className="min-h-screen bg-white text-[#111315]">
      {/* Minimal floating jump navigation (Protein & Creatine only) */}
      <header className="fixed top-4 inset-x-0 z-40 flex justify-center pointer-events-none px-4">
        <nav
          aria-label="Supplement sections"
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#111315]/85 backdrop-blur-md border border-white/15 px-2 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.18)]"
        >
          <a
            href="#protein"
            className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] text-[#F4EFE6] hover:bg-white/14 transition-colors"
          >
            Protein
          </a>
          <a
            href="#creatine"
            className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] text-[#F4EFE6] hover:bg-white/14 transition-colors"
          >
            Creatine
          </a>
        </nav>
      </header>

      <main>
        {/* 1. Interactive 3D Protein Selector */}
        <SupplementShowcase items={PROTEIN_ITEMS} sectionId="protein" sectionLabel="PROTEIN" />

        {/* 2. Zoom-Through Chapter Portal + Scroll-Driven 3D Creatine Stage */}
        <CreatineShowcase />
      </main>
    </div>
  );
}
