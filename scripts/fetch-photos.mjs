#!/usr/bin/env node
/**
 * Real BNC photography from two sources, cropped and graded once with one consistent treatment, and written
 * to public/photos/*.webp (and partner logos to public/partners/*.webp):
 *   1. assets/  — the previous site's own photos and brand logos, kept in this repo as source files.
 *                 (The old AI-generated avatar images and the pharmacy-template logo were removed.)
 *   2. AkshatRathod7/ishawebsite at a pinned commit — the garden-café meetup photo.
 *
 * Runs automatically before `next build` (npm "prebuild"). Skips files that already exist unless --force.
 * Why a script instead of committing the JPEGs: the outputs are reproducible from the source, and the
 * crops are documented here (which tile of the collage is which). Swap SOURCES when BNC supplies its own
 * high-resolution event set (see CONTENT-TODO.md).
 *
 * The manifest the site reads (sizes, alt text) is content/photos.ts. Keep the two in sync.
 */
import { mkdir, writeFile, access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "photos");
const COMMIT = "283b5d58ea84936fe933e6ce3ce459b00a2671b0";
const RAW = (file) => `https://raw.githubusercontent.com/AkshatRathod7/ishawebsite/${COMMIT}/${file}`;
const force = process.argv.includes("--force");

/** One grade for every photo, so a mixed set reads as one body of work. */
const grade = (img) => img.modulate({ saturation: 0.84, brightness: 1.02 }).linear(0.96, 6).sharpen({ sigma: 0.6 });

/**
 * The 3×3 BNC collage (bnc.jpeg) used to be cut into ~300px tiles. At that size every tile looked blurred once a page
 * showed it at 300–400 CSS px on a 2× screen, so the tiles are no longer produced; pages use full-size photos instead.
 */
// No personal portraits of the founder or anyone else: event photos only (owner's request, 3 Dec 2026).
// room-d (pune.jpg) and room-f (ahmedabad.jpg) were the same frames as event-office-group and event-bougainvillea.
const JOBS = [
  { out: "meetup-garden-room.webp", src: "commuintymeetup.jpeg", crop: { left: 0, top: 100, width: 1600, height: 1067 }, width: 1600, quality: 82 },
];

// One photo per venue/backdrop (reviewed 3 Dec 2026). Dropped as repeats of the same backdrop: event1 (garden courtyard,
// dark), event2, event3 and the Drive Delhi set (the office shown in the office-group video), event4/event5 (same hall as career-connect),
// event6 (same garden as garden-talk), event7 (same bougainvillea as garden-bougainvillea).
const LEGACY = [
  ["event-stage-night.webp", "gallery/main-photo.jpg", 800, "Members on a stage at an evening event."],
  ["room-a.webp", "mumbai.jpg", 1200, "A large group of members photographed together at a BNC evening."],
  ["room-b.webp", "bangalore.jpg", 1200, "Members standing together in an office event space."],
  ["room-c.webp", "delhi.jpg", 1200, "A large crowd at an evening event under string lights."],
  ["room-e.webp", "hyderabad.jpg", 1200, "Members standing together in a café with a slatted wooden ceiling."],
  ["room-g.webp", "nashik.jpg", 1200, "A full café room of members standing behind round tables."],
  ["room-h.webp", "surat.jpg", 1200, "An outdoor group photo of members, some seated in front."],
  // Event photos supplied by BNC (3 Dec 2026).
  ["real-estate-room-mumbai.webp", "events/real-estate-room-mumbai.jpg", 1800, "Real Estate Room, Mumbai."],
  ["garden-bougainvillea.webp", "events/garden-bougainvillea.jpg", 1320, "Garden café."],
  ["garden-talk.webp", "events/garden-talk.jpg", 1125, "Garden session."],
  ["career-connect.webp", "events/career-connect.jpg", 1800, "Career Connect."],
  // Real Estate Room, Mumbai Edition (6 Oct 2026): the event photographer's set from BNC's Drive, 11 distinct moments.
  ["re-speakers-at-screen.webp", "events/real-estate-room/speakers-at-screen.jpg", 1600, "Real Estate Room."],
  ["re-room-seated.webp", "events/real-estate-room/room-seated.jpg", 1600, "Real Estate Room."],
  ["re-guests-four.webp", "events/real-estate-room/guests-four.jpg", 1067, "Real Estate Room."],
  ["re-conversation.webp", "events/real-estate-room/conversation.jpg", 1600, "Real Estate Room."],
  ["re-guests-pair.webp", "events/real-estate-room/guests-pair.jpg", 1067, "Real Estate Room."],
  ["re-group-seven.webp", "events/real-estate-room/group-seven.jpg", 1600, "Real Estate Room."],
  ["re-thumbs-up.webp", "events/real-estate-room/thumbs-up.jpg", 1067, "Real Estate Room."],
  ["re-guests-four-b.webp", "events/real-estate-room/guests-four-b.jpg", 1600, "Real Estate Room."],
  ["re-networking.webp", "events/real-estate-room/networking.jpg", 1600, "Real Estate Room."],
  ["re-exchanging-cards.webp", "events/real-estate-room/exchanging-cards.jpg", 1067, "Real Estate Room."],
  ["re-laughing.webp", "events/real-estate-room/laughing.jpg", 1067, "Real Estate Room."],
].map(([out, file, width]) => ({ out, src: `local:${file}`, crop: null, width, quality: 84 }));

const BRANDS = ["brand1.jpg", "brand2.png", "brand3.png", "brand4.png", "brand5.png", "brand6.jpg", "brand7.png", "brand8.jpg", "brand9.jpg", "brand10.jpg"];

const cache = new Map();
async function source(file) {
  if (file.startsWith("local:")) return readFile(path.join(ROOT, "assets", file.slice(6)));
  if (!cache.has(file)) {
    const res = await fetch(RAW(file));
    if (!res.ok) throw new Error(`fetch-photos: ${file} → HTTP ${res.status}`);
    cache.set(file, Buffer.from(await res.arrayBuffer()));
  }
  return cache.get(file);
}

const exists = (p) => access(p).then(() => true, () => false);

await mkdir(OUT, { recursive: true });
let made = 0;
for (const job of [...JOBS, ...LEGACY]) {
  const dest = path.join(OUT, job.out);
  if (!force && (await exists(dest))) continue;
  let img = sharp(await source(job.src)).rotate();
  if (job.crop) img = img.extract(job.crop);
  if (job.width) img = img.resize({ width: job.width, withoutEnlargement: true });
  const buf = await grade(img).webp({ quality: job.quality ?? 78, effort: 5 }).toBuffer();
  await writeFile(dest, buf);
  const meta = await sharp(buf).metadata();
  console.log(`  ${job.out}  ${meta.width}×${meta.height}  ${(buf.length / 1024).toFixed(0)} KB`);
  made++;
}
// Partner/brand logos from the previous site: normalised to 320px wide, no grade (logos keep their colours).
const LOGOS = path.join(ROOT, "public", "partners");
await mkdir(LOGOS, { recursive: true });
for (const file of BRANDS) {
  const dest = path.join(LOGOS, file.replace(/\.(jpg|png)$/, ".webp"));
  if (!force && (await exists(dest))) continue;
  await sharp(path.join(ROOT, "assets", "brands", file)).resize({ width: 320, height: 320, fit: "inside" }).webp({ quality: 85 }).toFile(dest);
  made++;
}
console.log(made ? `fetch-photos: wrote ${made} file(s) to public/photos` : "fetch-photos: up to date");

// ───────── 3. BNC's Google Drive event folders ─────────
// Files are shared "anyone with the link". Drive's thumbnail endpoint returns a JPEG for every type (including HEIC,
// which sharp can't decode), sized to 2000px. Fetched at build time; failures are skipped, never fatal, and
// content/drive-photos.json lists exactly what was written so the site never points at a missing file.
// Drive: one photo per backdrop. The Surat café set is all one venue (kept: the group photo); the Delhi office set is
// the office shown in the office-group video; the Masters' Union panel is the same hall as career-connect.
const DRIVE = [
  { key: "surat", label: "BNC Surat Edition", ids: ["14zbT4tsxHDEs1KIq-kx_tdd5i2Kix5EU"] },
];
/** Drive files never shown: selfies, personal portraits, unusable shots and repeated frames (reviewed 3 Dec 2026). */
const DRIVE_EXCLUDE = new Set([
  "1mfovfVVyxuEOjZWqnFffm7JfW6GOF2gY", // two-person selfie
  "1ZaW6xgQIrPVwmhHweTKOsdTcEvS7VxeS", // founder's mirror selfie
  "152FrZeDc05x_NohYYb7BGLhYGSgZLEb_", // two-person close-up
  "19Z4tClGletORx_5dNw9b4B7Qdpd_UoqX", // single-person portrait
  "1ioZalQZHFl4svDOz3UYU3_VmG1Re-_l9", // single-person close-up
  "1S5dLebZS4KZs7rMzdvhQXD8iW42Brqg1", // single-person close-up
  "1j9CYff0eD8vHlpDK3z6OV6D-lXMxruxO", // accidental blurry shot
  "1GiPix8hIhBn-DMEEPTbzqHH-uQwKPiin", // same frame as 1qcv1ABD…
  "1GkrwrRxUvExZu3k_WGt6_EheeT7UoaB2", // same frame as 1RBYmhTt…
  "1E0VBRc7w8UgI6qqNvjnqJityBSQi7MHB", // same frame as 1RBYmhTt…
  "1yOuNPhIuuXbiMNsHPhyTCTkzyHnOAsY6", // same frame as 1nbl9YWJ…
]);
const MANIFEST = path.join(ROOT, "content", "drive-photos.json");
const driveUrls = (id) => [
  `https://drive.google.com/thumbnail?id=${id}&sz=w2000`,
  `https://lh3.googleusercontent.com/d/${id}=w2000`,
];
async function fetchDrive(id) {
  for (const url of driveUrls(id)) {
    try {
      const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20_000) });
      const type = res.headers.get("content-type") ?? "";
      if (res.ok && type.startsWith("image/")) return Buffer.from(await res.arrayBuffer());
    } catch {
      /* try the next URL */
    }
  }
  return null;
}
const manifest = [];
const driveJobs = DRIVE.flatMap((g) => g.ids.map((id, n) => ({ id, out: `drive-${g.key}-${String(n + 1).padStart(2, "0")}.webp`, label: g.label }))).filter((j) => !DRIVE_EXCLUDE.has(j.id));
let driveMade = 0;
let driveFailed = 0;
await Promise.all(
  driveJobs.map(async (job) => {
    const dest = path.join(OUT, job.out);
    let buf = !force && (await exists(dest)) ? await readFile(dest) : null;
    if (!buf) {
      const src = await fetchDrive(job.id);
      if (!src) {
        driveFailed++;
        return;
      }
      try {
        buf = await grade(sharp(src).rotate().resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }))
          .webp({ quality: 82, effort: 5 })
          .toBuffer();
      } catch {
        driveFailed++;
        return;
      }
      await writeFile(dest, buf);
      driveMade++;
    }
    const meta = await sharp(buf).metadata();
    manifest.push({ src: `/photos/${job.out}`, width: meta.width, height: meta.height, alt: `Members at ${job.label}.` });
  }),
);
manifest.sort((a, b) => a.src.localeCompare(b.src));
// Never show the same frame twice: drop any Drive photo that is a near-duplicate (difference hash within 6 of 64 bits)
// of a local photo or of an earlier Drive photo.
async function dhash(file) {
  const px = await sharp(file).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let h = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) h = (h << 1n) | (px[y * 9 + x] > px[y * 9 + x + 1] ? 1n : 0n);
  return h;
}
const bits = (n) => n.toString(2).split("").filter((c) => c === "1").length;
const seen = [];
for (const job of [...JOBS, ...LEGACY]) seen.push(await dhash(path.join(OUT, job.out)));
for (let i = 0; i < manifest.length; i++) {
  const h = await dhash(path.join(ROOT, "public", manifest[i].src));
  if (seen.some((o) => bits(o ^ h) <= 6)) {
    console.log(`  skipped near-duplicate ${manifest[i].src}`);
    manifest.splice(i--, 1);
  } else seen.push(h);
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`fetch-photos: Drive — ${manifest.length} photo(s) ready, ${driveMade} new, ${driveFailed} unavailable`);
