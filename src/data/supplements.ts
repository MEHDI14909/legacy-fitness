import isoGreenImg from '../assets/images/supp_iso_green_1797935717358.jpg';
import preEmberImg from '../assets/images/supp_pre_ember_1797935720173.jpg';
import bcaaAquaImg from '../assets/images/supp_bcaa_aqua_1797935718870.jpg';
import restLilacImg from '../assets/images/supp_rest_lilac_1797935719593.jpg';
import wheyRubyImg from '../assets/images/supp_whey_ruby_1797935721740.jpg';
import massGoldImg from '../assets/images/supp_mass_gold_1797935719874.jpg';
import duskNitroImg from '../assets/images/supp_dusk_nitro_1797935720369.jpg';

export type SupplementIconKey = 'protein' | 'bolt' | 'droplet' | 'shield' | 'moon' | 'flame' | 'scale' | 'pulse';

export interface SupplementFeature {
  icon: SupplementIconKey;
  title: string;
  subtitle: string;
}

export interface SupplementFacts {
  servingSize: string;
  primaryLabel: string;
  primaryAmount: string;
  calories: string;
  sugar: string;
  servingsPerTub: number;
  bestTime: string;
  keyIngredients: string[];
}

export interface SupplementTheme {
  bgA: string;
  bgB: string;
  bgDeep: string;
  glow: string;
  ink: string;
  sub: string;
  esp: string;
  gold: string;
  burnt: string;
  tip: string;
  pale: string;
  sh: string;
  disc: string;
  keyInk: string;
  hexS: string;
  isDark?: boolean;
}

export interface SupplementItem {
  id: string;
  code: string;
  wordLeft: string;
  wordRight: string;
  name: string;
  category: string;
  flavour: string;
  image: string;
  price: number;
  isNew: boolean;
  description: string;
  features: [SupplementFeature, SupplementFeature, SupplementFeature];
  facts: SupplementFacts;
  theme: SupplementTheme;
}

export const SUPPLEMENTS: SupplementItem[] = [
  {
    id: 'iso-green',
    code: '01',
    wordLeft: 'ISO',
    wordRight: 'GREEN',
    name: 'Iso Green',
    category: 'ISOLATE PROTEIN',
    flavour: 'MATCHA VANILLA',
    image: isoGreenImg,
    price: 54,
    isNew: true,
    description:
      'Cold-filtered whey isolate for rapid lean recovery. Smooth, zero-bloat formula built for daily strength work.',
    features: [
      { icon: 'protein', title: '25G Isolate Protein', subtitle: 'PURE COLD-FILTERED' },
      { icon: 'droplet', title: 'Fast Absorption', subtitle: 'LIGHT ON DIGESTION' },
      { icon: 'shield', title: 'Low Carb & Sugar', subtitle: 'CLEAN DAILY MACRO' },
    ],
    facts: {
      servingSize: '30g (1 scoop)',
      primaryLabel: 'Protein',
      primaryAmount: '25g',
      calories: '110 kcal',
      sugar: '0.8g',
      servingsPerTub: 30,
      bestTime: 'Within 30 min post-workout',
      keyIngredients: ['Cross-flow whey isolate', 'Natural matcha', 'Digestive enzymes'],
    },
    theme: {
      bgA: '#D2E7D6',
      bgB: '#C3DEC9',
      bgDeep: '#97BF9F',
      glow: '#EEF8F0',
      ink: '#143321',
      sub: '#3A5E47',
      esp: '#123823',
      gold: '#D8F59C',
      burnt: '#1D7C49',
      tip: '#5F9974',
      pale: '#B1D1B8',
      sh: '#7CA487',
      disc: '#C6E0CB',
      keyInk: '#E8F7EC',
      hexS: '#F1FBF3',
    },
  },
  {
    id: 'pre-ember',
    code: '02',
    wordLeft: 'PRE',
    wordRight: 'EMBER',
    name: 'Pre Ember',
    category: 'PRE-WORKOUT',
    flavour: 'BLOOD ORANGE',
    image: preEmberImg,
    price: 39,
    isNew: true,
    description:
      'High-output focus and clean blood flow without the crash. Mixed for heavy compound sessions and late PR attempts.',
    features: [
      { icon: 'flame', title: 'Explosive Drive', subtitle: '200MG NATURAL CAFFEINE' },
      { icon: 'pulse', title: 'Citrulline Pump', subtitle: '6G NITRIC SUPPORT' },
      { icon: 'bolt', title: 'Zero Crash Curve', subtitle: 'SMOOTH L-THEANINE' },
    ],
    facts: {
      servingSize: '12g (1 scoop)',
      primaryLabel: 'Citrulline Malate',
      primaryAmount: '6g',
      calories: '15 kcal',
      sugar: '0g',
      servingsPerTub: 30,
      bestTime: '20 min before training',
      keyIngredients: ['L-Citrulline', 'Beta-Alanine', 'Natural caffeine + L-Theanine'],
    },
    theme: {
      bgA: '#F1C59E',
      bgB: '#E9B990',
      bgDeep: '#C98A5C',
      glow: '#FCE6CE',
      ink: '#3A1D0E',
      sub: '#6B3D24',
      esp: '#3E1A0C',
      gold: '#FFD27A',
      burnt: '#B83F14',
      tip: '#B07046',
      pale: '#E2AC82',
      sh: '#B4794E',
      disc: '#ECC099',
      keyInk: '#FFF0E2',
      hexS: '#FFF4EA',
    },
  },
  {
    id: 'bcaa-aqua',
    code: '03',
    wordLeft: 'BCAA',
    wordRight: 'AQUA',
    name: 'BCAA Aqua',
    category: 'INTRA-WORKOUT',
    flavour: 'GLACIER BERRY',
    image: bcaaAquaImg,
    price: 34,
    isNew: false,
    description:
      'Crisp 2:1:1 amino blend stacked with sea electrolytes to keep sets sharp and hydration locked from first warm-up to cooldown.',
    features: [
      { icon: 'droplet', title: 'Sea Electrolytes', subtitle: 'REPLENISH EVERY SET' },
      { icon: 'shield', title: '7G Vegan BCAAs', subtitle: '2:1:1 LEUCINE RATIO' },
      { icon: 'pulse', title: 'Crisp Zero Sugar', subtitle: 'INTRA-WORKOUT SIP' },
    ],
    facts: {
      servingSize: '11g (1 scoop)',
      primaryLabel: 'BCAA 2:1:1',
      primaryAmount: '7g',
      calories: '10 kcal',
      sugar: '0g',
      servingsPerTub: 30,
      bestTime: 'Sip during your session',
      keyIngredients: ['L-Leucine, Isoleucine, Valine', 'Pink salt & potassium', 'Coconut water'],
    },
    theme: {
      bgA: '#CFE7F3',
      bgB: '#BDDBEB',
      bgDeep: '#8AB8D3',
      glow: '#EEF8FD',
      ink: '#103044',
      sub: '#355D75',
      esp: '#0E3349',
      gold: '#A3F0FF',
      burnt: '#0E6E9E',
      tip: '#5A90AD',
      pale: '#A8CDE0',
      sh: '#74A3BC',
      disc: '#C3E0EF',
      keyInk: '#E8F7FE',
      hexS: '#F2FAFE',
    },
  },
  {
    id: 'rest-lilac',
    code: '04',
    wordLeft: 'REST',
    wordRight: 'LILAC',
    name: 'Rest Lilac',
    category: 'NIGHT CASEIN',
    flavour: 'LAVENDER CREAM',
    image: restLilacImg,
    price: 49,
    isNew: false,
    description:
      'Slow-release micellar casein crafted for overnight repair. Feeds your muscles up to 8 hours while you sleep deep.',
    features: [
      { icon: 'moon', title: '8-Hour Release', subtitle: 'MICELLAR NIGHT FUEL' },
      { icon: 'protein', title: '24G Slow Protein', subtitle: 'ANTI-CATABOLIC SUPPORT' },
      { icon: 'shield', title: 'Velvet Texture', subtitle: 'MIXES LIKE A SHAKE' },
    ],
    facts: {
      servingSize: '33g (1 scoop)',
      primaryLabel: 'Micellar Casein',
      primaryAmount: '24g',
      calories: '120 kcal',
      sugar: '1g',
      servingsPerTub: 30,
      bestTime: 'Before bed',
      keyIngredients: ['Micellar casein', 'Magnesium glycinate', 'Natural vanilla bean'],
    },
    theme: {
      bgA: '#DFD6F1',
      bgB: '#D2C6EC',
      bgDeep: '#A894D1',
      glow: '#F4F0FC',
      ink: '#2A1D42',
      sub: '#544273',
      esp: '#2F194D',
      gold: '#E3CCFF',
      burnt: '#6C39A6',
      tip: '#7C67A3',
      pale: '#C3B5E0',
      sh: '#927FB8',
      disc: '#D6CBF0',
      keyInk: '#F4EEFF',
      hexS: '#F7F3FD',
    },
  },
  {
    id: 'whey-ruby',
    code: '05',
    wordLeft: 'WHEY',
    wordRight: 'RUBY',
    name: 'Whey Ruby',
    category: 'PURE BLEND',
    flavour: 'CHERRY CACAO',
    image: wheyRubyImg,
    price: 46,
    isNew: true,
    description:
      'Everyday whey concentrate and isolate blend with rich dessert taste and balanced amino profile for consistent gains.',
    features: [
      { icon: 'protein', title: '24G Whey Blend', subtitle: 'COMPLETE AMINO PROFILE' },
      { icon: 'flame', title: '5.5G BCAAs', subtitle: 'EVERYDAY RECOVERY' },
      { icon: 'droplet', title: 'Rich Mixability', subtitle: 'ZERO CLUMPS IN WATER' },
    ],
    facts: {
      servingSize: '32g (1 scoop)',
      primaryLabel: 'Whey Blend',
      primaryAmount: '24g',
      calories: '125 kcal',
      sugar: '1.5g',
      servingsPerTub: 30,
      bestTime: 'Post-workout or morning shake',
      keyIngredients: ['Whey isolate & concentrate', 'Dutch cacao', 'Cherry extract'],
    },
    theme: {
      bgA: '#DFABA9',
      bgB: '#D39C9F',
      bgDeep: '#AD6D75',
      glow: '#F4D8DA',
      ink: '#3C121B',
      sub: '#6E323D',
      esp: '#45111B',
      gold: '#FFD2D8',
      burnt: '#9E1B32',
      tip: '#9D5D66',
      pale: '#CE9298',
      sh: '#9F6269',
      disc: '#D9A5A8',
      keyInk: '#FCEBEF',
      hexS: '#FDF2F4',
    },
  },
  {
    id: 'mass-gold',
    code: '06',
    wordLeft: 'MASS',
    wordRight: 'GOLD',
    name: 'Mass Gold',
    category: 'CLEAN GAINER',
    flavour: 'SALTED CARAMEL',
    image: massGoldImg,
    price: 58,
    isNew: false,
    description:
      'Whole-food oats, whey protein, and healthy fats built to add clean lean size without sugar spikes or heavy stomach feel.',
    features: [
      { icon: 'scale', title: '640 Clean Kcal', subtitle: 'OATS + COMPLEX CARBS' },
      { icon: 'protein', title: '42G Protein', subtitle: 'DUAL-PHASE GROWTH' },
      { icon: 'bolt', title: 'Healthy Fats', subtitle: 'MCT & FLAX OIL' },
    ],
    facts: {
      servingSize: '150g (2 scoops)',
      primaryLabel: 'Protein / Carbs',
      primaryAmount: '42g / 92g',
      calories: '640 kcal',
      sugar: '4g',
      servingsPerTub: 16,
      bestTime: 'After training or between meals',
      keyIngredients: ['Fine-ground oats', 'Whey & milk protein', 'MCT powder'],
    },
    theme: {
      bgA: '#E7CEA9',
      bgB: '#DEC096',
      bgDeep: '#BA9463',
      glow: '#F7E9D4',
      ink: '#3A2611',
      sub: '#694927',
      esp: '#3D250E',
      gold: '#FFE2A6',
      burnt: '#9E5D14',
      tip: '#A17E51',
      pale: '#D6B688',
      sh: '#A88456',
      disc: '#E2C69E',
      keyInk: '#FFF5E5',
      hexS: '#FFF8ED',
    },
  },
  {
    id: 'dusk-nitro',
    code: '07',
    wordLeft: 'DUSK',
    wordRight: 'NITRO',
    name: 'Dusk Nitro',
    category: 'STIM-FREE PUMP',
    flavour: 'DARK YUZU',
    image: duskNitroImg,
    price: 44,
    isNew: true,
    description:
      'Stim-free nitric oxide matrix for skin-splitting vascular pumps during evening lifts — zero jitters, deep sleep intact.',
    features: [
      { icon: 'pulse', title: '8G Pure Pump', subtitle: 'CITRULLINE + NITRATES' },
      { icon: 'moon', title: 'Zero Caffeine', subtitle: 'LATE-NIGHT FRIENDLY' },
      { icon: 'droplet', title: 'Hyper Hydration', subtitle: 'GLYCEROL & TAURINE' },
    ],
    facts: {
      servingSize: '14g (1 scoop)',
      primaryLabel: 'Pump Complex',
      primaryAmount: '8g',
      calories: '15 kcal',
      sugar: '0g',
      servingsPerTub: 30,
      bestTime: '25 min before evening workouts',
      keyIngredients: ['L-Citrulline', 'Glycerol monostearate', 'Beetroot extract'],
    },
    theme: {
      bgA: '#334272',
      bgB: '#283662',
      bgDeep: '#182140',
      glow: '#4C5E99',
      ink: '#F3F5FA',
      sub: '#B3BEE0',
      esp: '#E5BE5C',
      gold: '#17203D',
      burnt: '#E5BE5C',
      tip: '#697BB0',
      pale: '#425387',
      sh: '#111830',
      disc: '#334270',
      keyInk: '#17203D',
      hexS: '#212D52',
      isDark: true,
    },
  },
];

export const PROTEIN_ITEMS = SUPPLEMENTS;

export const FREE_SHIPPING_THRESHOLD = 150;
export const BASE_MEMBER_POINTS = 2230;
export const INITIAL_STACK_SUBTOTAL = 96;
