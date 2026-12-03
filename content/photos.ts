/**
 * Photo manifest. Files are produced by scripts/fetch-photos.mjs (real BNC photography from the previous site's
 * assets/ folder and the BNC meetup photo, one consistent grade). Sizes are the real output dimensions — next/image needs them.
 * Alt text describes what is in the frame; it does not name people who haven't been identified.
 */
import drivePhotos from "./drive-photos.json";

export type Photo = { src: string; width: number; height: number; alt: string };

const p = (file: string, width: number, height: number, alt: string): Photo => ({ src: `/photos/${file}`, width, height, alt });

export const PHOTOS = {
  hero: p(
    "meetup-garden-room.webp",
    1600,
    1067,
    "A BNC meetup in a garden café: members seated on sofas listen as the host speaks under hanging greenery.",
  ),
  // From the previous site (assets/). It labelled the room-* photos by city; those labels are unconfirmed
  // (two show the same venues as the Mumbai collage), so they are used as general BNC photos. See CONTENT-TODO.
  panel: p("event-panel.webp", 1024, 768, "A three-person panel on stage with speaker slides behind them."),
  officeAudience: p("event-office-audience.webp", 1024, 768, "A seated audience with laptops listening to a session in an office."),
  officeGroup: p("event-office-group.webp", 1024, 768, "Members standing together around a long table in an office space."),
  screenGroup: p("event-screen-group.webp", 1024, 768, "A group photo in a meeting room in front of a presentation screen."),
  gardenTalk: p("event-garden-talk.webp", 768, 1024, "The host speaking to a seated room in a garden venue."),
  gardenTable: p("event-garden-table.webp", 576, 1024, "Members in conversation around a table under a glass canopy."),
  bougainvillea: p("event-bougainvillea.webp", 1024, 548, "A group of members outdoors in front of bougainvillea."),
  stageNight: p("event-stage-night.webp", 768, 1024, "Members on a stage at an evening event."),
  roomA: p("room-a.webp", 1024, 768, "A large group of members photographed together at a BNC evening."),
  roomB: p("room-b.webp", 1024, 576, "Members standing together in an office event space."),
  roomC: p("room-c.webp", 1024, 768, "A large crowd at an evening event under string lights."),
  roomE: p("room-e.webp", 1024, 768, "Members standing together in a café with a slatted wooden ceiling."),
  roomG: p("room-g.webp", 1024, 768, "A full café room of members standing behind round tables."),
  roomH: p("room-h.webp", 1024, 768, "An outdoor group photo of members, some seated in front."),
} as const;

/**
 * Where each photo appears. Every photo is placed once across the whole site, so nothing repeats:
 * the home page's featured frames, one photo each on About, Our story and Inside a room, the Mumbai chapter gallery,
 * and the home photo wall, which gets everything not placed elsewhere. Event photos only — no personal portraits.
 */
export const PLACED = {
  homeHero: PHOTOS.hero,
  homeHeroSide: PHOTOS.gardenTable,
  homeCaseMain: PHOTOS.gardenTalk,
  homeCaseSide: PHOTOS.roomE,
  homeWhy: PHOTOS.roomG,
  about: PHOTOS.screenGroup,
  story: PHOTOS.roomA,
  inside: PHOTOS.officeGroup,
} as const;

/** Mumbai chapter gallery (the local photo set is from Mumbai events). */
export const GALLERY: Photo[] = [PHOTOS.panel, PHOTOS.officeAudience, PHOTOS.stageNight, PHOTOS.roomB, PHOTOS.roomC, PHOTOS.roomH];

/**
 * Photos pulled from BNC's Google Drive event folders (Surat Edition, Masters Union, BNC × Re-Defined Delhi) by
 * scripts/fetch-photos.mjs at build time. The script rewrites drive-photos.json with whatever it could fetch, so an
 * unreachable Drive never breaks a build — the wall just shows fewer frames.
 */
export const DRIVE_PHOTOS: Photo[] = drivePhotos as Photo[];

/** Home photo wall: every event photo not already placed somewhere else on the site, then the Drive set. */
const placedSrc = new Set([...Object.values(PLACED), ...GALLERY].map((x) => x.src));
export const ALL_EVENT_PHOTOS: Photo[] = [...Object.values(PHOTOS).filter((x) => !placedSrc.has(x.src)), ...DRIVE_PHOTOS];
