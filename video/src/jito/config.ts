// Every piece of text, timing and colour for the JitoCoreTeam video lives here.

export const COLORS = {
  black: "#0E0B0A",
  glow: "#E8792B",
  ivory: "#F5F1EA",
  ember: "#7A3712", // deep orange for fallback backgrounds
  keyOff: "#17120F",
  keyLit: "#FFFFFF",
} as const;

export const FONTS = {
  bold: "'Montserrat', sans-serif", // weight 700: names and titles
  light: "'Inter', sans-serif", // weight 300: spaced text
} as const;

export const VIDEO = { width: 1080, height: 1920, fps: 30, durationInFrames: 660 } as const;

// Keep all text inside this box.
export const SAFE = { top: 220, bottom: 380 } as const;

// Nominal scene starts. With music present, cuts snap to the nearest beat (within beatSnapFrames).
export const TIMING = {
  title: 75,
  carousel: 135,
  end: 540,
  beatSnapFrames: 6,
  flashFrames: 7,
  fadeOutFrames: 15,
  keyboard: {
    darkenStart: 4,
    darkenEnd: 38, // all non-hero keys are dark by here
    typeStart: 42,
    framesPerChar: 2,
  },
  title2: { letterStagger: 1.6, letterFade: 10 },
  carousel2: {
    intro: 15, // ring spins in before the first card arrives
    chairHold: 60,
    memberHold: 33,
  },
  end2: { logoIn: 8, swapToText: 58 },
} as const;

export const TEXT = {
  litKeys: ["M", "E", "T", "H", "C", "O", "R"],
  typed: "MEET THE CORE",
  titleLines: ["MEET THE", "CORE TEAM"],
  endTitle: "Core Team",
  endSubtitle: "JITO Apex Youth",
  logoFallback: "JITO APEX YOUTH",
} as const;

export type Member = {
  name: string;
  role: string;
  zone: string;
  photo?: string; // public/ path; omit for an initials placeholder
  bw?: boolean; // keep the photo black and white
  focusY?: number; // 0–100, vertical object-position of the photo (lower = show more of the top)
};

export const TEAM: Member[] = [
  { name: "Kshama Jain", role: "Chairperson", zone: "Mumbai", photo: "team/kshama-jain.jpg" },
  { name: "Vrushali Shah", role: "Vice Chairman", zone: "Gujarat", photo: "team/vrushali-shah.jpg" },
  { name: "Subham Bhandari", role: "Vice Chairman", zone: "TNAPTS", photo: "team/subham-bhandari.jpg" },
  { name: "Samyak Jain", role: "Vice Chairman", zone: "North", photo: "team/samyak-jain.jpg" },
  { name: "Sahil Bora", role: "Chief Secretary", zone: "Mumbai", photo: "team/sahil-bora.jpg" },
  { name: "Anish Bhojani", role: "Secretary", zone: "KKG", photo: "team/anish-bhojani.jpg" },
  { name: "Satvik Kamdar", role: "Secretary", zone: "East", photo: "team/satvik-kamdar.jpg" },
  { name: "Aakash Gadiya", role: "Secretary", zone: "TNAPTS", photo: "team/aakash-gadiya.jpg" },
  { name: "Kaushal Tatiya", role: "Secretary", zone: "ROM", photo: "team/kaushal-tatiya.jpg", bw: true },
  { name: "Krish Mehta", role: "Treasurer", zone: "MPCG" },
  {
    name: "Shubham Jain",
    role: "Special Invitee, Events & Curation",
    zone: "Rajasthan",
    photo: "team/shubham-jain.jpg",
  },
];

// One shared warm grade for photos (CSS filter), and the B&W variant.
export const PHOTO_GRADE = "sepia(0.22) saturate(1.08) hue-rotate(-6deg) contrast(1.06) brightness(0.98)";
export const PHOTO_GRADE_BW = "grayscale(1) contrast(1.1) brightness(1.02)";

export const CAROUSEL = {
  centerY: 880, // ring centre (roughly the man's head in s3_desk)
  radius: 600,
  cardW: 440, // 9:16
  tiltX: -9, // degrees
  perspective: 1500,
  activePop: 1.12,
  backBlurPx: 6,
} as const;

// Files the composition looks for. Each one is optional.
export const ASSETS = {
  plates: {
    s1: "plates/s1_keyboard_prepped.mp4",
    s2: "plates/s2_glasses_prepped.mp4",
    s3: "plates/s3_desk_prepped.mp4",
    s4: "plates/s4_laptop_prepped.mp4",
  },
  matteManifest: "plates/s3_matte/manifest.json",
  screenCorners: "plates/s4_corners.json",
  logo: "brand/logo.png",
  music: "audio/music.mp3",
  beats: "audio/beats.json",
} as const;

export const MUSIC = { volume: 0.9, fadeOutFrames: 20 } as const;
