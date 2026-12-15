import type { FormatKey } from "@/content/site";

/**
 * Rooms BNC has already held, copied from our Luma calendar (luma.com/bnc) on 14 Dec 2026.
 *
 * Luma's public feed only gives a title, time and address, so the theme, speakers, agenda and guest count for each
 * past room are kept here. lib/data.ts turns each entry into an `events` row: it replaces the bare feed version of
 * the same Luma event, and still shows if the feed is unreachable. Payment QR codes and guest lists are never copied.
 */
export type Speaker = { name: string; role: string; featured?: boolean };

export type PastRoom = {
  /** Luma event id (evt-…). */
  lumaId: string;
  url: string;
  title: string;
  /** Chapter city as written in the chapters table. */
  city: string;
  venue: string;
  area?: string;
  /** UTC ISO times (Luma stores IST; IST = UTC+5:30). */
  starts: string;
  ends?: string;
  format: FormatKey;
  summary: string;
  theme?: string;
  who?: string;
  agenda?: { time: string; item: string }[];
  speakers?: Speaker[];
  partner?: string;
  /** Guests approved on Luma. */
  guests?: number;
  priceInr?: number;
  online?: boolean;
  /** One-line headline for featured rooms, e.g. who the room was built around. */
  feature?: string;
};

const ISHA: Speaker = { name: "Isha Ostwal", role: "Founder, Bombay Networking Circle & DreamSVin" };

export const PAST_ROOMS: PastRoom[] = [
  {
    lumaId: "evt-rcwXioCFI1ry9DA",
    url: "https://luma.com/8pb7ln09",
    title: "The Business Room: Scaling Boring Businesses",
    city: "Delhi NCR",
    venue: "The Forum, Masters' Union New Campus",
    area: "Gurugram",
    starts: "2026-12-12T11:30:00.000Z",
    ends: "2026-12-12T15:30:00.000Z",
    format: "startup_conversations",
    theme: "Scaling Boring Businesses",
    summary:
      "The businesses nobody talks about are the ones that build generational wealth. An expert panel and curated networking on family business, the next generation, and modern marketing for traditional industries.",
    who: "Family business owners, founders in traditional industries and next-generation leaders",
    agenda: [
      { time: "Panel", item: "Family business and the next generation" },
      { time: "Panel", item: "Making “boring” exciting" },
      { time: "Panel", item: "Building systems that scale" },
      { time: "Panel", item: "Modern marketing for traditional businesses" },
      { time: "Close", item: "Curated networking" },
    ],
    speakers: [ISHA, { name: "Kashish Grover", role: "Founder, The Business Circle & BammBuzz" }],
    partner: "The Business Circle",
    guests: 83,
    priceInr: 1999,
  },
  {
    lumaId: "evt-fBOwqHGnU4pxMxa",
    url: "https://luma.com/90w9xz7d",
    title: "Real Estate Room 2.0 with Dhyey Shah of Shivalik Group",
    city: "Mumbai",
    venue: "Dextrus, Peninsula Corporate Park",
    area: "Lower Parel",
    starts: "2026-12-05T11:30:00.000Z",
    ends: "2026-12-05T14:00:00.000Z",
    format: "startup_conversations",
    feature: "Dhyey Shah · Shivalik Group",
    theme: "Legacy, the next generation and the future of real estate",
    summary:
      "An open conversation between Dhyey Shah of Shivalik Group, the Ahmedabad real estate developer, and Isha Ostwal: carrying a legacy business forward, building as the next generation, and where the new opportunities in real estate are.",
    who: "Developers, second-generation entrepreneurs and investors",
    agenda: [
      { time: "5:00", item: "Arrival and curated networking" },
      { time: "Then", item: "In conversation: Dhyey Shah, Shivalik Group, with Isha Ostwal" },
      { time: "Then", item: "Legacy businesses and next-gen entrepreneurship" },
      { time: "Close", item: "Open discussion and curated introductions" },
    ],
    speakers: [
      { name: "Dhyey Shah", role: "Shivalik Group, Ahmedabad", featured: true },
      { name: "Isha Ostwal", role: "Founder, Bombay Networking Circle" },
    ],
    guests: 52,
  },
  {
    lumaId: "evt-5abf9gHYV1ZOZyT",
    url: "https://luma.com/2ltwf46h",
    title: "Real Estate Room, Mumbai Edition",
    city: "Mumbai",
    venue: "Dextrus, Peninsula Corporate Park",
    area: "Lower Parel",
    starts: "2026-10-06T11:30:00.000Z",
    ends: "2026-10-06T14:00:00.000Z",
    format: "startup_conversations",
    theme: "Where are the next real estate opportunities?",
    summary: "A panel on asset classes, geography and investment, then the ₹10 Crore Question: where would you put it today?",
    who: "Developers, investors, brokers and founders in real estate",
    agenda: [
      { time: "5:00", item: "Arrival and curated networking" },
      { time: "5:25", item: "Opening" },
      { time: "5:35", item: "Panel: asset classes × geography × investment" },
      { time: "6:20", item: "The ₹10 Crore Question" },
      { time: "6:35", item: "Open table discussion" },
      { time: "6:55", item: "Who's building what, and curated connections" },
    ],
    speakers: [
      { name: "Dr. Adv. Harshul Savla", role: "Managing Partner, M Realty" },
      { name: "Dhaval Upendrakumar", role: "Founder, Nagarsheth Group" },
      { name: "Chintan Vasani", role: "Founder Partner, WibesRealty" },
      { name: "Isha Ostwal", role: "Moderator" },
    ],
    guests: 40,
  },
  {
    lumaId: "evt-5D1WmaA1zPWoHCP",
    url: "https://luma.com/73lo0ax5",
    title: "Let's Talk AI: Not Your Regular AI Meetup",
    city: "Pune",
    venue: "CC&Co, Gokhale Business Bay",
    area: "Kothrud",
    starts: "2026-08-01T10:30:00.000Z",
    ends: "2026-08-01T12:30:00.000Z",
    format: "startup_conversations",
    theme: "Using AI in real work",
    summary: "Lightning talks, an open discussion and AI speed networking for founders, freelancers and creators.",
    agenda: [
      { time: "4:00", item: "Networking over coffee" },
      { time: "Then", item: "Lightning talks" },
      { time: "Then", item: "Open discussion" },
      { time: "Close", item: "AI speed networking" },
    ],
    speakers: [
      ISHA,
      { name: "Mangesh Shinde", role: "Founder, WillStar Media" },
      { name: "Omkar Amble", role: "AI mentor for freelancers" },
    ],
    guests: 23,
  },
  {
    lumaId: "evt-g1tlCFzdFLu7v8O",
    url: "https://luma.com/1plpxprq",
    title: "Ice Bath & Breathwork with Palmonas",
    city: "Pune",
    venue: "Palmonas",
    area: "Koregaon Park",
    starts: "2026-07-26T04:30:00.000Z",
    ends: "2026-07-26T06:30:00.000Z",
    format: "workshop",
    summary: "A guided breathwork and ice bath morning, in collaboration with Ekoham and Palmonas.",
    partner: "Palmonas & Ekoham",
  },
  {
    lumaId: "evt-xbbVHPxQQzTN13G",
    url: "https://luma.com/3e755mkj",
    title: "Beyond The Grid: BNC Power Hour",
    city: "Mumbai",
    venue: "Online",
    starts: "2026-07-09T13:00:00.000Z",
    ends: "2026-07-09T14:00:00.000Z",
    format: "startup_conversations",
    theme: "Personal branding",
    summary: "One hour on building a personal brand that brings in work.",
    speakers: [{ name: "Sakina Jalal", role: "Founder, Mojo Creatives" }],
    online: true,
  },
  {
    lumaId: "evt-arFQCUWDR7xXuKH",
    url: "https://luma.com/xtuiyzyb",
    title: "Founders in Making: Pitch & Ice Bath",
    city: "Pune",
    venue: "Ekoham Holistic Wellness",
    area: "Baner",
    starts: "2026-06-27T05:30:00.000Z",
    format: "pitch_session",
    summary: "Founders pitched from inside an ice bath, for a ₹1,00,000 prize.",
    partner: "Ekoham",
    guests: 23,
  },
  {
    lumaId: "evt-DtF2N6r3bxQzBAD",
    url: "https://luma.com/6n64826q",
    title: "BNC Power Hour: Cash Flow",
    city: "Pune",
    venue: "Online",
    starts: "2026-06-24T13:00:00.000Z",
    format: "startup_conversations",
    theme: "Cash flow",
    summary: "One hour on managing cash flow in a growing business.",
    speakers: [{ name: "Hooshang Bakht", role: "COO, Brego Business" }],
    online: true,
  },
  {
    lumaId: "evt-dRUaYUf1vJqZtAg",
    url: "https://luma.com/aljbwmuj",
    title: "Wellness Weekend Reset",
    city: "Pune",
    venue: "Ekoham Holistic Wellness",
    area: "Baner",
    starts: "2026-06-13T03:00:00.000Z",
    format: "workshop",
    summary: "A morning for women in business: matcha, pilates, breathwork and conversation.",
    partner: "Ekoham",
    guests: 31,
  },
  {
    lumaId: "evt-XSf07Efa1JuetMj",
    url: "https://luma.com/s5aexdki",
    title: "Sunday Reset with BNC",
    city: "Pune",
    venue: "Padel Haus Arena",
    area: "Salunkhe Vihar",
    starts: "2026-05-10T02:30:00.000Z",
    format: "workshop",
    summary: "Yoga, an ice bath and networking over protein, with Pickle Haus and Sync Studio.",
    partner: "Pickle Haus & Sync Studio",
    guests: 35,
  },
  {
    lumaId: "evt-csunSTmnUTWJqXq",
    url: "https://luma.com/efophlhn",
    title: "Bengaluru Builder & Founder Mixer",
    city: "Bangalore",
    venue: "BHIVE",
    area: "HSR Layout",
    starts: "2026-04-20T13:00:00.000Z",
    ends: "2026-04-20T15:30:00.000Z",
    format: "founder_networking",
    summary: "A curated room of 40 builders and founders.",
    who: "Builders and founders",
    guests: 42,
  },
  {
    lumaId: "evt-lLG8D9AprnG5IXK",
    url: "https://luma.com/6gjk0sdv",
    title: "Bombay Networking Circle: Ahmedabad Edition",
    city: "Ahmedabad",
    venue: "K's Charcoal",
    area: "Thaltej",
    starts: "2026-03-07T10:30:00.000Z",
    ends: "2026-03-07T12:30:00.000Z",
    format: "founder_networking",
    summary: "Strategic insights, guided networking and open collaboration.",
    agenda: [
      { time: "4:00", item: "Strategic insights" },
      { time: "Then", item: "Guided networking" },
      { time: "Close", item: "Open collaboration" },
    ],
    speakers: [
      ISHA,
      { name: "Shubham Maloo", role: "Chartered Accountant and creator" },
      { name: "Sumit Sengar", role: "Founder, AUM Trading Institute" },
    ],
    guests: 30,
  },
  {
    lumaId: "evt-118AKndtYLCg5r6",
    url: "https://luma.com/6yr6h85q",
    title: "Career Connect: Delhi",
    city: "Delhi NCR",
    venue: "Masters' Union",
    area: "Gurugram",
    starts: "2026-01-10T05:30:00.000Z",
    ends: "2026-01-10T07:30:00.000Z",
    format: "startup_conversations",
    theme: "Cracking roles in startups and careers in entrepreneurship",
    summary: "Part of the Own Your Path India Tour 2026, with Re-Defined and Metvy.",
    speakers: [
      { name: "Ritika Saraswat", role: "Founder, Re-Defined" },
      { name: "Shawrya Mehrotra", role: "Co-founder & COO, Metvy" },
    ],
    partner: "Re-Defined & Metvy",
    guests: 55,
  },
  {
    lumaId: "evt-VOJoO75Kp1eaIrV",
    url: "https://luma.com/38vbsg3d",
    title: "Vision Board Over Coffee",
    city: "Pune",
    venue: "Zariya",
    area: "NIBM Road",
    starts: "2025-12-28T04:30:00.000Z",
    ends: "2025-12-28T06:00:00.000Z",
    format: "workshop",
    summary: "Planning the year ahead over coffee, with a vision board you take home.",
    speakers: [ISHA, { name: "Raksha Agarwal", role: "Co-host" }],
  },
  {
    lumaId: "evt-e8n3NGBnSM2hUEV",
    url: "https://luma.com/s9435s05",
    title: "Bombay Networking Circle: Delhi Edition",
    city: "Delhi NCR",
    venue: "Fika Coffee Co.",
    area: "Hauz Khas Village",
    starts: "2025-12-06T10:30:00.000Z",
    ends: "2025-12-06T12:30:00.000Z",
    format: "founder_networking",
    summary: "An intimate meetup for entrepreneurs, freelancers, creators and professionals.",
    speakers: [ISHA],
    guests: 39,
  },
  {
    lumaId: "evt-e3GuhDvki1i8XgD",
    url: "https://luma.com/d5mdgz69",
    title: "Bombay Networking Circle: Surat Edition",
    city: "Surat",
    venue: "ELK Espresso",
    area: "Vesu",
    starts: "2025-11-09T10:30:00.000Z",
    ends: "2025-11-09T12:30:00.000Z",
    format: "founder_networking",
    summary: "Networking and LinkedIn strategies you can use the next day.",
    speakers: [ISHA, { name: "Meher Kaur", role: "Founder, CreateUS.club" }],
  },
  {
    lumaId: "evt-a5RmOBv5CzTc20s",
    url: "https://luma.com/5kdf69xg",
    title: "Bombay Networking Circle: Nashik Edition",
    city: "Nashik",
    venue: "Four Lost Cats",
    area: "College Road",
    starts: "2025-10-12T10:30:00.000Z",
    ends: "2025-10-12T12:30:00.000Z",
    format: "founder_networking",
    summary: "An intimate room for entrepreneurs, freelancers, creators and professionals.",
    speakers: [ISHA, { name: "Kanishka Thakur", role: "Founder, Ano Media" }],
    guests: 21,
  },
  {
    lumaId: "evt-M6iRxli3jcUetQK",
    url: "https://luma.com/doricbbp",
    title: "Bombay Networking Circle: Hyderabad Edition",
    city: "Hyderabad",
    venue: "Third Wave Coffee",
    area: "Banjara Hills",
    starts: "2025-10-05T10:30:00.000Z",
    ends: "2025-10-05T12:30:00.000Z",
    format: "founder_networking",
    summary: "A casual, high-energy meetup to turn conversations into opportunities.",
    speakers: [ISHA],
  },
  {
    lumaId: "evt-EfWRHsPyGGNruNI",
    url: "https://luma.com/roc1c6gy",
    title: "Bombay Networking Circle: Pune Edition",
    city: "Pune",
    venue: "Mauji Time Cafe",
    area: "Bhosale Nagar",
    starts: "2025-09-20T10:30:00.000Z",
    ends: "2025-09-20T12:30:00.000Z",
    format: "founder_networking",
    summary: "Networking, LinkedIn growth and personal branding, over coffee.",
    speakers: [ISHA, { name: "Yogesh Agarwal", role: "CEO, Revamp Tribe" }],
    guests: 36,
  },
];

export const PAST_ROOM_BY_URL: Record<string, PastRoom> = Object.fromEntries(PAST_ROOMS.map((r) => [r.url, r]));
