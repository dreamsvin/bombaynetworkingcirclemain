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
  // From the previous site (assets/). It labelled the room-* photos by city; those labels are unconfirmed, so they are used
  // as general BNC photos. One photo per venue: photos sharing a backdrop were removed (3 Dec 2026).
  stageNight: p("event-stage-night.webp", 768, 1024, "Members on a stage at an evening event."),
  roomA: p("room-a.webp", 1024, 768, "A large group of members photographed together at a BNC evening."),
  roomB: p("room-b.webp", 1024, 576, "Members standing together in an office event space."),
  roomC: p("room-c.webp", 1024, 768, "A large crowd at an evening event under string lights."),
  roomE: p("room-e.webp", 1024, 768, "Members standing together in a café with a slatted wooden ceiling."),
  roomG: p("room-g.webp", 1024, 768, "A full café room of members standing behind round tables."),
  roomH: p("room-h.webp", 1024, 768, "An outdoor group photo of members, some seated in front."),
  // Supplied by BNC (3 Dec 2026).
  realEstateMumbai: p("real-estate-room-mumbai.webp", 1800, 1201, "The Real Estate Room, Mumbai Edition: members and speakers around the boardroom table."),
  bougainvillea: p("garden-bougainvillea.webp", 1320, 707, "Members gathered outdoors in front of bougainvillea at a garden café."),
  gardenTalk: p("garden-talk.webp", 1125, 2000, "The host speaking to a seated room under the trees at a garden café."),
  careerConnect: p("career-connect.webp", 1800, 1350, "Members and speakers together after a BNC Career Connect session."),
} as const;

/** Real Estate Room, Mumbai Edition (6 Oct 2026, Dextrus, Lower Parel): the event photographer's set. Its own album,
 *  kept apart from PHOTOS so the home photo wall does not repeat it. */
const re = (name: string, w: number, h: number, alt: string) => p(`re-${name}.webp`, w, h, alt);
export const REAL_ESTATE_ROOM = {
  roomSeated: re("room-seated", 1600, 1067, "The Real Estate Room in session: members seated around the boardroom table, the screen at the far end."),
  speakers: re("speakers-at-screen", 1600, 1067, "Speakers and hosts in front of the Real Estate Room title screen."),
  groupSeven: re("group-seven", 1600, 1067, "Seven guests together against the green shelving at the Real Estate Room."),
  thumbsUp: re("thumbs-up", 1067, 1600, "Two guests giving a thumbs up at the Real Estate Room."),
  conversation: re("conversation", 1600, 1067, "Three guests in conversation at the Real Estate Room."),
  networking: re("networking", 1600, 1067, "Two guests talking during the networking at the Real Estate Room."),
  exchangingCards: re("exchanging-cards", 1067, 1600, "A guest exchanging contact details after the Real Estate Room panel."),
  guestsFour: re("guests-four", 1067, 1600, "Four guests together at the Real Estate Room."),
  guestsPair: re("guests-pair", 1067, 1600, "Two guests at the Real Estate Room."),
  guestsFourB: re("guests-four-b", 1600, 1067, "Four guests and hosts together at the Real Estate Room."),
  laughing: re("laughing", 1067, 1600, "Guests laughing during the networking at the Real Estate Room."),
} as const;
/** The five frames of the home page's Real Estate Room story, in layout order (big, tall, then three across). */
export const REAL_ESTATE_HOME: Photo[] = [
  REAL_ESTATE_ROOM.roomSeated,
  REAL_ESTATE_ROOM.thumbsUp,
  REAL_ESTATE_ROOM.speakers,
  REAL_ESTATE_ROOM.groupSeven,
  REAL_ESTATE_ROOM.conversation,
];
/** Full albums for event pages, keyed by the event's Luma URL. */
export const EVENT_ALBUMS: Record<string, Photo[]> = {
  "https://luma.com/2ltwf46h": [...Object.values(REAL_ESTATE_ROOM), PHOTOS.realEstateMumbai],
};

/**
 * Where each photo appears. Every photo is placed once across the whole site, so nothing repeats:
 * the home page's featured frames, one photo each on About, Our story and Inside a room, the Mumbai chapter gallery,
 * and the home photo wall, which gets everything not placed elsewhere. Event photos only — no personal portraits.
 */
export const PLACED = {
  homeHero: PHOTOS.hero,
  homeHeroSide: PHOTOS.gardenTalk,
  homeCaseSide: PHOTOS.roomE,
  homeWhy: PHOTOS.roomG,
  about: PHOTOS.careerConnect,
  story: PHOTOS.roomA,
  inside: REAL_ESTATE_ROOM.guestsFour,
  homeEcosystem: REAL_ESTATE_ROOM.exchangingCards,
} as const;

/** Mumbai chapter gallery (the local photo set is from Mumbai events). */
export const GALLERY: Photo[] = [PHOTOS.realEstateMumbai, PHOTOS.bougainvillea, PHOTOS.roomC];

/** Event videos (public/videos, encoded from BNC's clips: H.264, no sound, with a poster frame). One per venue. */
export type Video = { src: string; poster: string; width: number; height: number; label: string };
const v = (name: string, width: number, height: number, label: string): Video => ({ src: `/videos/${name}.mp4`, poster: `/videos/${name}.webp`, width, height, label });
export const VIDEOS = {
  realEstateRoom: v("real-estate-room", 720, 1280, "A walk through the Real Estate Room, Mumbai Edition, as the session gets going."),
  cafeRoom: v("cafe-room", 720, 1280, "A full café room of members in conversation at a BNC session."),
  officeGroup: v("office-group", 1280, 720, "Members gathered around a long table for a group photo at a BNC session."),
  // From BNC's Google Drive (3 Dec 2026): one clip per venue.
  suratCafe: v("surat-cafe-circle", 720, 1280, "Members in a circle discussion at BNC Surat Edition, in a café under wicker lamps."),
  gardenNetworking: v("garden-cafe-networking", 1280, 720, "A full room of members networking under hanging greenery and red lanterns at a garden café."),
} as const;
/** The home page's "How a room comes together" frame. The other videos sit in the home photo wall. */
export const CASE_VIDEO = VIDEOS.realEstateRoom;
export const WALL_VIDEOS: Video[] = [VIDEOS.gardenNetworking, VIDEOS.cafeRoom, VIDEOS.suratCafe, VIDEOS.officeGroup];

/**
 * Photos pulled from BNC's Google Drive event folders (Surat Edition, Masters Union, BNC × Re-Defined Delhi) by
 * scripts/fetch-photos.mjs at build time. The script rewrites drive-photos.json with whatever it could fetch, so an
 * unreachable Drive never breaks a build — the wall just shows fewer frames.
 */
export const DRIVE_PHOTOS: Photo[] = drivePhotos as Photo[];

/** Home photo wall: every event photo not already placed somewhere else on the site, then the Drive set. */
const placedSrc = new Set([...Object.values(PLACED), ...GALLERY].map((x) => x.src));
export const ALL_EVENT_PHOTOS: Photo[] = [...Object.values(PHOTOS).filter((x) => !placedSrc.has(x.src)), ...DRIVE_PHOTOS];
