import { staticFile } from "remotion";
import { ASSETS, TEAM, TIMING, VIDEO } from "./config";

export type Corners = [number, number][]; // TL, TR, BR, BL in 1080x1920 frame pixels

export type JitoAssets = {
  plates: { s1: boolean; s2: boolean; s3: boolean; s4: boolean };
  matteFrames: number; // 0 = no matte
  corners: Corners[] | null; // one entry per frame of the end scene's plate
  logo: boolean;
  music: boolean;
  beats: number[]; // in frames
  photos: boolean[]; // per TEAM member, in order
};

export type Timeline = {
  title: number;
  carousel: number;
  end: number;
  cards: { start: number; end: number }[];
};

export type JitoProps = { assets: JitoAssets; timeline: Timeline };

const exists = async (path: string) => {
  try {
    const res = await fetch(staticFile(path), { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
};

const readJson = async <T,>(path: string): Promise<T | null> => {
  try {
    const res = await fetch(staticFile(path));
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
};

export const detectAssets = async (): Promise<JitoAssets> => {
  const [s1, s2, s3, s4, logo, music] = await Promise.all([
    exists(ASSETS.plates.s1),
    exists(ASSETS.plates.s2),
    exists(ASSETS.plates.s3),
    exists(ASSETS.plates.s4),
    exists(ASSETS.logo),
    exists(ASSETS.music),
  ]);
  const photos = await Promise.all(TEAM.map((m) => (m.photo ? exists(m.photo) : Promise.resolve(false))));
  const matte = s3 ? await readJson<{ frames: number }>(ASSETS.matteManifest) : null;
  const corners = s4 ? await readJson<{ corners: Corners[] }>(ASSETS.screenCorners) : null;
  const beats = music ? await readJson<{ beats: number[] }>(ASSETS.beats) : null;
  return {
    plates: { s1, s2, s3, s4 },
    matteFrames: matte?.frames ?? 0,
    corners: corners?.corners?.length ? corners.corners : null,
    logo,
    music,
    beats: (beats?.beats ?? []).map((s) => Math.round(s * VIDEO.fps)),
    photos,
  };
};

/** Move a nominal frame to the nearest beat, if one is close enough. */
const snap = (frame: number, beats: number[], min: number, max: number) => {
  let best = frame;
  let dist = TIMING.beatSnapFrames + 1;
  for (const b of beats) {
    const d = Math.abs(b - frame);
    if (d < dist && b >= min && b <= max) {
      best = b;
      dist = d;
    }
  }
  return best;
};

export const buildTimeline = (beats: number[]): Timeline => {
  const title = snap(TIMING.title, beats, 60, 85);
  const carousel = snap(TIMING.carousel, beats, title + 45, 145);
  const end = snap(TIMING.end, beats, 520, 548);
  const cards: { start: number; end: number }[] = [];
  let t = carousel + TIMING.carousel2.intro;
  TEAM.forEach((_, i) => {
    const hold = i === 0 ? TIMING.carousel2.chairHold : TIMING.carousel2.memberHold;
    const isLast = i === TEAM.length - 1;
    const next = isLast ? end : snap(t + hold, beats, t + hold - 4, t + hold + 4);
    cards.push({ start: t, end: next });
    t = next;
  });
  return { title, carousel, end, cards };
};
