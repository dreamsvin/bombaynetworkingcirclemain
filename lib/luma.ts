import "server-only";
import type { Chapter, Event } from "@/lib/data";
import { LINKS } from "@/content/site";

/**
 * Events from BNC's public Luma calendar (luma.com/bnc), read from its public iCalendar feed: no API key needed.
 * Each Luma event becomes an `events` row, so the home page, /rooms, city pages and /rooms/[slug] list real
 * events in the site's own layout. RSVP always goes to the event's page on Luma.
 *
 * The feed is fetched inside lib/data.ts's cache (refreshed every 10 minutes). If Luma is unreachable the site
 * simply shows no Luma events; it never fails a page.
 */
const FEED = `https://api.lu.ma/ics/get?entity=calendar&id=${LINKS.lumaCalendarId}`;

export const LUMA_ID_PREFIX = "luma-";
export const isLumaEvent = (e: Pick<Event, "id">) => e.id.startsWith(LUMA_ID_PREFIX);

type VEvent = Record<string, string>;

/** Unfold folded lines and split the feed into VEVENT property maps. */
function parseIcs(text: string): VEvent[] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const out: VEvent[] = [];
  let cur: VEvent | null = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") cur = {};
    else if (line === "END:VEVENT") {
      if (cur) out.push(cur);
      cur = null;
    } else if (cur) {
      const i = line.indexOf(":");
      if (i > 0) cur[line.slice(0, i).split(";")[0].toUpperCase()] = line.slice(i + 1);
    }
  }
  return out;
}

const unescape = (v = "") => v.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1").trim();

/** 20261205T113000Z → ISO string. */
function icsDate(v?: string) {
  const m = v?.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/);
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])).toISOString() : null;
}

/** Guess the room format from the title; Luma has no field for it. */
function formatOf(title: string): Event["format"] {
  const t = title.toLowerCase();
  if (/pitch/.test(t)) return "pitch_session";
  if (/workshop|masterclass|bootcamp|class\b|breathwork|ice ?bath|wellness|reset/.test(t)) return "workshop";
  if (/talk|panel|conversation|meetup|ai\b|room/.test(t)) return "startup_conversations";
  return "founder_networking";
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

/** Delhi, New Delhi, Gurugram, Noida → Delhi NCR; Bengaluru → Bangalore. */
const ALIASES: Record<string, string> = {
  "new delhi": "delhi ncr",
  "delhi division": "delhi ncr",
  delhi: "delhi ncr",
  gurugram: "delhi ncr",
  gurgaon: "delhi ncr",
  noida: "delhi ncr",
  bengaluru: "bangalore",
  bombay: "mumbai",
  "navi mumbai": "mumbai",
  thane: "mumbai",
};

function chapterFor(ev: VEvent, address: string[], chapters: Chapter[]): Chapter | undefined {
  // 1. The city line of Luma's address block ("Pune, Maharashtra").
  const cityLine = address.find((l) => /,/.test(l) && !/^india$/i.test(l))?.split(",")[0].trim().toLowerCase();
  const name = cityLine ? (ALIASES[cityLine] ?? cityLine) : null;
  const byName = name ? chapters.find((c) => c.city.toLowerCase() === name) : undefined;
  if (byName) return byName;
  // 2. The nearest chapter to the event's coordinates, within ~150 km.
  const geo = ev.GEO?.split(";").map(Number);
  if (geo?.length === 2 && geo.every(Number.isFinite)) {
    const ranked = chapters
      .filter((c) => c.latitude != null && c.longitude != null)
      .map((c) => ({ c, d: Math.hypot(Number(c.latitude) - geo[0], Number(c.longitude) - geo[1]) }))
      .sort((a, b) => a.d - b.d);
    if (ranked[0] && ranked[0].d < 1.4) return ranked[0].c;
  }
  // 3. The flagship, where the calendar is based.
  return chapters.find((c) => c.slug === "mumbai") ?? chapters[0];
}

export async function getLumaEvents(chapters: Chapter[]): Promise<Event[]> {
  let text: string;
  try {
    const res = await fetch(FEED, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      console.error("luma feed failed", res.status);
      return [];
    }
    text = await res.text();
  } catch (e) {
    console.error("luma feed error", e instanceof Error ? e.name : "unknown");
    return [];
  }

  const events: Event[] = [];
  for (const ev of parseIcs(text)) {
    if (/cancel/i.test(ev.STATUS ?? "")) continue;
    const title = unescape(ev.SUMMARY);
    const starts = icsDate(ev.DTSTART);
    const uid = (ev.UID ?? "").split("@")[0];
    if (!title || !starts || !uid) continue;

    const description = unescape(ev.DESCRIPTION);
    const url = description.match(/https:\/\/(?:lu\.ma|luma\.com)\/[\w-]+/)?.[0] ?? LINKS.lumaCalendar;
    const lumaSlug = url.split("/").pop() ?? uid;
    // "Address:\nVenue\nCity, State\nCountry" block of the description.
    const addrBlock = description.split(/\n\s*\n/).find((b) => /^address:/i.test(b));
    const address = addrBlock ? addrBlock.split("\n").slice(1).map((l) => l.trim()).filter(Boolean) : [];
    const chapter = chapterFor(ev, address, chapters);
    if (!chapter) continue;
    const stamp = icsDate(ev.DTSTAMP) ?? starts;

    events.push({
      id: `${LUMA_ID_PREFIX}${uid}`,
      slug: `${slugify(title) || "bnc-event"}-${lumaSlug.toLowerCase()}`,
      chapter_id: chapter.id,
      title,
      starts_at: starts,
      ends_at: icsDate(ev.DTEND),
      format: formatOf(title),
      venue: address[0] ?? null,
      venue_address: unescape(ev.LOCATION) || null,
      luma_url: url,
      summary: null,
      theme: null,
      who_attends: null,
      agenda: null,
      capacity: null,
      price_inr: null,
      cover_image: null,
      is_published: true,
      created_at: stamp,
      updated_at: stamp,
    });
  }
  return events;
}
