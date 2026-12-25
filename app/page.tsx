import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { CURATION, EXPERIENCES_CTA, HERO, LINKS, ROOM_STEPS, SECONDARY_CTA, SITE, STATS } from "@/content/site";
import { isLumaEvent } from "@/lib/luma";
import { TrackedLink } from "@/components/site/tracked-link";
import { ALL_EVENT_PHOTOS, CASE_VIDEO, EVENT_ALBUMS, PHOTOS, PLACED, REAL_ESTATE_ROOM, WALL_VIDEOS, type Photo, type Video } from "@/content/photos";
import { Seal } from "@/components/site/logo";
import { EventVideo } from "@/components/ui/event-video";
import { getChapters, getPastEvents, getStories, getUpcomingEvents, isPlaceholder } from "@/lib/data";
import { fmtDate, fmtTime } from "@/lib/format";
import { PAST_ROOM_BY_URL } from "@/content/luma-past";
import { pageMeta, orgJsonLd } from "@/lib/seo";
import { PrimaryCta } from "@/components/site/primary-cta";
import { JsonLd } from "@/components/site/json-ld";
import { SubscribeForm } from "@/components/forms/subscribe-form";
import { CityLights, type CityPin } from "@/components/house/city-lights";
import { CountUp } from "@/components/motion/count-up";
import { Marquee } from "@/components/motion/marquee";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { SplitWords } from "@/components/motion/split-words";

/** One tile of the home photo wall. */
type WallItem = { video: Video } | { photo: Photo };

export const revalidate = 600; // ISR; must be a literal (matches REVALIDATE in lib/data.ts)

export const metadata: Metadata = {
  ...pageMeta({
    title: "Bombay Networking Circle | The Right Rooms, The Right People",
    ogTitle: "The right rooms change everything. The right people make it happen.",
    description: "Discover Bombay Networking Circle, a growing network connecting people across cities, industries and experiences.",
    path: "/",
  }),
  title: {
    absolute: "Bombay Networking Circle | The Right Rooms, The Right People",
  },
};

/** §4 — who BNC is for. Aspirational, not exclusive for its own sake. */
const AUDIENCES = [
  {
    title: "Founders & business owners",
    body: "Expand your network, discover perspectives and build meaningful business relationships.",
  },
  {
    title: "Creators & experts",
    body: "Meet people who value your expertise and understand the work you're building.",
  },
  {
    title: "Operators & professionals",
    body: "Build relationships beyond your immediate workplace or industry.",
  },
  {
    title: "Investors & ecosystem builders",
    body: "Explore new ideas, people and opportunities across the ecosystem.",
  },
];

/** Well-known names who have been part of BNC rooms, with portraits supplied by BNC (the only portraits on the site).
 *  `luma` links each name to the room they were part of, when there is one. */
const NETWORK_NAMES: { name: string; role: string; note: string; photo: string; luma?: string }[] = [
  { name: "Dhyey Shah", role: "Shivalik Group", note: "Ahmedabad real estate developer. Featured at Real Estate Room 2.0, Mumbai.", photo: "/photos/person-dhyey-shah.webp", luma: "https://luma.com/90w9xz7d" },
  { name: "Chintan Vasani", role: "Founder Partner, WibesRealty", note: "Speaker at the Real Estate Room, Mumbai Edition.", photo: "/photos/person-chintan-vasani.webp", luma: "https://luma.com/2ltwf46h" },
  { name: "Sahil Jindal", role: "Part of the BNC network", note: "One of the builders and founders who make the circle what it is.", photo: "/photos/person-sahil-jindal.webp" },
];
/** §5 — the ecosystem. Introductions are listed because hosts already make them after each room (see CURATION). */
const ECOSYSTEM = [
  {
    title: "Curated Rooms",
    body: "Purposeful gatherings built around people, ideas and conversations.",
  },
  {
    title: "Introductions",
    body: "Connecting people who may have a reason to know each other.",
  },
  {
    title: "Collaborations",
    body: "Creating space for partnerships, shared projects and new possibilities.",
  },
  {
    title: "City Chapters",
    body: "A network that connects people across cities and local ecosystems.",
  },
  {
    title: "Experiences & IPs",
    body: "Distinct BNC experiences built around specific interests, industries and themes.",
  },
];

/** §7 fallback: the three kinds of story BNC is collecting, shown as the format, never as invented outcomes. */
const STORY_FORMATS = [
  {
    kind: "A business collaboration",
    people: "Two members from different businesses or industries.",
    connection: "Seated together because one had a need the other had already solved.",
    next: "A project, partnership or client relationship that started at the table.",
  },
  {
    kind: "A professional introduction",
    people: "A member with a specific ask, and someone a host knew could help.",
    connection: "A direct introduction made by the host after hearing the ask in the room.",
    next: "A hire, an adviser or a first customer, followed up within a week.",
  },
  {
    kind: "A relationship beyond the room",
    people: "Members who met at one experience and kept showing up.",
    connection: "Shared rooms across months, and a reason to keep talking.",
    next: "An ongoing working relationship that neither would have found alone.",
  },
];

/** §12 — the doubts visitors have but rarely ask. Answers state the real access model, no promised timelines. */
const FAQS = [
  {
    q: "What is Bombay Networking Circle?",
    a: "A growing community of founders, operators, creators and professionals across Indian cities. BNC brings people together through curated rooms: small, hosted experiences built around a theme and the people who should be in the room.",
  },
  {
    q: "Who can be part of BNC?",
    a: "People who are building something and want meaningful relationships: founders and business owners, creators and experts, operators and professionals, and investors and ecosystem builders. What matters is what you bring and how you take part.",
  },
  {
    q: "What does curated mean at BNC?",
    a: "Every room starts with an intention: a theme, a conversation, a group of people with different perspectives on it. We decide who should be in the room using what people tell us when they request access, and a host runs the conversation so people connect beyond introductions.",
  },
  {
    q: "Is BNC only for founders?",
    a: "No. Founders are a big part of the circle, but rooms bring together people across industries and professional backgrounds, because the useful introductions are often across them.",
  },
  {
    q: "Do I need to attend an experience to be part of BNC?",
    a: "Requesting access is free. Once we've read your request, we'll share the next step, usually an invitation to a room that fits you. After your first room you join the member community and hear about new experiences first.",
  },
  {
    q: "Are BNC experiences paid?",
    a: "Joining is free. Experiences are paid, and pricing depends on the experience. Every experience shows its price before you commit.",
  },
  {
    q: "How do I request access?",
    a: "Fill in the short Request Access form: who you are, what you're working on and what you'd like to explore through BNC. It takes a few minutes.",
  },
  {
    q: "What happens after I request access?",
    a: "A person on the BNC team reads every request. We'll review your details and share the next step by email, including experiences that may be relevant to you.",
  },
];

/** Stagger delay for [data-reveal] / [data-load] (read by the motion CSS as --d). */
const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

const day = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));

export default async function HomePage() {
  const [chapters, upcoming, past, stories] = await Promise.all([getChapters(), getUpcomingEvents({ limit: 3 }), getPastEvents(), getStories()]);
  const realStories = stories.filter((s) => s.is_published && !isPlaceholder(s)).slice(0, 3);
  const room = past.find((e) => e.is_published && !isPlaceholder(e));
  /** The Real Estate Room's page on this site (from Luma), or its Luma page if the feed is unavailable. */
  const reRoom = past.find((e) => e.luma_url && EVENT_ALBUMS[e.luma_url]);
  const reHref = reRoom ? `/rooms/${reRoom.slug}` : "https://luma.com/2ltwf46h";
  /** The three most recent rooms already held, with their speakers from content/luma-past.ts. */
  const recent = past.flatMap((e) => (e.luma_url && PAST_ROOM_BY_URL[e.luma_url] ? [{ e, held: PAST_ROOM_BY_URL[e.luma_url] }] : [])).slice(0, 3);
  const pins: CityPin[] = chapters.map((c) => ({
    slug: c.slug,
    city: c.city,
    tag: c.is_flagship ? "Flagship · where it started" : c.lead_name ? `Led by ${c.lead_name}` : "City chapter",
    lat: c.latitude,
    lng: c.longitude,
    flagship: c.is_flagship,
  }));
  const [membersStat, citiesStat, eventsStat] = STATS.items;
  /** Ecosystem tiles: one photo each, none repeated elsewhere on this page. */
  const tilePhotos: Photo[] = [REAL_ESTATE_ROOM.roomSeated, PHOTOS.mastersLibrary, PHOTOS.mastersOverhead, PHOTOS.delhiSession, PHOTOS.gardenTalk];
  const gallery: Photo[] = [REAL_ESTATE_ROOM.speakers, REAL_ESTATE_ROOM.groupSeven, REAL_ESTATE_ROOM.conversation, REAL_ESTATE_ROOM.guestsFourB];
  /** Photo wall: clips and photos alternate. Nothing already shown on this page, no stage shots with speaker slides,
   *  and only full rows of four so the grid never ends with empty cells. */
  const usedHere = new Set([PLACED.homeHero, PHOTOS.mastersCircle, PLACED.homeWhy, PHOTOS.mastersPanel, ...tilePhotos, ...gallery].map((x) => x.src));
  const wallPhotos = ALL_EVENT_PHOTOS.filter((x) => !usedHere.has(x.src));
  const wallAll = Array.from({ length: Math.max(WALL_VIDEOS.length, wallPhotos.length) }, (_, i): WallItem[] => [
    ...(WALL_VIDEOS[i] ? [{ video: WALL_VIDEOS[i] }] : []),
    ...(wallPhotos[i] ? [{ photo: wallPhotos[i] }] : []),
  ]).flat();
  const wall = wallAll.slice(0, Math.max(4, wallAll.length - (wallAll.length % 4)));

  return (
    <>
      <JsonLd data={orgJsonLd()} />
      <ScrollProgress />

      {/* ───── 1. Hero: full-bleed photo ───── */}
      <section className="fc-hero" aria-labelledby="hero-title">
        <div className="fc-hero-media">
          <div className="fc-beams" aria-hidden="true" />
          <Image src={PLACED.homeHero.src} alt={PLACED.homeHero.alt} fill priority sizes="(max-width: 640px) 300vw, (max-width: 1020px) 170vw, 100vw" />
        </div>
        <div className="hr-wrap fc-hero-inner">
          <div>
            <span className="fc-label" data-load style={{ marginBottom: 22, ...d(300) }}>
              Bombay Networking Circle
            </span>
            <h1 id="hero-title">
              <span className="fc-line" style={d(450)}>
                <span>The right rooms change everything.</span>
              </span>
              <span className="fc-line fc-gold" style={d(650)}>
                <span>The right people make it happen.</span>
              </span>
            </h1>
            <div className="fc-hero-stats" data-load style={d(1000)}>
              {[membersStat, citiesStat, eventsStat].map((s) => (
                <div key={s.label}>
                  <b>
                    <CountUp value={s.value} />
                  </b>
                  <span>{s.label === "events held" ? "experiences hosted" : s.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="fc-hero-aside" data-load style={d(1150)}>
            <p>{HERO.sub}</p>
            <div className="fc-ctas">
              <PrimaryCta size="lg" placement="home-hero" className="hr-btn hr-btn-primary" />
              <Link href={SECONDARY_CTA.href} className="hr-btn hr-btn-quiet">
                {SECONDARY_CTA.label}
              </Link>
            </div>
            <small className="fc-small">As of {STATS.asOf}. Joining is free; experiences are paid.</small>
          </div>
        </div>
        <span className="fc-cue" aria-hidden="true" />
      </section>

      {/* ───── City marquee ───── */}
      <div className="fc-marquee" aria-hidden="true">
        <Marquee duration={50}>
          {[...pins.map((c) => c.city), "Curated rooms", "The right people"].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </Marquee>
      </div>

      {/* ───── 2. What is BNC ───── */}
      <section className="fc-what fc-section" aria-labelledby="what-title">
        <div className="fc-what-media parallax">
          <div className="fc-beams" aria-hidden="true" />
          <Image src={PHOTOS.mastersCircle.src} alt="" fill sizes="100vw" />
        </div>
        <div className="hr-wrap">
          <div className="fc-what-body" data-reveal>
            <span className="fc-label">What is BNC</span>
            <h2 id="what-title" className="fc-h3">
              More than being <span className="fc-gold">in the room.</span>
            </h2>
            <p className="fc-what-text">
              Bombay Networking Circle is a growing network of people who believe <span className="fc-gold">the right relationships</span> can change what you build next.
            </p>
          </div>
        </div>
      </section>
      <section className="fc-section-tight" aria-label="What we believe">
        <div className="hr-wrap">
          <p className="fc-statement fc-center" data-reveal>
            <span className="fc-gold">Your network should not be limited to who you already know.</span> It should introduce you to perspectives, people and possibilities you haven&rsquo;t encountered
            yet.
          </p>
        </div>
      </section>

      {/* ───── 3. Who is BNC for? ───── */}
      <section className="fc-section" aria-labelledby="for-title">
        <div className="hr-wrap">
          <div className="fc-center" style={{ maxWidth: "52rem" }}>
            <span className="fc-label">Who it&rsquo;s for</span>
            <SplitWords id="for-title" className="fc-h2" style={{ marginTop: 18 }} accentClassName="fc-gold" text="For people building *what’s next.*" />
            <p className="fc-lede fc-center" style={{ marginTop: 22 }}>
              You&rsquo;re welcome here because you have something meaningful to contribute, and you&rsquo;re interested in building relationships that last.
            </p>
          </div>
          <div className="fc-figures">
            {STATS.items.map((s, i) => (
              <div key={s.label} data-reveal style={d(i * 90)}>
                <b>
                  <CountUp value={s.value} />
                </b>
                <span>{s.label === "events held" ? "experiences hosted" : s.label}</span>
              </div>
            ))}
          </div>
          <ul className="fc-audiences">
            {AUDIENCES.map((a, i) => (
              <li key={a.title} data-reveal style={d(i * 90)}>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───── In our network: one slide of well-known names ───── */}
      <section className="fc-section-tight" aria-labelledby="names-title">
        <div className="hr-wrap">
          <div className="fc-names">
            <div className="fc-names-head">
              <span className="fc-label">Top names in our network</span>
              <SplitWords id="names-title" className="fc-h2" accentClassName="fc-gold" text="The people *in the room.*" />
              <p className="fc-lede">Developers, founders and leaders who have been part of BNC rooms.</p>
            </div>
            <ul className="fc-names-list">
              {NETWORK_NAMES.map((n, i) => {
                const ev = n.luma ? past.find((e) => e.luma_url === n.luma) : undefined;
                const body = (
                  <>
                    <span className="fc-names-photo">
                      <Image src={n.photo} alt={`${n.name}, ${n.role}`} fill sizes="(max-width: 1020px) 90vw, 30vw" />
                    </span>
                    <h3>{n.name}</h3>
                    <b>{n.role}</b>
                    <p>{n.note}</p>
                    {ev && <span className="fc-names-more">See the room</span>}
                  </>
                );
                return (
                  <li key={n.name} data-reveal style={d(i * 120)}>
                    {ev ? <Link href={`/rooms/${ev.slug}`}>{body}</Link> : <div>{body}</div>}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ───── 4. Experiences, straight from Luma ───── */}
      <section className="fc-section" aria-labelledby="xp-title">
        <div className="hr-wrap">
          <div className="fc-head">
            <div>
              <span className="fc-label">Experiences</span>
              <SplitWords id="xp-title" className="fc-h2" accentClassName="fc-gold" text="Find your next *BNC experience.*" />
            </div>
            <span style={{ display: "flex", flexWrap: "wrap", gap: 28 }}>
              <Link href="/rooms" className="fc-link">
                All experiences
              </Link>
              <TrackedLink href={LINKS.lumaCalendar} event="rsvp_click" props={{ source: "home-luma-calendar" }} newTab className="fc-link">
                Our Luma calendar
                <span className="sr-only"> (opens in a new tab)</span>
              </TrackedLink>
            </span>
          </div>
          <div className="fc-cards">
            {upcoming.length ? (
              upcoming.map((r, i) => (
                <Link key={r.id} href={`/rooms/${r.slug}`} className="fc-card" data-reveal style={d(i * 110)}>
                  <div className="fc-card-top">
                    <span className="fc-label">{r.theme ?? r.chapter.city}</span>
                    <h3>{r.title}</h3>
                  </div>
                  <dl>
                    <div>
                      <dt>City</dt>
                      <dd>{r.chapter.city}</dd>
                    </div>
                    {r.who_attends && (
                      <div>
                        <dt>Designed for</dt>
                        <dd>{r.who_attends}</dd>
                      </div>
                    )}
                    <div>
                      <dt>When</dt>
                      <dd>
                        {day(r.starts_at)}, {fmtTime(r.starts_at)}
                        {r.venue ? ` · ${r.venue}` : ""}
                      </dd>
                    </div>
                  </dl>
                  <div className="fc-card-foot">
                    <span className="fc-small">{r.capacity ? `${r.capacity} seats` : "Limited seats"}</span>
                    <b>{isLumaEvent(r) ? "RSVP on Luma" : r.price_inr != null ? `₹${r.price_inr.toLocaleString("en-IN")}` : "Price on invite"}</b>
                  </div>
                </Link>
              ))
            ) : (
              <div className="fc-empty">
                <b>The next experiences are being planned.</b>
                <p className="fc-small">New experiences go to members first. Request access, or leave your email below, and you&rsquo;ll hear when your city has one.</p>
              </div>
            )}
          </div>
          {recent.length > 0 && (
            <>
              <h3 className="fc-label fc-subhead">Recently held</h3>
              <div className="fc-cards">
                {recent.map(({ e, held }, i) => {
                  const people = held.speakers?.filter((sp) => sp.name !== "Isha Ostwal") ?? [];
                  return (
                    <Link key={e.id} href={`/rooms/${e.slug}`} className="fc-card" data-reveal style={d(i * 110)}>
                      <div className="fc-card-top">
                        <span className="fc-label">{held.feature ?? e.theme ?? e.chapter.city}</span>
                        <h4>{e.title}</h4>
                      </div>
                      <dl>
                        <div>
                          <dt>Held</dt>
                          <dd>
                            {fmtDate(e.starts_at)} · {held.online ? "Online" : e.chapter.city}
                          </dd>
                        </div>
                        {people.length > 0 && (
                          <div>
                            <dt>{held.feature ? "Featuring" : "Speakers"}</dt>
                            <dd>{people.map((sp) => `${sp.name}, ${sp.role}`).join(" · ")}</dd>
                          </div>
                        )}
                        {held.partner && (
                          <div>
                            <dt>With</dt>
                            <dd>{held.partner}</dd>
                          </div>
                        )}
                      </dl>
                      <div className="fc-card-foot">
                        <span className="fc-small">{held.guests ? `${held.guests} guests` : "Held"}</span>
                        <b>See the room</b>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ───── Real Estate Room, Mumbai Edition: a photo story ───── */}
      <section className="fc-section-tight" aria-labelledby="re-title">
        <div className="hr-wrap">
          <div className="fc-head">
            <div>
              <span className="fc-label">Real Estate Room · Mumbai Edition</span>
              <SplitWords id="re-title" className="fc-h2" accentClassName="fc-gold" text="Inside *the room.*" />
              <p className="fc-small" style={{ marginTop: 14 }}>
                6 Oct 2026 · Lower Parel, Mumbai · 40 developers, investors and founders around one table.
              </p>
            </div>
            <Link href={reHref} className="fc-link">
              See the full album
            </Link>
          </div>
          <div className="fc-gallery">
            {gallery.map((p, i) => (
              <figure key={p.src} className="fc-photo" data-reveal="img" style={d(i * 120)}>
                <Image src={p.src} alt={p.alt} fill sizes={i === 0 ? "(max-width: 640px) 100vw, 45vw" : i === 3 ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"} />
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ───── 5. From past rooms: video wall ───── */}
      <section className="fc-section" aria-labelledby="wall-title">
        <div className="hr-wrap">
          <div className="fc-head">
            <SplitWords id="wall-title" className="fc-h2" accentClassName="fc-gold" text="From *past rooms.*" />
            <p className="fc-small">
              {eventsStat.value} experiences hosted as of {STATS.asOf}.
            </p>
          </div>
          <div className="fc-wall">
            {wall.map((item, i) =>
              "video" in item ? (
                <figure key={item.video.src} className="fc-photo" data-reveal="img" style={d((i % 4) * 110)}>
                  <EventVideo video={item.video} />
                </figure>
              ) : (
                <figure key={item.photo.src} className="fc-photo" data-reveal="img" style={d((i % 4) * 110)}>
                  <Image src={item.photo.src} alt={item.photo.alt} fill sizes="(max-width: 1020px) 50vw, 25vw" />
                </figure>
              ),
            )}
          </div>
        </div>
      </section>

      {/* ───── 6. The BNC ecosystem: photo tiles ───── */}
      <section className="fc-section" aria-labelledby="eco-title">
        <div className="hr-wrap">
          <div className="fc-head">
            <div>
              <span className="fc-label">The BNC ecosystem</span>
              <SplitWords id="eco-title" className="fc-h2" accentClassName="fc-gold" text="One network. *Many ways to experience it.*" />
            </div>
          </div>
          <ul className="fc-tiles">
            {ECOSYSTEM.map((e, i) => (
              <li key={e.title} className="fc-tile" data-reveal="img" style={d((i % 3) * 120)}>
                <figure style={{ margin: 0 }}>
                  <Image src={tilePhotos[i].src} alt={tilePhotos[i].alt} fill sizes={i < 3 ? "(max-width: 640px) 100vw, (max-width: 1020px) 50vw, 33vw" : "(max-width: 640px) 100vw, 50vw"} />
                  <figcaption>
                    <h3>{e.title}</h3>
                    <p>{e.body}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───── 7. What happens when people connect? ───── */}
      <section className="fc-section" aria-labelledby="stories-title">
        <div className="hr-wrap">
          <div className="fc-head">
            <div>
              <span className="fc-label">Member stories</span>
              <SplitWords id="stories-title" className="fc-h2" style={{ maxWidth: "20ch" }} accentClassName="fc-gold" text="The value of a connection is *what happens next.*" />
            </div>
            <Link href="/stories" className="fc-link">
              All stories
            </Link>
          </div>
          <div className="fc-quotes">
            {realStories.length
              ? realStories.map((s, i) => (
                  <article key={s.id} className="fc-quote" data-reveal style={d(i * 110)}>
                    <span className="fc-label">Member story</span>
                    <h3 className="fc-h3">
                      <Link href={`/stories/${s.slug}`}>{s.headline}</Link>
                    </h3>
                    <dl>
                      <div>
                        <dt>The people</dt>
                        <dd>{s.problem}</dd>
                      </div>
                      <div>
                        <dt>The connection</dt>
                        <dd>{s.connection}</dd>
                      </div>
                      <div>
                        <dt>What happened next</dt>
                        <dd>{s.outcome}</dd>
                      </div>
                    </dl>
                  </article>
                ))
              : STORY_FORMATS.map((s, i) => (
                  <article key={s.kind} className="fc-quote" data-reveal style={d(i * 110)}>
                    <span className="fc-label">Story format</span>
                    <h3 className="fc-h3">{s.kind}</h3>
                    <p className="fc-small">{s.next}</p>
                  </article>
                ))}
          </div>
          {!realStories.length && (
            <p className="fc-small" style={{ marginTop: 28 }}>
              We&rsquo;re collecting verified member stories in these three shapes. Have one?{" "}
              <Link href="/contact" className="fc-gold" style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>
                Tell us
              </Link>
              .
            </p>
          )}
        </div>
      </section>

      {/* ───── 8. Chapters ───── */}
      <section className="hr-cities" aria-labelledby="cities-title" style={{ paddingTop: 0 }}>
        <div className="hr-wrap hr-cities-grid">
          <CityLights cities={pins} />
        </div>
      </section>

      {/* ───── 9. What are curated rooms? ───── */}
      <section id="curated-rooms" className="fc-section" aria-labelledby="curated-title">
        <div className="hr-wrap">
          <div className="fc-culture">
            <div>
              <span className="fc-label">Curated rooms</span>
              <SplitWords id="curated-title" className="fc-h2" style={{ marginTop: 18 }} accentClassName="fc-gold" text="Not every room is *the right room.*" />
              <p className="fc-lede" style={{ marginTop: 22 }}>
                Every BNC room begins with an intention. A theme. A conversation. A group of people who can bring different perspectives to the same table.
              </p>
              <ol className="fc-steps">
                {CURATION.map((c, i) => (
                  <li key={c.title} data-reveal style={d(i * 90)}>
                    <span className="n" aria-hidden="true">
                      {i + 1}
                    </span>
                    <h3>{c.title}</h3>
                    <p>{c.body}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="fc-film" data-reveal="img">
              <div className="fc-photo">
                <EventVideo video={CASE_VIDEO} />
              </div>
            </div>
          </div>
          <article className="fc-case" aria-labelledby="case-title" data-reveal>
            <div>
              <span className="fc-label">{room ? `A real BNC room · ${room.chapter.city}` : "Anatomy of a BNC room"}</span>
              <h3 id="case-title" className="fc-h3">
                {room ? room.title : "How a room comes together"}
              </h3>
            </div>
            <dl>
              <div>
                <dt>The theme</dt>
                <dd>{room ? (room.theme ?? room.title) : "One theme per room, set before anyone is invited, so everyone arrives for the same conversation."}</dd>
              </div>
              <div>
                <dt>How it was structured</dt>
                <dd>{ROOM_STEPS.map((s) => s.title).join(" → ")}.</dd>
              </div>
              <div>
                <dt>What happened after</dt>
                <dd>{CURATION[3].detail}</dd>
              </div>
            </dl>
          </article>
        </div>
      </section>

      {/* ───── 10. How to become part of BNC ───── */}
      <section className="fc-section" data-tone="ink" aria-labelledby="join-title">
        <div className="hr-wrap fc-join">
          <div>
            <span className="fc-label">Request access</span>
            <SplitWords id="join-title" className="fc-h2" style={{ marginTop: 18 }} accentClassName="fc-gold" text="Find your place *in the circle.*" />
            <p className="fc-lede" style={{ marginTop: 22 }}>
              Tell us what you&rsquo;re building. We&rsquo;ll match you to the rooms that fit.
            </p>
            <div className="fc-ctas" style={{ marginTop: 32 }}>
              <PrimaryCta size="lg" placement="home-join" className="hr-btn hr-btn-primary" />
              <Link href={EXPERIENCES_CTA.href} className="hr-btn hr-btn-quiet">
                {EXPERIENCES_CTA.label}
              </Link>
            </div>
          </div>
          <ol className="fc-join-steps" data-reveal style={d(150)}>
            <li>
              <div>
                <b>Tell us about yourself</b>
                <p>A short form: who you are, what you&rsquo;re working on, what you&rsquo;d like to explore. Free, and a few minutes.</p>
              </div>
            </li>
            <li>
              <div>
                <b>A person reads it</b>
                <p>Someone on the BNC team reviews every request. No automated filters.</p>
              </div>
            </li>
            <li>
              <div>
                <b>We share the next step</b>
                <p>Usually an invitation to an experience that fits you, with the price shown up front.</p>
              </div>
            </li>
          </ol>
          <div className="fc-join-stay">
            <SubscribeForm variant="city" source="home" id="home-stay" label="Not ready yet? Stay connected: get new experiences in your city by email." />
          </div>
        </div>
      </section>

      {/* ───── 11. Why BNC exists ───── */}
      <section className="fc-section" aria-labelledby="why-title">
        <div className="hr-wrap fc-why">
          <div className="fc-why-text">
            <span className="fc-label">Why BNC exists</span>
            <SplitWords id="why-title" className="fc-h2" style={{ margin: "18px 0 26px" }} accentClassName="fc-gold" text="Because growth doesn’t happen *in isolation.*" />
            <p className="fc-lede">We started BNC with a simple belief. The people you meet can influence the things you build, the opportunities you discover and the way you see the world.</p>
            <p className="fc-lede">But meaningful relationships don&rsquo;t happen by accident. They happen when the right people come together with the right intention.</p>
            <p className="fc-lede">BNC exists to create more of those moments, across cities, industries and experiences.</p>
            <p className="fc-cite">
              <b>Isha Vijay Ostwal</b>
              <span>Founder, {SITE.name} · National Convenor, JIIF (JITO Apex) · Global Shaper, World Economic Forum</span>
            </p>
          </div>
          <div className="fc-photo fc-torn parallax">
            <Image src={PLACED.homeWhy.src} alt={PLACED.homeWhy.alt} fill sizes="(max-width: 1020px) 100vw, 45vw" />
          </div>
        </div>
      </section>

      {/* ───── 12. FAQ ───── */}
      <section className="fc-section" aria-labelledby="faq-title">
        <div className="hr-wrap fc-faq">
          <div>
            <span className="fc-label">FAQ</span>
            <SplitWords id="faq-title" className="fc-h2" style={{ marginTop: 18 }} accentClassName="fc-gold" text="Questions *people ask.*" />
            <p className="fc-small" style={{ marginTop: 18 }}>
              Quick answers on who BNC is for, how to join and what experiences cost.
            </p>
            <p style={{ marginTop: 28 }}>
              <Link href="/faq" className="fc-link">
                All questions
              </Link>
            </p>
          </div>
          <div className="fc-faq-list">
            {FAQS.map((f, i) => (
              <details key={f.q} data-reveal style={d(i * 60)}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      {/* ───── 13. Final CTA: the application card ───── */}
      <section className="fc-section-tight" aria-labelledby="final-title" style={{ paddingTop: 0 }}>
        <div className="hr-wrap">
          <div className="fc-apply" data-reveal>
            <Seal />
            <SplitWords id="final-title" className="fc-h2" accentClassName="fc-gold" text="A network *worth being part of.*" />
            <p className="fc-lede">The right rooms change everything. The right people make it happen.</p>
            <div className="fc-ctas">
              <PrimaryCta size="lg" placement="home-closing" className="hr-btn hr-btn-primary" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
