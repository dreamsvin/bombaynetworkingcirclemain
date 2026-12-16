/**
 * Photo manifest. Group photos only: no personal portraits and no two-person photos (owner's request, 4 Dec 2026).
 * Files are produced by scripts/fetch-photos.mjs (real BNC photography from the previous site's
 * assets/ folder and the BNC meetup photo, one consistent grade). Sizes are the real output dimensions — next/image needs them.
 * Alt text describes what is in the frame; it does not name people who haven't been identified.
 */
import drivePhotos from "./drive-photos.json";

export type Photo = { src: string; width: number; height: number; alt: string };

const p = (file: string, width: number, height: number, alt: string): Photo => ({ src: `/photos/${file}`, width, height, alt });

export const PHOTOS = {
  // High-resolution sources only (owner's request, 10 Dec 2026): camera originals and full-size phone originals from
  // BNC's Drive, exported at 2400px. The old site's 1024px photos and WhatsApp-compressed copies are no longer used.
  realEstateMumbai: p("real-estate-room-mumbai.webp", 2400, 1600, "The Real Estate Room, Mumbai Edition: members and speakers together around the boardroom table."),
  mastersGroup: p("mu-group.webp", 2400, 1800, "Members and speakers together in the auditorium after a BNC session at Masters' Union."),
  mastersPanel: p("mu-panel.webp", 2400, 1800, "A BNC panel on stage at Masters' Union, with the audience in the foreground."),
  mastersCircle: p("mu-circle.webp", 2400, 1800, "Members in a networking circle in the library at Masters' Union."),
  mastersOverhead: p("mu-overhead.webp", 2400, 1800, "Members gathered in a conversation circle, seen from above."),
  mastersLibrary: p("mu-library-crowd.webp", 2400, 1800, "Members deep in conversation in the library at Masters' Union during a BNC networking round."),
  delhiSession: p("delhi-session.webp", 2400, 1800, "A full room of members around long tables at BNC × Re-Defined, Delhi."),
  gardenRoom: p("meetup-garden-room.webp", 1600, 1067, "A BNC meetup in a garden café: members seated on sofas listen as the host speaks under hanging greenery."),
  gardenTalk: p("garden-talk.webp", 1125, 2000, "The host speaking to a seated room under the trees at a garden café."),
} as const;

/** Real Estate Room, Mumbai Edition (6 Oct 2026, Dextrus, Lower Parel): the event photographer's set. Its own album,
 *  kept apart from PHOTOS so the home photo wall does not repeat it. */
const re = (name: string, w: number, h: number, alt: string) => p(`re-${name}.webp`, w, h, alt);
export const REAL_ESTATE_ROOM = {
  roomSeated: re("room-seated", 2400, 1600, "The Real Estate Room in session: members seated around the boardroom table, the screen at the far end."),
  speakers: re("speakers-at-screen", 2400, 1600, "Speakers and hosts in front of the Real Estate Room title screen."),
  groupSeven: re("group-seven", 2400, 1600, "Seven guests together against the green shelving at the Real Estate Room."),
  conversation: re("conversation", 2400, 1600, "Three guests in conversation at the Real Estate Room."),
  guestsFourB: re("guests-four-b", 2400, 1600, "Four guests and hosts together at the Real Estate Room."),
} as const;
/** The five frames of the home page's Real Estate Room story, in layout order (big, two stacked, two across). */
export const REAL_ESTATE_HOME: Photo[] = [
  REAL_ESTATE_ROOM.roomSeated,
  REAL_ESTATE_ROOM.speakers,
  REAL_ESTATE_ROOM.groupSeven,
  REAL_ESTATE_ROOM.conversation,
  REAL_ESTATE_ROOM.guestsFourB,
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
  homeHero: PHOTOS.realEstateMumbai,
  homeHeroSide: PHOTOS.mastersGroup,
  homeCaseSide: PHOTOS.mastersCircle,
  homeWhy: PHOTOS.mastersGroup,
  homeEcosystem: PHOTOS.delhiSession,
  about: PHOTOS.mastersOverhead,
  story: PHOTOS.gardenRoom,
  inside: PHOTOS.gardenTalk,
} as const;

/** Mumbai chapter gallery. Empty for now: every high-resolution Mumbai photo is already placed on the home page. */
export const GALLERY: Photo[] = [];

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
