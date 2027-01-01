/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import HelixRibbonHero, { type HelixProject } from './ui/helix-ribbon-hero';

// All 18 unique live gym & coach films (duplicates deduplicated cleanly)
const LEGACY_HELIX_PROJECTS: HelixProject[] = [
  {
    src: '/assets/aistudio/legacy_shoulder_press.jpg',
    video: '/assets/aistudio/ebf99f9681c3c7a22b76a8d59b79ee5c_720w_33ec8e56.mp4',
    title: 'Gym Coach',
    category: '1-on-1 Coaching',
  },
  {
    src: '/assets/aistudio/legacy_reception.jpg',
    video: '/assets/aistudio/277547af5b500c55f2749d2dadb722d9_720w_5425d341.mp4',
    title: 'Gym Tour',
    category: 'Cardio & Sauna',
  },
  {
    src: '/assets/aistudio/Lifting_Straps_1c4a0711.jpg',
    video: '/assets/aistudio/38b7e04ce155418eb43737dc7355646c_b5210f26.mp4',
    title: 'Athletic Rig',
    category: 'Strength Zone',
  },
  {
    src: '/assets/aistudio/legacy_treadmill_zone.jpg',
    video: '/assets/aistudio/f5d77f2bd07f45ce5165e08b3b933cc3_720w_a089615f.mp4',
    title: 'Machines',
    category: 'Chest Press',
  },
  {
    src: '/assets/aistudio/Gym_a315e338.jpg',
    video: '/assets/aistudio/a492524f5d1cf7d5b1a3b4173e6a4324_720w_841fbcca.mp4',
    title: 'Studio & Floor',
    category: 'Technogym',
  },
  {
    src: '/assets/aistudio/legacy_cable_curl.jpg',
    video: '/assets/aistudio/06c320d11dcdba62bbfe942d758152ed_e47da479.mp4',
    title: 'Night Floor',
    category: 'Main Club',
  },
  {
    src: '/assets/aistudio/legacy_tricep_cable.jpg',
    video: '/assets/aistudio/7005ed42169a8ce62af01ee248adc312_68a8ea88.mp4',
    title: 'Evening Floor',
    category: 'Boutique Wing',
  },
  {
    src: '/assets/aistudio/882142646044233552_479aa835.jpg',
    video: '/assets/aistudio/551830e8712008d4e8ee8e3a5e3ebae0_720w_45cb2217.mp4',
    title: 'Gym Coach',
    category: 'Heavy Press',
  },
  {
    src: '/assets/aistudio/legacy_reception.jpg',
    video: '/assets/aistudio/dc7af6d044138d2bf10ac1327537954b_720w_15d92c00.mp4',
    title: 'CrossBox Floor',
    category: 'Gym Tour',
  },
  {
    src: '/assets/aistudio/legacy_treadmill_zone.jpg',
    video: '/assets/aistudio/c3cd740698135823828035f51742ea32_f9a387c5.mp4',
    title: 'Cardio Gallery',
    category: 'Daylight Wing',
  },
  {
    src: '/assets/aistudio/legacy_tricep_cable.jpg',
    video: '/assets/aistudio/3967c830ddd69145ba841e75a4995899_720w_99e526d1.mp4',
    title: 'Coach Session',
    category: 'Incline Bench',
  },
  {
    src: '/assets/aistudio/legacy_cable_curl.jpg',
    video: '/assets/aistudio/ed746b0198eb22611602a02798966538_720w_8d27f42c.mp4',
    title: 'Cable Bay',
    category: 'Machines',
  },
  {
    src: '/assets/aistudio/Gym_a315e338.jpg',
    video: '/assets/aistudio/b042c8a03e7e83fb015ad73c80ee2e0c_313c65e0.mp4',
    title: 'Gym Tour',
    category: 'Studio Wing',
  },
  {
    src: '/assets/aistudio/Lifting_Straps_1c4a0711.jpg',
    video: '/assets/aistudio/cb081b16254efabed26c8bb2773f5d6f_720w_e78837a5.mp4',
    title: 'Heavy Racks',
    category: 'Free Weights',
  },
  {
    src: '/assets/aistudio/legacy_cinematic_tour_poster.jpg',
    video: '/assets/aistudio/legacy_cinematic_tour.mp4',
    title: 'Full Club Tour',
    category: 'Flagship',
  },
  {
    src: '/assets/aistudio/882142646044233552_479aa835.jpg',
    video: '/assets/aistudio/67ebd6b52ca58f648c28b714c2ccae8e_720w_9a68e613.mp4',
    title: 'Compound Zone',
    category: 'Machines',
  },
  {
    src: '/assets/aistudio/910853093395878663_8d118352.jpg',
    video: '/assets/aistudio/c785a3c5ff18c097189f3da74e36cbd5_720w_4de9e679.mp4',
    title: 'Heavy Machines',
    category: 'Strength Hall',
  },
  {
    src: '/assets/aistudio/444026844532001941_5dcfaa11.jpg',
    video: '/assets/aistudio/68d170d8edb7b0fe0bf481271ed9317d_720w_245bb9e2.mp4',
    title: 'Club Culture',
    category: 'Daily Training',
  },
];

export function LegacyHelixSection() {
  return (
    <HelixRibbonHero
      height="100svh"
      screens={3.0}
      greeting="Inside"
      name="The Floor"
      projects={LEGACY_HELIX_PROJECTS}
      helixCount={8}
      count="18 live gym & coach films"
      bio="Real machines, personal coaching, and daily training floors — click any film to open it full screen."
      scrollHint="Scroll down ↓"
      galleryHeading="Inside Legacy"
      background="#F3E5D8"
      backgroundGradient="linear-gradient(155deg, #FAF3EC 0%, #F2E2D5 52%, #E8D0BF 100%)"
      foreground="#191512"
      accent="#B84E1D"
    />
  );
}
