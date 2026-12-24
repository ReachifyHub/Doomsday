export const AUDIO_DURATION = 93.03;

export type SceneId =
  | 'void_pod'
  | 'tva_lab'
  | 'yggdrasil'
  | 'multiverse'
  | 'latveria_duel'
  | 'mjolnir_sacrifice'
  | 'battleworld'
  | 'pod_crash';

export type CameraEase = 'whip' | 'snap' | 'drift' | 'dolly' | 'macro' | 'orbit';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface MoodPalette {
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  keyColor: string;
  fillColor: string;
  rimColor: string;
  groundColor: string;
  groundShadow: string;
  hatchColor: string;
  accent: string;
  monochrome: number; // 0 = full color, 1 = stark halftone noir
  drama: number; // 0 = calm, 1 = intense radial ink speedlines
  panelFrame: number; // 0 = full bleed, 1 = crisp comic panel cutout border
  iris: number; // 0 = open, 1 = tight dramatic vignette
  keyIntensity: number;
  exposure: number;
}

export interface ActDefinition {
  id: SceneId;
  title: string;
  start: number;
  end: number;
  swatch: string;
}

export interface ShotCue {
  id: string;
  scene: SceneId;
  actTitle: string;
  start: number;
  end: number;
  caption: string;
  highlight: string;
  highlightColor: string;
  stamp?: string;
  stampSub?: string;
  ease: CameraEase;
  camStart: Vec3Tuple;
  camEnd: Vec3Tuple;
  targetStart: Vec3Tuple;
  targetEnd: Vec3Tuple;
  fovStart: number;
  fovEnd: number;
  rollStart: number; // degrees
  rollEnd: number; // degrees
  shake: number; // peak impact shake trauma (0..1)
  shakeAt?: number; // normalized time within shot (0..1)
  flashAt?: number; // normalized time within shot (0..1) for comic impact flash
  flashColor?: string;
  palette: MoodPalette;
  stageBeat: string;
}

export const ACTS: ActDefinition[] = [
  { id: 'void_pod', title: 'Distress Call', start: 0, end: 10.0, swatch: '#58789e' },
  { id: 'tva_lab', title: 'Earth-828 Origin', start: 10.0, end: 22.25, swatch: '#d99844' },
  { id: 'yggdrasil', title: 'World Heart', start: 22.25, end: 31.0, swatch: '#3e9f76' },
  { id: 'multiverse', title: 'Collapse', start: 31.0, end: 38.25, swatch: '#c44c47' },
  { id: 'latveria_duel', title: 'Latveria Duel', start: 38.25, end: 51.25, swatch: '#5ca9c8' },
  { id: 'mjolnir_sacrifice', title: 'The Sacrifice', start: 51.25, end: 65.0, swatch: '#8f6999' },
  { id: 'battleworld', title: 'Battleworld', start: 65.0, end: 81.75, swatch: '#e5cf9c' },
  { id: 'pod_crash', title: 'Stark Solutions', start: 81.75, end: AUDIO_DURATION, swatch: '#d46b3b' },
];

const PALETTE_VOID: MoodPalette = {
  skyTop: '#0d1526',
  skyHorizon: '#23324a',
  fogColor: '#1a263b',
  keyColor: '#d7e6ff',
  fillColor: '#314566',
  rimColor: '#e85b4c',
  groundColor: '#1d2838',
  groundShadow: '#0b1019',
  hatchColor: '#0e131d',
  accent: '#e85b4c',
  monochrome: 0.05,
  drama: 0.12,
  panelFrame: 0,
  iris: 0.35,
  keyIntensity: 2.0,
  exposure: 1.05,
};

const PALETTE_VOID_SPOILER: MoodPalette = {
  skyTop: '#161b26',
  skyHorizon: '#353d4c',
  fogColor: '#252c38',
  keyColor: '#f3d07a',
  fillColor: '#3b4352',
  rimColor: '#e85b4c',
  groundColor: '#202630',
  groundShadow: '#0e1015',
  hatchColor: '#111114',
  accent: '#f5b942',
  monochrome: 0.42,
  drama: 0.55,
  panelFrame: 0.85,
  iris: 0.5,
  keyIntensity: 2.2,
  exposure: 1.08,
};

const PALETTE_TVA_WARM: MoodPalette = {
  skyTop: '#8d6535',
  skyHorizon: '#e5c896',
  fogColor: '#c9a672',
  keyColor: '#ffe3ad',
  fillColor: '#6f5c43',
  rimColor: '#e08934',
  groundColor: '#c4a16f',
  groundShadow: '#493520',
  hatchColor: '#23180c',
  accent: '#d9832b',
  monochrome: 0.0,
  drama: 0.18,
  panelFrame: 0.25,
  iris: 0.2,
  keyIntensity: 2.4,
  exposure: 1.08,
};

const PALETTE_BLAST_NOIR: MoodPalette = {
  skyTop: '#171717',
  skyHorizon: '#424242',
  fogColor: '#2a2a2a',
  keyColor: '#fff5e0',
  fillColor: '#3a3a3a',
  rimColor: '#ef5b36',
  groundColor: '#525252',
  groundShadow: '#0e0e0e',
  hatchColor: '#0c0c0c',
  accent: '#ef5b36',
  monochrome: 0.92,
  drama: 0.95,
  panelFrame: 0,
  iris: 0.6,
  keyIntensity: 2.6,
  exposure: 1.12,
};

const PALETTE_YGGDRASIL: MoodPalette = {
  skyTop: '#0a2220',
  skyHorizon: '#1f5948',
  fogColor: '#133b32',
  keyColor: '#d9ffd9',
  fillColor: '#1d4f4a',
  rimColor: '#f5cb5c',
  groundColor: '#153a32',
  groundShadow: '#071714',
  hatchColor: '#081813',
  accent: '#4cd996',
  monochrome: 0.0,
  drama: 0.35,
  panelFrame: 0,
  iris: 0.28,
  keyIntensity: 2.35,
  exposure: 1.08,
};

const PALETTE_YGGDRASIL_RIP: MoodPalette = {
  skyTop: '#111618',
  skyHorizon: '#2a4d42',
  fogColor: '#182b27',
  keyColor: '#caffdb',
  fillColor: '#243a35',
  rimColor: '#e85b4c',
  groundColor: '#182420',
  groundShadow: '#080b0a',
  hatchColor: '#0b0e0d',
  accent: '#f5b942',
  monochrome: 0.32,
  drama: 0.85,
  panelFrame: 0,
  iris: 0.48,
  keyIntensity: 2.5,
  exposure: 1.12,
};

const PALETTE_MULTIVERSE_SHATTER: MoodPalette = {
  skyTop: '#1d1016',
  skyHorizon: '#5d262b',
  fogColor: '#36181c',
  keyColor: '#ffd4b8',
  fillColor: '#352236',
  rimColor: '#ff5d4d',
  groundColor: '#281720',
  groundShadow: '#0c0609',
  hatchColor: '#11070a',
  accent: '#ff5d4d',
  monochrome: 0.14,
  drama: 0.72,
  panelFrame: 0.75,
  iris: 0.42,
  keyIntensity: 2.4,
  exposure: 1.08,
};

const PALETTE_MULTIVERSE_SURVIVORS: MoodPalette = {
  skyTop: '#111b2a',
  skyHorizon: '#314c63',
  fogColor: '#1e3042',
  keyColor: '#e8f1fa',
  fillColor: '#2b4059',
  rimColor: '#56c298',
  groundColor: '#1f2d3b',
  groundShadow: '#0b1016',
  hatchColor: '#0d131a',
  accent: '#7cd9c4',
  monochrome: 0.08,
  drama: 0.28,
  panelFrame: 0.65,
  iris: 0.3,
  keyIntensity: 2.15,
  exposure: 1.06,
};

const PALETTE_LATVERIA: MoodPalette = {
  skyTop: '#182433',
  skyHorizon: '#4e6375',
  fogColor: '#324252',
  keyColor: '#9ee6ff',
  fillColor: '#34475a',
  rimColor: '#e89b45',
  groundColor: '#4c5761',
  groundShadow: '#131920',
  hatchColor: '#101419',
  accent: '#59d2ff',
  monochrome: 0.06,
  drama: 0.5,
  panelFrame: 0,
  iris: 0.3,
  keyIntensity: 2.35,
  exposure: 1.1,
};

const PALETTE_MASK_FREEZE: MoodPalette = {
  skyTop: '#181818',
  skyHorizon: '#5c5c5c',
  fogColor: '#323232',
  keyColor: '#ffffff',
  fillColor: '#454545',
  rimColor: '#f5b942',
  groundColor: '#666666',
  groundShadow: '#0a0a0a',
  hatchColor: '#0c0c0c',
  accent: '#f5b942',
  monochrome: 0.96,
  drama: 1.0,
  panelFrame: 0,
  iris: 0.68,
  keyIntensity: 2.7,
  exposure: 1.15,
};

const PALETTE_DOOM_BLAST: MoodPalette = {
  skyTop: '#160b0f',
  skyHorizon: '#4b2421',
  fogColor: '#2c1515',
  keyColor: '#ffdfc2',
  fillColor: '#2b473a',
  rimColor: '#4dff9b',
  groundColor: '#332928',
  groundShadow: '#0c0808',
  hatchColor: '#0e0a0a',
  accent: '#4dff9b',
  monochrome: 0.45,
  drama: 0.98,
  panelFrame: 0,
  iris: 0.55,
  keyIntensity: 2.65,
  exposure: 1.12,
};

const PALETTE_MJOLNIR_ASH: MoodPalette = {
  skyTop: '#262426',
  skyHorizon: '#686058',
  fogColor: '#4a4540',
  keyColor: '#e9dfd0',
  fillColor: '#42474f',
  rimColor: '#9eb6cc',
  groundColor: '#5c554d',
  groundShadow: '#1a1714',
  hatchColor: '#161412',
  accent: '#d9a452',
  monochrome: 0.58,
  drama: 0.35,
  panelFrame: 0,
  iris: 0.44,
  keyIntensity: 2.0,
  exposure: 1.05,
};

const PALETTE_SACRIFICE: MoodPalette = {
  skyTop: '#211428',
  skyHorizon: '#6e3b5c',
  fogColor: '#43253b',
  keyColor: '#ffd994',
  fillColor: '#4b2f59',
  rimColor: '#ef6351',
  groundColor: '#3a2b3e',
  groundShadow: '#130b16',
  hatchColor: '#120a14',
  accent: '#f5b942',
  monochrome: 0.1,
  drama: 0.75,
  panelFrame: 0,
  iris: 0.5,
  keyIntensity: 2.5,
  exposure: 1.12,
};

const PALETTE_BATTLEWORLD_IVORY: MoodPalette = {
  skyTop: '#8aa4bf',
  skyHorizon: '#e8dcc3',
  fogColor: '#d9ccb0',
  keyColor: '#f5e7c9',
  fillColor: '#6d88a6',
  rimColor: '#c98e29',
  groundColor: '#d4c4a2',
  groundShadow: '#4f432e',
  hatchColor: '#211b12',
  accent: '#c98e29',
  monochrome: 0.0,
  drama: 0.16,
  panelFrame: 0,
  iris: 0.16,
  keyIntensity: 1.85,
  exposure: 0.96,
};

const PALETTE_ARENA_OCHRE: MoodPalette = {
  skyTop: '#9c6a43',
  skyHorizon: '#e5be8a',
  fogColor: '#cf9e68',
  keyColor: '#ffe8bd',
  fillColor: '#69727a',
  rimColor: '#d45a3a',
  groundColor: '#c78c52',
  groundShadow: '#472c18',
  hatchColor: '#22150c',
  accent: '#d45a3a',
  monochrome: 0.05,
  drama: 0.45,
  panelFrame: 0,
  iris: 0.28,
  keyIntensity: 2.4,
  exposure: 1.1,
};

const PALETTE_POD_CRASH: MoodPalette = {
  skyTop: '#243c4a',
  skyHorizon: '#c98350',
  fogColor: '#8c664a',
  keyColor: '#ffe1b5',
  fillColor: '#3a5d70',
  rimColor: '#ff7d3b',
  groundColor: '#9e7552',
  groundShadow: '#2b1e14',
  hatchColor: '#19110b',
  accent: '#ff7d3b',
  monochrome: 0.08,
  drama: 0.78,
  panelFrame: 0,
  iris: 0.36,
  keyIntensity: 2.55,
  exposure: 1.12,
};

const PALETTE_STARK_REVEAL: MoodPalette = {
  skyTop: '#161b24',
  skyHorizon: '#3c4a5c',
  fogColor: '#252e3a',
  keyColor: '#ffd480',
  fillColor: '#324861',
  rimColor: '#59d2ff',
  groundColor: '#3a322d',
  groundShadow: '#0d0d0f',
  hatchColor: '#0c0d10',
  accent: '#59d2ff',
  monochrome: 0.25,
  drama: 0.88,
  panelFrame: 0,
  iris: 0.58,
  keyIntensity: 2.6,
  exposure: 1.14,
};

export const SHOT_CUES: ShotCue[] = [
  // ACT 1: Void Escape Pod (0.00 - 10.00)
  {
    id: 's01_pod_drift',
    scene: 'void_pod',
    actTitle: 'Distress Call',
    start: 0.0,
    end: 5.95,
    caption: 'An escape pod drifts through space, sending out a distress call nobody answers.',
    highlight: 'distress call',
    highlightColor: '#e85b4c',
    stamp: 'OPENING',
    stampSub: 'DEEP VOID',
    ease: 'drift',
    camStart: { x: 6.2, y: 2.0, z: 9.2 },
    camEnd: { x: 2.6, y: 1.0, z: 5.2 },
    targetStart: { x: 0, y: 0.2, z: 0 },
    targetEnd: { x: 0.1, y: 0.1, z: 0 },
    fovStart: 42,
    fovEnd: 38,
    rollStart: -4,
    rollEnd: 2,
    shake: 0,
    palette: PALETTE_VOID,
    stageBeat: 'drift_beacon',
  },
  {
    id: 's02_pod_beacon',
    scene: 'void_pod',
    actTitle: 'Distress Call',
    start: 5.95,
    end: 8.4,
    caption: 'By the end of the movie, you see why it matters.',
    highlight: 'why it matters.',
    highlightColor: '#f5b942',
    stamp: 'SIGNAL LOST',
    stampSub: 'NO RESPONSE',
    ease: 'snap',
    camStart: { x: 1.2, y: 0.5, z: 4.5 },
    camEnd: { x: -2.2, y: -0.4, z: 3.1 },
    targetStart: { x: 0.0, y: 0.15, z: 0 },
    targetEnd: { x: -0.2, y: 0.25, z: 0 },
    fovStart: 36,
    fovEnd: 30,
    rollStart: 2,
    rollEnd: -3,
    shake: 0.12,
    shakeAt: 0.25,
    palette: PALETTE_VOID,
    stageBeat: 'beacon_zoom',
  },
  {
    id: 's03_spoiler',
    scene: 'void_pod',
    actTitle: 'Distress Call',
    start: 8.4,
    end: 10.0,
    caption: 'Quick spoiler warning.',
    highlight: 'spoiler warning.',
    highlightColor: '#f5b942',
    stamp: 'FILE 01',
    stampSub: 'CLASSIFIED',
    ease: 'whip',
    camStart: { x: -2.2, y: -0.4, z: 3.1 },
    camEnd: { x: 0.0, y: 0.15, z: 2.3 },
    targetStart: { x: -0.2, y: 0.25, z: 0 },
    targetEnd: { x: 0, y: 0.15, z: 0 },
    fovStart: 30,
    fovEnd: 26,
    rollStart: -3,
    rollEnd: 0,
    shake: 0.3,
    shakeAt: 0.05,
    flashAt: 0.02,
    flashColor: '#f5b942',
    palette: PALETTE_VOID_SPOILER,
    stageBeat: 'spoiler_card',
  },

  // ACT 2: Earth-828 Origin & Blast (10.00 - 22.25)
  {
    id: 's04_doom_rampage',
    scene: 'tva_lab',
    actTitle: 'Earth-828 Origin',
    start: 10.0,
    end: 14.0,
    caption: "Doctor Doom's whole rampage starts because of Steve Rogers and Peggy Carter.",
    highlight: 'Steve Rogers',
    highlightColor: '#f5b942',
    stamp: 'EARTH-828',
    stampSub: 'ORIGIN',
    ease: 'whip',
    camStart: { x: -5.8, y: 1.9, z: 7.4 },
    camEnd: { x: -1.8, y: 1.6, z: 5.1 },
    targetStart: { x: -1.2, y: 1.4, z: 0 },
    targetEnd: { x: -1.3, y: 1.45, z: -0.2 },
    fovStart: 42,
    fovEnd: 35,
    rollStart: -5,
    rollEnd: 0,
    shake: 0.15,
    shakeAt: 0.05,
    palette: PALETTE_TVA_WARM,
    stageBeat: 'couple_reveal',
  },
  {
    id: 's05_tva_door',
    scene: 'tva_lab',
    actTitle: 'Earth-828 Origin',
    start: 14.0,
    end: 16.9,
    caption: 'When they hid on Earth-828 from the TVA,',
    highlight: 'TVA,',
    highlightColor: '#f5b942',
    stamp: 'TIMEDOOR',
    stampSub: 'BREACH',
    ease: 'dolly',
    camStart: { x: -1.8, y: 1.6, z: 5.1 },
    camEnd: { x: 1.4, y: 1.9, z: 6.4 },
    targetStart: { x: -1.3, y: 1.45, z: -0.2 },
    targetEnd: { x: 0.2, y: 1.5, z: -0.5 },
    fovStart: 35,
    fovEnd: 40,
    rollStart: 0,
    rollEnd: 2,
    shake: 0.1,
    palette: PALETTE_TVA_WARM,
    stageBeat: 'tva_breach',
  },
  {
    id: 's06_wrecked_exp',
    scene: 'tva_lab',
    actTitle: 'Earth-828 Origin',
    start: 16.9,
    end: 19.0,
    caption: "their arrival wrecked Doom's experiment.",
    highlight: 'wrecked',
    highlightColor: '#ef5b36',
    stamp: 'ERROR',
    stampSub: 'CRITICAL',
    ease: 'snap',
    camStart: { x: 2.2, y: 2.1, z: 5.4 },
    camEnd: { x: 2.6, y: 1.3, z: 3.6 },
    targetStart: { x: 1.8, y: 1.5, z: -0.4 },
    targetEnd: { x: 1.9, y: 1.6, z: -0.6 },
    fovStart: 42,
    fovEnd: 33,
    rollStart: 3,
    rollEnd: -6,
    shake: 0.55,
    shakeAt: 0.35,
    flashAt: 0.35,
    flashColor: '#ffbe66',
    palette: PALETTE_TVA_WARM,
    stageBeat: 'experiment_overload',
  },
  {
    id: 's07_blast_noir',
    scene: 'tva_lab',
    actTitle: 'Earth-828 Origin',
    start: 19.0,
    end: 22.25,
    caption: 'The blast scarred his face and killed his wife and son.',
    highlight: 'scarred his face',
    highlightColor: '#ef5b36',
    stamp: 'CASUALTY',
    stampSub: 'DAY ZERO',
    ease: 'macro',
    camStart: { x: 2.8, y: 1.55, z: 3.0 },
    camEnd: { x: 2.0, y: 1.72, z: 1.85 },
    targetStart: { x: 1.9, y: 1.55, z: -0.5 },
    targetEnd: { x: 1.9, y: 1.62, z: -0.5 },
    fovStart: 34,
    fovEnd: 26,
    rollStart: -6,
    rollEnd: -1,
    shake: 0.9,
    shakeAt: 0.04,
    flashAt: 0.02,
    flashColor: '#ffffff',
    palette: PALETTE_BLAST_NOIR,
    stageBeat: 'blast_aftermath',
  },

  // ACT 3: Yggdrasil & World Heart (22.25 - 31.00)
  {
    id: 's08_payback_tree',
    scene: 'yggdrasil',
    actTitle: 'World Heart',
    start: 22.25,
    end: 25.55,
    caption: 'So Doom decides to take down the entire multiverse as payback.',
    highlight: 'multiverse',
    highlightColor: '#4cd996',
    stamp: 'YGGDRASIL',
    stampSub: 'PAYBACK',
    ease: 'whip',
    camStart: { x: 0.0, y: 0.7, z: 10.6 },
    camEnd: { x: -3.2, y: 2.6, z: 7.8 },
    targetStart: { x: 0, y: 2.8, z: 0 },
    targetEnd: { x: 0, y: 3.0, z: 0 },
    fovStart: 50,
    fovEnd: 42,
    rollStart: 0,
    rollEnd: -3,
    shake: 0.25,
    shakeAt: 0.06,
    palette: PALETTE_YGGDRASIL,
    stageBeat: 'tree_establishing',
  },
  {
    id: 's09_kills_loki',
    scene: 'yggdrasil',
    actTitle: 'World Heart',
    start: 25.55,
    end: 26.85,
    caption: 'He kills Loki,',
    highlight: 'kills Loki,',
    highlightColor: '#ef5b36',
    stamp: 'FALL',
    stampSub: 'THRONEROOM',
    ease: 'snap',
    camStart: { x: -3.0, y: 1.5, z: 4.5 },
    camEnd: { x: -1.6, y: 1.15, z: 2.8 },
    targetStart: { x: -1.35, y: 1.1, z: 0.9 },
    targetEnd: { x: -1.35, y: 0.9, z: 0.9 },
    fovStart: 36,
    fovEnd: 29,
    rollStart: -4,
    rollEnd: 6,
    shake: 0.75,
    shakeAt: 0.25,
    flashAt: 0.24,
    flashColor: '#ef5b36',
    palette: PALETTE_YGGDRASIL_RIP,
    stageBeat: 'loki_fall',
  },
  {
    id: 's10_world_heart',
    scene: 'yggdrasil',
    actTitle: 'World Heart',
    start: 26.85,
    end: 31.0,
    caption: 'rips the World Heart out of Yggdrasil, then uses it to collapse reality.',
    highlight: 'World Heart',
    highlightColor: '#f5b942',
    stamp: 'WORLD HEART',
    stampSub: 'EXTRACTED',
    ease: 'macro',
    camStart: { x: 2.2, y: 2.2, z: 4.8 },
    camEnd: { x: 0.4, y: 2.8, z: 2.9 },
    targetStart: { x: 0, y: 2.8, z: 0.2 },
    targetEnd: { x: 0, y: 2.9, z: 0.3 },
    fovStart: 42,
    fovEnd: 32,
    rollStart: 4,
    rollEnd: -5,
    shake: 0.85,
    shakeAt: 0.42,
    flashAt: 0.42,
    flashColor: '#a6ffcf',
    palette: PALETTE_YGGDRASIL_RIP,
    stageBeat: 'heart_rip',
  },

  // ACT 4: Multiverse Collapse (31.00 - 38.25)
  {
    id: 's11_xmen_destroy',
    scene: 'multiverse',
    actTitle: 'Collapse',
    start: 31.0,
    end: 34.15,
    caption: "He destroys the X-Men's universe, Earth-10005,",
    highlight: 'Earth-10005,',
    highlightColor: '#ff5d4d',
    stamp: 'EARTH-10005',
    stampSub: 'ERASED',
    ease: 'whip',
    camStart: { x: 5.5, y: 2.8, z: 9.0 },
    camEnd: { x: 1.5, y: 1.2, z: 6.1 },
    targetStart: { x: 0, y: 0.2, z: 0 },
    targetEnd: { x: 0, y: 0.1, z: 0 },
    fovStart: 45,
    fovEnd: 38,
    rollStart: -3,
    rollEnd: 5,
    shake: 0.88,
    shakeAt: 0.32,
    flashAt: 0.3,
    flashColor: '#ff8a73',
    palette: PALETTE_MULTIVERSE_SHATTER,
    stageBeat: 'earth_10005_shatter',
  },
  {
    id: 's12_two_earths',
    scene: 'multiverse',
    actTitle: 'Collapse',
    start: 34.15,
    end: 38.25,
    caption: 'leaving only Earth-616 and Earth-828.',
    highlight: '616 and Earth-828.',
    highlightColor: '#7cd9c4',
    stamp: '2 REMAIN',
    stampSub: '616 / 828',
    ease: 'orbit',
    camStart: { x: -3.2, y: 2.0, z: 7.2 },
    camEnd: { x: 3.4, y: 1.8, z: 7.4 },
    targetStart: { x: 0, y: 0.2, z: 0 },
    targetEnd: { x: 0, y: 0.2, z: 0 },
    fovStart: 38,
    fovEnd: 40,
    rollStart: 2,
    rollEnd: -1,
    shake: 0.15,
    palette: PALETTE_MULTIVERSE_SURVIVORS,
    stageBeat: 'two_earths_orbit',
  },

  // ACT 5: Latveria Duel (38.25 - 51.25)
  {
    id: 's13_thor_odinforce',
    scene: 'latveria_duel',
    actTitle: 'Latveria Duel',
    start: 38.25,
    end: 41.8,
    caption: 'In Latveria, Thor taps into the Odinforce and starts beating him.',
    highlight: 'Odinforce',
    highlightColor: '#59d2ff',
    stamp: 'LATVERIA',
    stampSub: 'ODINFORCE',
    ease: 'whip',
    camStart: { x: -6.2, y: 1.1, z: 6.2 },
    camEnd: { x: -2.4, y: 1.8, z: 4.5 },
    targetStart: { x: -0.4, y: 1.35, z: 0 },
    targetEnd: { x: 0.2, y: 1.45, z: 0 },
    fovStart: 46,
    fovEnd: 36,
    rollStart: -5,
    rollEnd: 4,
    shake: 0.6,
    shakeAt: 0.55,
    flashAt: 0.55,
    flashColor: '#99eeff',
    palette: PALETTE_LATVERIA,
    stageBeat: 'odinforce_clash',
  },
  {
    id: 's14_mask_pull',
    scene: 'latveria_duel',
    actTitle: 'Latveria Duel',
    start: 41.8,
    end: 46.15,
    caption: "He pulls off Doom's mask, sees Tony Stark's face underneath, and freezes.",
    highlight: "Tony Stark's face",
    highlightColor: '#f5b942',
    stamp: 'UNMASKED',
    stampSub: 'WAIT...',
    ease: 'macro',
    camStart: { x: -1.1, y: 1.7, z: 4.0 },
    camEnd: { x: 0.9, y: 1.72, z: 1.9 },
    targetStart: { x: 0.75, y: 1.68, z: 0 },
    targetEnd: { x: 0.95, y: 1.7, z: 0 },
    fovStart: 36,
    fovEnd: 24,
    rollStart: 3,
    rollEnd: 0,
    shake: 0.3,
    shakeAt: 0.22,
    palette: PALETTE_LATVERIA,
    stageBeat: 'mask_pull',
  },
  {
    id: 's15_stark_freeze',
    scene: 'latveria_duel',
    actTitle: 'Latveria Duel',
    start: 46.15,
    end: 47.3,
    caption: 'Stark?',
    highlight: 'Stark?',
    highlightColor: '#f5b942',
    stamp: 'FREEZE',
    stampSub: '0.4 SEC',
    ease: 'snap',
    camStart: { x: 0.65, y: 1.72, z: 2.35 },
    camEnd: { x: 0.72, y: 1.74, z: 1.88 },
    targetStart: { x: 0.92, y: 1.68, z: 0 },
    targetEnd: { x: 0.94, y: 1.7, z: 0 },
    fovStart: 28,
    fovEnd: 24,
    rollStart: 0,
    rollEnd: -2,
    shake: 0.08,
    flashAt: 0.04,
    flashColor: '#ffffff',
    palette: PALETTE_MASK_FREEZE,
    stageBeat: 'stark_freeze',
  },
  {
    id: 's16_pause_kills',
    scene: 'latveria_duel',
    actTitle: 'Latveria Duel',
    start: 47.3,
    end: 48.65,
    caption: 'That pause gets him killed.',
    highlight: 'killed.',
    highlightColor: '#ef5b36',
    stamp: 'TOO LATE',
    stampSub: 'COUNTER',
    ease: 'snap',
    camStart: { x: 0.2, y: 1.5, z: 3.1 },
    camEnd: { x: -0.6, y: 1.4, z: 3.8 },
    targetStart: { x: 0.1, y: 1.4, z: 0 },
    targetEnd: { x: -0.3, y: 1.3, z: 0 },
    fovStart: 30,
    fovEnd: 38,
    rollStart: -2,
    rollEnd: 4,
    shake: 0.25,
    palette: PALETTE_DOOM_BLAST,
    stageBeat: 'doom_charge',
  },
  {
    id: 's17_chest_blast',
    scene: 'latveria_duel',
    actTitle: 'Latveria Duel',
    start: 48.65,
    end: 51.25,
    caption: 'Doom blasts him straight through the chest.',
    highlight: 'blasts him',
    highlightColor: '#4dff9b',
    stamp: 'IMPACT',
    stampSub: 'THOR DOWN',
    ease: 'whip',
    camStart: { x: -0.6, y: 1.4, z: 3.8 },
    camEnd: { x: -3.6, y: 1.8, z: 6.4 },
    targetStart: { x: -0.3, y: 1.3, z: 0 },
    targetEnd: { x: -0.6, y: 1.2, z: 0 },
    fovStart: 38,
    fovEnd: 48,
    rollStart: 4,
    rollEnd: -7,
    shake: 1.0,
    shakeAt: 0.1,
    flashAt: 0.08,
    flashColor: '#8dffbd',
    palette: PALETTE_DOOM_BLAST,
    stageBeat: 'chest_blast',
  },

  // ACT 6: Mjolnir & The Sacrifice (51.25 - 65.00)
  {
    id: 's18_call_mjolnir',
    scene: 'mjolnir_sacrifice',
    actTitle: 'The Sacrifice',
    start: 51.25,
    end: 53.0,
    caption: 'Steve tries calling Mjolnir,',
    highlight: 'Mjolnir,',
    highlightColor: '#d9a452',
    stamp: 'SUMMON',
    stampSub: 'HOLDING',
    ease: 'dolly',
    camStart: { x: -2.8, y: 1.3, z: 4.9 },
    camEnd: { x: -1.1, y: 0.65, z: 3.0 },
    targetStart: { x: -0.5, y: 0.7, z: 0.2 },
    targetEnd: { x: 0.1, y: 0.35, z: 0.8 },
    fovStart: 38,
    fovEnd: 32,
    rollStart: 0,
    rollEnd: 1,
    shake: 0.1,
    palette: PALETTE_MJOLNIR_ASH,
    stageBeat: 'steve_calls',
  },
  {
    id: 's19_doesnt_move',
    scene: 'mjolnir_sacrifice',
    actTitle: 'The Sacrifice',
    start: 53.0,
    end: 54.15,
    caption: "and it doesn't even move.",
    highlight: "doesn't even move.",
    highlightColor: '#e85b4c',
    stamp: 'STILL',
    stampSub: 'UNMOVED',
    ease: 'macro',
    camStart: { x: 0.85, y: 0.35, z: 2.0 },
    camEnd: { x: 0.55, y: 0.3, z: 1.65 },
    targetStart: { x: 0.15, y: 0.22, z: 0.8 },
    targetEnd: { x: 0.15, y: 0.22, z: 0.8 },
    fovStart: 28,
    fovEnd: 24,
    rollStart: -1,
    rollEnd: 0,
    shake: 0.02,
    palette: PALETTE_MJOLNIR_ASH,
    stageBeat: 'mjolnir_macro',
  },
  {
    id: 's20_not_worthy',
    scene: 'mjolnir_sacrifice',
    actTitle: 'The Sacrifice',
    start: 54.15,
    end: 55.7,
    caption: "He isn't worthy anymore.",
    highlight: 'worthy',
    highlightColor: '#e85b4c',
    stamp: 'DENIED',
    stampSub: 'FALLEN',
    ease: 'snap',
    camStart: { x: -1.4, y: 1.25, z: 2.8 },
    camEnd: { x: -1.7, y: 1.38, z: 2.3 },
    targetStart: { x: -1.35, y: 1.32, z: -0.35 },
    targetEnd: { x: -1.35, y: 1.32, z: -0.35 },
    fovStart: 30,
    fovEnd: 26,
    rollStart: 0,
    rollEnd: -3,
    shake: 0.14,
    shakeAt: 0.15,
    palette: PALETTE_MJOLNIR_ASH,
    stageBeat: 'steve_unworthy',
  },
  {
    id: 's21_sacrifice_james',
    scene: 'mjolnir_sacrifice',
    actTitle: 'The Sacrifice',
    start: 55.7,
    end: 60.8,
    caption: "Instead of killing him, Doom keeps Steve alive and sacrifices Steve's son, James,",
    highlight: 'James,',
    highlightColor: '#f5b942',
    stamp: 'SACRIFICE',
    stampSub: 'THE ALTAR',
    ease: 'dolly',
    camStart: { x: 4.5, y: 2.3, z: 6.4 },
    camEnd: { x: 1.5, y: 1.9, z: 4.9 },
    targetStart: { x: 0.4, y: 1.4, z: -0.6 },
    targetEnd: { x: 0.8, y: 1.8, z: -0.9 },
    fovStart: 42,
    fovEnd: 35,
    rollStart: 2,
    rollEnd: -2,
    shake: 0.35,
    shakeAt: 0.72,
    palette: PALETTE_SACRIFICE,
    stageBeat: 'james_altar',
  },
  {
    id: 's22_merge_earths',
    scene: 'mjolnir_sacrifice',
    actTitle: 'The Sacrifice',
    start: 60.8,
    end: 65.0,
    caption: "using the boy's soul to power the World Heart and merge the last two Earths.",
    highlight: 'merge the last two Earths.',
    highlightColor: '#f5b942',
    stamp: 'MERGER',
    stampSub: '616 + 828',
    ease: 'whip',
    camStart: { x: 0.0, y: 1.4, z: 5.5 },
    camEnd: { x: -2.2, y: 4.0, z: 8.2 },
    targetStart: { x: 0.6, y: 2.6, z: -1.0 },
    targetEnd: { x: 0.4, y: 3.1, z: -1.0 },
    fovStart: 38,
    fovEnd: 48,
    rollStart: -2,
    rollEnd: 3,
    shake: 0.75,
    shakeAt: 0.55,
    flashAt: 0.62,
    flashColor: '#ffe7b3',
    palette: PALETTE_SACRIFICE,
    stageBeat: 'soul_merge',
  },

  // ACT 7: Battleworld & God Emperor Doom (65.00 - 81.75)
  {
    id: 's23_battleworld_rise',
    scene: 'battleworld',
    actTitle: 'Battleworld',
    start: 65.0,
    end: 67.55,
    caption: 'Out of the wreckage, Doom creates Battleworld.',
    highlight: 'Battleworld.',
    highlightColor: '#c98e29',
    stamp: 'BATTLEWORLD',
    stampSub: 'YEAR ONE',
    ease: 'dolly',
    camStart: { x: 0.0, y: 4.8, z: 14.5 },
    camEnd: { x: 3.8, y: 2.5, z: 10.6 },
    targetStart: { x: 0, y: 2.0, z: 0 },
    targetEnd: { x: 0, y: 2.2, z: -1.2 },
    fovStart: 48,
    fovEnd: 40,
    rollStart: 0,
    rollEnd: 0,
    shake: 0.15,
    flashAt: 0.04,
    flashColor: '#fff8e7',
    palette: PALETTE_BATTLEWORLD_IVORY,
    stageBeat: 'citadel_wide',
  },
  {
    id: 's24_god_emperor',
    scene: 'battleworld',
    actTitle: 'Battleworld',
    start: 67.55,
    end: 72.85,
    caption: "He wears white armor as God Emperor Doom and wipes everyone's memory so they think he created everything.",
    highlight: 'God Emperor Doom',
    highlightColor: '#f5b942',
    stamp: 'EMPEROR',
    stampSub: 'MEMORY WIPED',
    ease: 'macro',
    camStart: { x: -1.6, y: 2.0, z: 6.4 },
    camEnd: { x: 0.4, y: 2.6, z: 3.8 },
    targetStart: { x: 0, y: 2.8, z: -1.5 },
    targetEnd: { x: 0, y: 3.1, z: -1.8 },
    fovStart: 36,
    fovEnd: 29,
    rollStart: 2,
    rollEnd: 0,
    shake: 0.12,
    palette: PALETTE_BATTLEWORLD_IVORY,
    stageBeat: 'emperor_throne',
  },
  {
    id: 's25_reed_court',
    scene: 'battleworld',
    actTitle: 'Battleworld',
    start: 72.85,
    end: 77.45,
    caption: 'Reed Richards tells that fake story to the crowd, while the Fantastic Four serve in his court.',
    highlight: 'Fantastic Four',
    highlightColor: '#3e84b8',
    stamp: 'THE COURT',
    stampSub: 'SERMON',
    ease: 'orbit',
    camStart: { x: -5.4, y: 2.2, z: 7.5 },
    camEnd: { x: 4.8, y: 2.6, z: 7.8 },
    targetStart: { x: -1.8, y: 1.6, z: 0.5 },
    targetEnd: { x: 1.6, y: 1.8, z: -0.2 },
    fovStart: 38,
    fovEnd: 40,
    rollStart: -1,
    rollEnd: 1,
    shake: 0,
    palette: PALETTE_BATTLEWORLD_IVORY,
    stageBeat: 'reed_court',
  },
  {
    id: 's26_nomad_arena',
    scene: 'battleworld',
    actTitle: 'Battleworld',
    start: 77.45,
    end: 81.75,
    caption: 'Steve is stuck fighting as a memory-wiped gladiator named Nomad.',
    highlight: 'Nomad.',
    highlightColor: '#d45a3a',
    stamp: 'ARENA PIT',
    stampSub: 'GLADIATOR',
    ease: 'whip',
    camStart: { x: 9.2, y: 2.35, z: 9.6 },
    camEnd: { x: 7.5, y: 1.65, z: 8.6 },
    targetStart: { x: 5.4, y: 1.25, z: 4.6 },
    targetEnd: { x: 5.4, y: 1.32, z: 4.6 },
    fovStart: 42,
    fovEnd: 38,
    rollStart: -3.5,
    rollEnd: 1.5,
    shake: 0.35,
    shakeAt: 0.15,
    palette: PALETTE_ARENA_OCHRE,
    stageBeat: 'nomad_arena',
  },

  // ACT 8: The Pod Crashes & Stark Solutions (81.75 - 93.03)
  {
    id: 's27_pod_crash',
    scene: 'pod_crash',
    actTitle: 'Stark Solutions',
    start: 81.75,
    end: 84.7,
    caption: 'Then that pod from the opening crashes onto Battleworld.',
    highlight: 'crashes',
    highlightColor: '#ff7d3b',
    stamp: 'IMPACT',
    stampSub: 'INCOMING',
    ease: 'whip',
    camStart: { x: -7.0, y: 3.2, z: 8.8 },
    camEnd: { x: 2.8, y: 1.35, z: 5.8 },
    targetStart: { x: 0, y: 3.2, z: 0 },
    targetEnd: { x: 0, y: 0.9, z: 0 },
    fovStart: 48,
    fovEnd: 36,
    rollStart: 5,
    rollEnd: -6,
    shake: 1.0,
    shakeAt: 0.48,
    flashAt: 0.48,
    flashColor: '#ffd4a3',
    palette: PALETTE_POD_CRASH,
    stageBeat: 'crash_impact',
  },
  {
    id: 's28_hull_label',
    scene: 'pod_crash',
    actTitle: 'Stark Solutions',
    start: 84.7,
    end: 87.0,
    caption: 'The hull says Stark Solutions.',
    highlight: 'Stark Solutions.',
    highlightColor: '#f5b942',
    stamp: 'HULL ID',
    stampSub: 'VERIFIED',
    ease: 'macro',
    camStart: { x: 2.9, y: 0.92, z: 2.25 },
    camEnd: { x: 2.35, y: 0.85, z: 1.72 },
    targetStart: { x: 0.55, y: 0.72, z: 0.35 },
    targetEnd: { x: 0.52, y: 0.72, z: 0.35 },
    fovStart: 36,
    fovEnd: 30,
    rollStart: -4,
    rollEnd: -1,
    shake: 0.12,
    palette: PALETTE_POD_CRASH,
    stageBeat: 'hull_closeup',
  },
  {
    id: 's29_tony_inside',
    scene: 'pod_crash',
    actTitle: 'Stark Solutions',
    start: 87.0,
    end: 90.9,
    caption: 'Inside is an armored Tony Stark who escaped his own destroyed universe,',
    highlight: 'Tony Stark',
    highlightColor: '#59d2ff',
    stamp: 'SURVIVOR',
    stampSub: 'HATCH OPEN',
    ease: 'dolly',
    camStart: { x: -1.4, y: 1.4, z: 3.6 },
    camEnd: { x: -0.25, y: 1.38, z: 2.25 },
    targetStart: { x: -0.05, y: 1.25, z: 0.15 },
    targetEnd: { x: 0.0, y: 1.32, z: 0.05 },
    fovStart: 34,
    fovEnd: 28,
    rollStart: -2,
    rollEnd: 0,
    shake: 0.2,
    shakeAt: 0.22,
    flashAt: 0.2,
    flashColor: '#9eeeff',
    palette: PALETTE_STARK_REVEAL,
    stageBeat: 'tony_emerge',
  },
  {
    id: 's30_finale',
    scene: 'pod_crash',
    actTitle: 'Stark Solutions',
    start: 90.9,
    end: AUDIO_DURATION,
    caption: "which means Doom didn't trap everyone after all.",
    highlight: "didn't trap everyone",
    highlightColor: '#f5b942',
    stamp: 'END REEL',
    stampSub: 'TO BE CONTINUED',
    ease: 'snap',
    camStart: { x: -0.25, y: 1.38, z: 2.25 },
    camEnd: { x: 0.0, y: 1.46, z: 1.72 },
    targetStart: { x: 0, y: 1.32, z: 0.05 },
    targetEnd: { x: 0, y: 1.4, z: 0.0 },
    fovStart: 28,
    fovEnd: 23,
    rollStart: 0,
    rollEnd: 1.5,
    shake: 0.22,
    shakeAt: 0.1,
    palette: PALETTE_STARK_REVEAL,
    stageBeat: 'cliffhanger',
  },
];

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function applyCameraEase(t: number, mode: CameraEase): number {
  const x = clamp01(t);
  switch (mode) {
    case 'whip':
      return easeOutExpo(x);
    case 'snap':
      return x < 0.28 ? easeOutExpo(x / 0.28) * 0.88 : 0.88 + ((x - 0.28) / 0.72) * 0.12;
    case 'macro':
      return easeInOutCubic(x);
    case 'dolly':
      return 0.15 * x + 0.85 * easeInOutCubic(x);
    case 'orbit':
      return x;
    case 'drift':
    default:
      return easeInOutCubic(x);
  }
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v * 255)))
      .toString(16)
      .padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

export function lerpColorHex(a: string, b: string, t: number): string {
  const f = clamp01(t);
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(lerp(ar, br, f), lerp(ag, bg, f), lerp(ab, bb, f));
}

export function lerpPalette(a: MoodPalette, b: MoodPalette, t: number): MoodPalette {
  const f = clamp01(t);
  return {
    skyTop: lerpColorHex(a.skyTop, b.skyTop, f),
    skyHorizon: lerpColorHex(a.skyHorizon, b.skyHorizon, f),
    fogColor: lerpColorHex(a.fogColor, b.fogColor, f),
    keyColor: lerpColorHex(a.keyColor, b.keyColor, f),
    fillColor: lerpColorHex(a.fillColor, b.fillColor, f),
    rimColor: lerpColorHex(a.rimColor, b.rimColor, f),
    groundColor: lerpColorHex(a.groundColor, b.groundColor, f),
    groundShadow: lerpColorHex(a.groundShadow, b.groundShadow, f),
    hatchColor: lerpColorHex(a.hatchColor, b.hatchColor, f),
    accent: lerpColorHex(a.accent, b.accent, f),
    monochrome: lerp(a.monochrome, b.monochrome, f),
    drama: lerp(a.drama, b.drama, f),
    panelFrame: lerp(a.panelFrame, b.panelFrame, f),
    iris: lerp(a.iris, b.iris, f),
    keyIntensity: lerp(a.keyIntensity, b.keyIntensity, f),
    exposure: lerp(a.exposure, b.exposure, f),
  };
}

export function getActiveShotIndex(time: number): number {
  const t = Math.max(0, Math.min(AUDIO_DURATION, time));
  for (let i = 0; i < SHOT_CUES.length; i++) {
    const shot = SHOT_CUES[i];
    if (t >= shot.start && (t < shot.end || i === SHOT_CUES.length - 1)) {
      return i;
    }
  }
  return 0;
}

export function getActiveShot(time: number): { shot: ShotCue; index: number; progress: number } {
  const index = getActiveShotIndex(time);
  const shot = SHOT_CUES[index];
  const dur = Math.max(0.001, shot.end - shot.start);
  const progress = clamp01((Math.max(0, Math.min(AUDIO_DURATION, time)) - shot.start) / dur);
  return { shot, index, progress };
}

export function getBlendedPalette(time: number): MoodPalette {
  const { shot, index, progress } = getActiveShot(time);
  if (index === 0) return shot.palette;
  const prev = SHOT_CUES[index - 1];
  const transitionWindow = 0.55; // smooth cross-fade over 0.55s at cut boundaries
  const localT = (time - shot.start) / transitionWindow;
  if (localT >= 1) return shot.palette;
  if (localT <= 0) return prev.palette;
  // Instant-snappy feel for dramatic shock cuts, smooth glide otherwise
  const isShock = shot.palette.monochrome - prev.palette.monochrome > 0.35;
  const f = isShock ? easeOutExpo(localT) : easeInOutCubic(localT);
  return lerpPalette(prev.palette, shot.palette, f);
}

export interface EvaluatedCamera {
  position: Vec3Tuple;
  target: Vec3Tuple;
  fov: number;
  rollDeg: number;
  shakeTrauma: number;
  flashStrength: number;
  flashColor: string;
}

export function evaluateCameraState(time: number): EvaluatedCamera {
  const { shot, progress } = getActiveShot(time);
  const k = applyCameraEase(progress, shot.ease);

  // Subtle handheld breathing so held frames never look frozen
  const breathX = Math.sin(time * 1.15) * 0.04;
  const breathY = Math.cos(time * 0.87) * 0.03;

  let shakeTrauma = 0;
  if (shot.shake > 0) {
    const peak = shot.shakeAt ?? 0.1;
    const dist = progress - peak;
    if (dist >= 0 && dist < 0.65) {
      const decay = Math.exp(-dist * 7.5);
      shakeTrauma = shot.shake * decay;
    }
  }

  let flashStrength = 0;
  if (shot.flashAt !== undefined) {
    const dist = progress - shot.flashAt;
    if (dist >= 0 && dist < 0.22) {
      flashStrength = Math.exp(-dist * 18.0);
    }
  }

  return {
    position: {
      x: lerp(shot.camStart.x, shot.camEnd.x, k) + breathX,
      y: lerp(shot.camStart.y, shot.camEnd.y, k) + breathY,
      z: lerp(shot.camStart.z, shot.camEnd.z, k),
    },
    target: {
      x: lerp(shot.targetStart.x, shot.targetEnd.x, k),
      y: lerp(shot.targetStart.y, shot.targetEnd.y, k),
      z: lerp(shot.targetStart.z, shot.targetEnd.z, k),
    },
    fov: lerp(shot.fovStart, shot.fovEnd, k),
    rollDeg: lerp(shot.rollStart, shot.rollEnd, k),
    shakeTrauma,
    flashStrength,
    flashColor: shot.flashColor ?? '#ffffff',
  };
}

export interface CaptionParts {
  before: string;
  highlight: string;
  after: string;
  color: string;
}

export function getActiveCaption(time: number): CaptionParts {
  const { shot } = getActiveShot(time);
  const idx = shot.caption.toLowerCase().indexOf(shot.highlight.toLowerCase());
  if (idx === -1) {
    return {
      before: shot.caption,
      highlight: '',
      after: '',
      color: shot.highlightColor,
    };
  }
  return {
    before: shot.caption.slice(0, idx),
    highlight: shot.caption.slice(idx, idx + shot.highlight.length),
    after: shot.caption.slice(idx + shot.highlight.length),
    color: shot.highlightColor,
  };
}

export function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
