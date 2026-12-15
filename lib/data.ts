import "server-only";
import { unstable_cache } from "next/cache";
import type { Tables } from "@/lib/supabase/database.types";
import { readClient } from "@/lib/supabase/server";
import { HAS_SUPABASE, SHOW_PLACEHOLDERS } from "@/lib/env";
import { CHAPTERS, EVENTS, MEMBERS, SPONSORS, STORIES, TESTIMONIALS } from "@/content/seed";
import { getLumaEvents, LUMA_ID_PREFIX, slugify } from "@/lib/luma";
import { PAST_ROOMS } from "@/content/luma-past";

export type Chapter = Tables<"chapters">;
export type Event = Tables<"events">;
export type Member = Tables<"members">;
export type Story = Tables<"stories">;
export type Testimonial = Tables<"testimonials">;
export type Sponsor = Tables<"sponsors">;
export type EventWithChapter = Event & { chapter: Pick<Chapter, "slug" | "city"> };

/** Seconds. Supabase-backed pages regenerate at most this often (ISR); `revalidateTag("content")` forces it. */
export const REVALIDATE = 600;

export { isPlaceholder } from "@/lib/is-placeholder";
import { isPlaceholder } from "@/lib/is-placeholder";

/** Seed mode visibility: published rows, plus placeholder rows when previewing. */
const visible = <T extends { is_published: boolean }>(rows: T[]) =>
  rows.filter((r) => r.is_published || (SHOW_PLACEHOLDERS && isPlaceholder(r)));

/** Cache key includes the data source and placeholder mode, so switching either never serves stale rows. */
const MODE = `${HAS_SUPABASE ? "db" : "seed"}:${SHOW_PLACEHOLDERS ? "preview" : "live"}`;
const cached = <A extends unknown[], R>(key: string, fn: (...args: A) => Promise<R>) =>
  unstable_cache(fn, ["bnc", MODE, key], { revalidate: REVALIDATE, tags: ["content", key] });

// ───────── chapters ─────────
export const getChapters = cached("chapters", async (): Promise<Chapter[]> => {
  const db = readClient();
  if (!db) return visible(CHAPTERS).sort((a, b) => a.sort_order - b.sort_order);
  const { data, error } = await db.from("chapters").select("*").order("sort_order");
  if (error) throw error;
  return data;
});

export async function getChapter(slug: string) {
  return (await getChapters()).find((c) => c.slug === slug) ?? null;
}

// ───────── events ─────────
const siteEvents = async (): Promise<Event[]> => {
  const db = readClient();
  if (!db) return visible(EVENTS);
  const { data, error } = await db.from("events").select("*").order("starts_at");
  if (error) throw error;
  return data;
};

/** Rooms already held, copied from Luma with their theme, agenda and speakers (content/luma-past.ts). */
function pastRooms(chapters: Chapter[]): Event[] {
  return PAST_ROOMS.flatMap((r) => {
    const chapter = chapters.find((c) => c.city === r.city);
    if (!chapter) return [];
    return [
      {
        id: `${LUMA_ID_PREFIX}${r.lumaId}`,
        slug: `${slugify(r.title)}-${r.url.split("/").pop()!.toLowerCase()}`,
        chapter_id: chapter.id,
        title: r.title,
        starts_at: r.starts,
        ends_at: r.ends ?? null,
        format: r.format,
        venue: r.area ? `${r.venue}, ${r.area}` : r.venue,
        venue_address: null,
        luma_url: r.url,
        summary: r.summary,
        theme: r.theme ?? null,
        who_attends: r.who ?? null,
        agenda: r.agenda ?? null,
        capacity: null,
        price_inr: r.priceInr ?? null,
        cover_image: null,
        is_published: true,
        created_at: r.starts,
        updated_at: r.starts,
      },
    ];
  });
}

/**
 * Site events (Supabase or seed), the rooms already held (content/luma-past.ts) and the public Luma calendar.
 * The same Luma event is listed once: the site's own row first, then the held-room copy, then the bare feed row.
 */
const allEvents = cached("events", async (): Promise<Event[]> => {
  const chapters = await getChapters();
  const [own, luma] = await Promise.all([siteEvents(), getLumaEvents(chapters)]);
  // lu.ma/x and luma.com/x are the same event: compare the last path segment.
  const key = (e: Event) => e.luma_url?.split("/").pop()?.toLowerCase();
  const out = [...own];
  const known = new Set(own.map(key).filter(Boolean));
  for (const e of [...pastRooms(chapters), ...luma]) {
    const k = key(e);
    if (k && known.has(k)) continue;
    if (k) known.add(k);
    out.push(e);
  }
  return out.sort((a, b) => a.starts_at.localeCompare(b.starts_at));
});

async function withChapters(events: Event[]): Promise<EventWithChapter[]> {
  const chapters = await getChapters();
  return events.flatMap((e) => {
    const c = chapters.find((ch) => ch.id === e.chapter_id);
    return c ? [{ ...e, chapter: { slug: c.slug, city: c.city } }] : [];
  });
}

const isUpcoming = (e: Event, now = Date.now()) => new Date(e.ends_at ?? e.starts_at).getTime() >= now;

/** True once an event has finished. */
export const hasEnded = (e: Event) => !isUpcoming(e);

export async function getUpcomingEvents(opts: { chapterId?: string; limit?: number } = {}) {
  const list = (await allEvents())
    .filter((e) => isUpcoming(e) && (!opts.chapterId || e.chapter_id === opts.chapterId))
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  return withChapters(opts.limit ? list.slice(0, opts.limit) : list);
}

export async function getPastEvents(opts: { chapterId?: string; limit?: number } = {}) {
  const list = (await allEvents())
    .filter((e) => !isUpcoming(e) && (!opts.chapterId || e.chapter_id === opts.chapterId))
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
  return withChapters(opts.limit ? list.slice(0, opts.limit) : list);
}

export async function getEvent(slug: string) {
  const e = (await allEvents()).find((x) => x.slug === slug);
  return e ? (await withChapters([e]))[0] ?? null : null;
}

export async function getAllEventSlugs() {
  return (await allEvents()).map((e) => e.slug);
}

/**
 * The next event for a city. If the city has none, the next event at the geographically nearest chapter,
 * so a city page never shows an empty state.
 */
export async function getNextEventFor(chapter: Chapter) {
  const own = await getUpcomingEvents({ chapterId: chapter.id, limit: 1 });
  if (own[0]) return { event: own[0], nearest: false as const };
  const chapters = await getChapters();
  const upcoming = await getUpcomingEvents();
  const dist = (c: Chapter) =>
    Math.hypot(Number(c.latitude ?? 0) - Number(chapter.latitude ?? 0), Number(c.longitude ?? 0) - Number(chapter.longitude ?? 0));
  const ranked = upcoming
    .map((e) => ({ e, d: dist(chapters.find((c) => c.id === e.chapter_id)!) }))
    .sort((a, b) => a.d - b.d || a.e.starts_at.localeCompare(b.e.starts_at));
  return ranked[0] ? { event: ranked[0].e, nearest: true as const } : null;
}

// ───────── people & proof ─────────
const allMembers = cached("members", async (): Promise<Member[]> => {
  const db = readClient();
  if (!db) return visible(MEMBERS);
  const { data, error } = await db.from("members").select("*");
  if (error) throw error;
  return data;
});

export async function getTeam() {
  return (await allMembers()).filter((m) => m.team_role).sort((a, b) => (a.team_order ?? 99) - (b.team_order ?? 99));
}

export async function getFeaturedMembers() {
  return (await allMembers()).filter((m) => m.is_featured && !m.team_role);
}

/** The member directory: consented, published members who are not team. Contact details are never selected for display. */
export async function getMembers(opts: { city?: string } = {}) {
  return (await allMembers())
    .filter((m) => !m.team_role && (!opts.city || m.city === opts.city))
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.name.localeCompare(b.name));
}

export async function getMember(id: string) {
  return (await allMembers()).find((m) => m.id === id) ?? null;
}

export const getTestimonials = cached("testimonials", async (): Promise<Testimonial[]> => {
  const db = readClient();
  if (!db) return visible(TESTIMONIALS);
  const { data, error } = await db.from("testimonials").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
});

export const getStories = cached("stories", async (): Promise<Story[]> => {
  const db = readClient();
  if (!db) return visible(STORIES);
  const { data, error } = await db.from("stories").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
});

export async function getStory(slug: string) {
  return (await getStories()).find((s) => s.slug === slug) ?? null;
}

export const getSponsors = cached("sponsors", async (): Promise<Sponsor[]> => {
  const db = readClient();
  if (!db) return visible(SPONSORS);
  const { data, error } = await db.from("sponsors").select("*").order("tier");
  if (error) throw error;
  return data;
});
