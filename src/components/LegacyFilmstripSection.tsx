/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HeroCarousel, type HeroCarouselItem } from './ui/hero-carousel';

const LEGACY_GALLERY_ITEMS: HeroCarouselItem[] = [
  {
    id: 'iron-plate-focus',
    title: 'Iron\nDiscipline',
    image: '/assets/aistudio/910853093395878663_8d118352.jpg',
    credit: 'BY LEGACY IRON FLOOR.',
    meta: ['PLATE 20KG', 'HYPERTROPHY', 'LEGACY'],
    accent: '#c45b1a',
  },
  {
    id: 'incline-drive',
    title: 'Heavy\nBench Focus',
    image: '/assets/aistudio/444026844532001941_5dcfaa11.jpg',
    credit: 'BY LEGACY PERFORMANCE.',
    meta: ['UPPER CHEST', 'INTENSITY', 'LEGACY'],
    accent: '#b82520',
  },
  {
    id: 'dark-stage-frame',
    title: 'Built In\nThe Dark',
    image:
      '/assets/aistudio/8-Day_Gym_Workout_Plan_for_Muscle_Growth___Beginner-Friendly_Split_4c727206.jpg',
    credit: 'BY LEGACY PHYSIQUE.',
    meta: ['SPLIT PLAN', 'SYMMETRY', 'LEGACY'],
    accent: '#184e42',
  },
  {
    id: 'cable-tension',
    title: 'Pure Cable\nTension',
    image: '/assets/aistudio/Men_s_Athleisure_Workout_Clothing_4b125dbc.jpg',
    credit: 'BY LEGACY STUDIO.',
    meta: ['ARM WORK', 'TIME UNDER LOAD', 'LEGACY'],
    accent: '#1e5b8c',
  },
  {
    id: 'tricep-rope',
    title: 'Lockout\nPower',
    image: '/assets/aistudio/legacy_tricep_cable.jpg',
    credit: 'BY LEGACY STRENGTH.',
    meta: ['ROPE PUSH', 'DEFINITION', 'LEGACY'],
    accent: '#635c3e',
  },
  {
    id: 'cardio-deck',
    title: 'Engine\nAnd Grit',
    image: '/assets/aistudio/legacy_treadmill_zone.jpg',
    credit: 'BY LEGACY CONDITIONING.',
    meta: ['ZONE 2–5', 'ENDURANCE', 'LEGACY'],
    accent: '#9c3626',
  },
  {
    id: 'barbell-turf',
    title: 'Raw Barbell\nRows',
    image: '/assets/aistudio/Lifting_Straps_1c4a0711.jpg',
    credit: 'BY LEGACY TURF.',
    meta: ['COMPOUND', 'BACK DENSITY', 'LEGACY'],
    accent: '#1f6448',
  },
  {
    id: 'shoulder-drive',
    title: 'Overhead\nAuthority',
    image: '/assets/aistudio/legacy_shoulder_press.jpg',
    credit: 'BY LEGACY MACHINES.',
    meta: ['DELTS', 'PRECISION', 'LEGACY'],
    accent: '#b83c1c',
  },
  {
    id: 'peak-curl',
    title: 'Peak\nContraction',
    image: '/assets/aistudio/legacy_cable_curl.jpg',
    credit: 'BY LEGACY FLOOR.',
    meta: ['ISOLATION', 'FORM FIRST', 'LEGACY'],
    accent: '#8a5d2d',
  },
  {
    id: 'build-your-body',
    title: 'Build Your\nBody',
    image: '/assets/aistudio/882142646044233552_479aa835.jpg',
    credit: 'BY LEGACY CIRCUIT.',
    meta: ['KETTLEBELLS', 'WED 7–9 PM', 'LEGACY'],
    accent: '#c48f0e',
  },
  {
    id: 'legacy-reception',
    title: 'Legacy\nFlagship',
    image: '/assets/aistudio/legacy_reception.jpg',
    credit: 'BY LEGACY ARCHITECTURE.',
    meta: ['FRONT DESK', 'FLAGSHIP', 'LEGACY'],
    accent: '#d96f16',
  },
  {
    id: 'functional-zone',
    title: 'Functional\nArena',
    image: '/assets/aistudio/Gym_a315e338.jpg',
    credit: 'BY LEGACY TRAINING.',
    meta: ['OPEN FLOOR', 'MOBILITY', 'LEGACY'],
    accent: '#b38b12',
  },
  {
    id: 'focus-wall',
    title: 'No Excuses\nCulture',
    image: '/assets/aistudio/Motivation_wall_509199b8.jpg',
    credit: 'BY LEGACY MINDSET.',
    meta: ['GALLERY WALL', 'DAILY HABIT', 'LEGACY'],
    accent: '#48525c',
  },
  {
    id: 'workout-manifesto',
    title: 'Every Rep\nCounts',
    image:
      '/assets/aistudio/Check_caption_through_link_and_for_purchase_8d63a26b.jpg',
    credit: 'BY LEGACY CULTURE.',
    meta: ['DISCIPLINE', 'PROGRESS', 'LEGACY'],
    accent: '#7a6838',
  },
  {
    id: 'cardio-corridor',
    title: 'Built To\nMove Fast',
    image:
      '/assets/aistudio/Freehand_Arquitectura___Boutique_de_Arquitectura_en_Madrid_260ffed1.jpg',
    credit: 'BY LEGACY DESIGN.',
    meta: ['METABOLIC', 'STAMINA', 'LEGACY'],
    accent: '#b0910f',
  },
  {
    id: 'harder-better',
    title: 'Harder Better\nStronger',
    image: '/assets/aistudio/1106337464711001965_0be020c7.jpg',
    credit: 'BY LEGACY STANDARD.',
    meta: ['POWER BAY', 'DAILY GRIND', 'LEGACY'],
    accent: '#c27b0c',
  },
];

export function LegacyFilmstripSection() {
  const scrollTo = (selector: string) => {
    if (typeof window.jumpToSelector === 'function') {
      window.jumpToSelector(selector);
      return;
    }
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative w-full h-[90svh] min-h-[580px] max-h-[880px] bg-[#0a0a0a]">
      <HeroCarousel
        items={LEGACY_GALLERY_ITEMS}
        defaultIndex={10}
        brand="LEGACY"
        onBack={() => scrollTo('#classes')}
        onMenu={() => scrollTo('#training')}
        autoplay
        autoplayDelay={4500}
      />
    </div>
  );
}
