// ── Pricing constants ported from new_deals.py + sm_quote_bot.py + pricing.md ──

import { getCleaningQuoteExclGst } from "@/lib/cleaning-pricing";

export type DayOfWeek = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type CrewSize = "2M" | "3M";
export type Tier = 1 | 2 | 3;
export type AccessDifficulty = "easy" | "hard";
export type PianoType = "upright" | "grand";
export type Bedrooms = 1 | 2 | 3 | 4;

export interface TruckSpec {
  name: string;
  capacity: number;
  loadTime: Record<AccessDifficulty, number>;
  unloadTime: Record<AccessDifficulty, number>;
}

// ── Bedroom → estimated cubic metres ──
export const BEDROOM_CUBES: Record<Bedrooms, number> = {
  1: 18,
  2: 25,
  3: 28,
  4: 40,
};

// ── Bedroom → crew size (2 movers for 1–3 rooms; 3 movers for 4 rooms) ──
export const BEDROOM_CREW: Record<Bedrooms, CrewSize> = {
  1: "2M",
  2: "2M",
  3: "2M",
  4: "3M",
};

// ── Estimated labour hours by bedroom size + access ──
// `base` = both ends easy access. Add `perHardEnd` for EACH end (pickup and
// dropoff) that has hard/difficult access (so 0, 1, or 2 hard ends).
export const MOVE_HOURS: Record<Bedrooms, { base: number; perHardEnd: number }> = {
  1: { base: 2, perHardEnd: 0.5 },
  2: { base: 3, perHardEnd: 0.5 },
  3: { base: 4, perHardEnd: 1 },
  4: { base: 6, perHardEnd: 1 },
};

// ── Tier 1: day-of-week hourly rates (excl GST) ──
// 2026-08-19 (Richard): Auckland was $140 every day, Friday $150. The midweek
// discounts (Tue $120, Thu $130, Mon/Wed $135) went then. Crew steps are fixed
// at +$40 for a third mover and +$60 for a fourth, every day.
// 2026-09-24 (Richard): Auckland house moves are flat $150 / $190 (and $250
// for four movers) every day, the same as Hamilton. No Friday premium, no
// day-of-week difference at all. Kitchen/commercial trade rates are unchanged.
// 2026-10-30 (Richard): +$10 again, $160 / $200 / $260 every day, both branches.
// The table stays keyed by day because the shape is shared with the calculator.
export const TIER_1_RATES: Record<DayOfWeek, Record<CrewSize, number>> = {
  tue: { "2M": 160, "3M": 200 },
  wed: { "2M": 160, "3M": 200 },
  thu: { "2M": 160, "3M": 200 },
  fri: { "2M": 160, "3M": 200 },
  sat: { "2M": 160, "3M": 200 },
  sun: { "2M": 160, "3M": 200 },
  mon: { "2M": 160, "3M": 200 },
};

// ── Callout fees by crew (excl GST) ──
// 2026-10-30 (Richard): flat $80 / $100 (and $120 for four) in every zone and
// both branches. Was $60 / $80 for Zone A, rising with distance.
export const CALLOUT_FEES: Record<CrewSize, number> = {
  "2M": 80,
  "3M": 100,
};

// ── Tier 2: fixed rates (excl GST) ──
// One out-of-town rate, $200 and $240 EXCL GST (Richard; $180 / $220 from
// 2026-08-19, +$10 on 2026-09-24 with the house rates, $200 / $240 from
// 2026-10-30 when both tiers' callouts went to the flat $80 / $100). Before 08-19
// they were stored as 156.52 / 191.30 — the same figures read as GST-inclusive and
// divided back out, which undercharged the out-of-town job by 15%. Only the
// hourly rate is the distance charge now; the callout is the flat $80 / $100.
export const TIER_2_RATES: Record<CrewSize, { hourly: number; callout: number }> =
  {
    "2M": { hourly: 200, callout: 80 },
    "3M": { hourly: 240, callout: 100 },
  };

// ── Tier 3: fixed rates (excl GST) ──
export const TIER_3_RATES: Record<CrewSize, { hourly: number; callout: number }> =
  {
    "2M": { hourly: 200, callout: 80 },
    "3M": { hourly: 240, callout: 100 },
  };

// ── Suburb tier lists (lowercase for matching) ──
// Silverdale, Dairy Flat, Kaukapakapa, Riverhead and Orewa came off this list
// 2026-12-14 (Richard: "not out of town"). They price on the standard Auckland
// table and stay in-area through AUCKLAND_SUBURB_KEYWORDS in service-area.ts.
export const TIER_2_SUBURBS = [
  "papakura",
  "warkworth",
  "wellsford",
  "waiwera",
  "waimauku",
  "helensville",
  "tahekeroa",
  "beachlands",
  "maraetai",
  "whangaparaoa",
  "stanmore bay",
  "red beach",
];

export const TIER_3_SUBURBS = ["pukekohe", "waiuku", "tuakau", "pokeno", "karaka"];

/**
 * Auckland-branch OOA , Waikato in-area towns are quoted via Hamilton branch.
 * Hamilton city is NOT listed here.
 */
export const AUCKLAND_OOA_KEYWORDS = [
  "hamilton",
  "cambridge",
  "te awamutu",
  "huntly",
  "morrinsville",
  "matamata",
  "ngaruawahia",
  "raglan",
  "otorohanga",
  "te kuiti",
  "putaruru",
  "tauranga",
  "wellington",
  "christchurch",
  "dunedin",
  "rotorua",
  "taupo",
  "palmerston north",
  "napier",
  "hastings",
  "new plymouth",
  "whangarei",
  "nelson",
  "queenstown",
  "invercargill",
  "gisborne",
  "whanganui",
  "masterton",
  "blenheim",
  "timaru",
  "ashburton",
  "oamaru",
  "greymouth",
  "thames",
  "paeroa",
  "waihi",
  "katikati",
  "te puke",
  "tokoroa",
];

/** @deprecated Use AUCKLAND_OOA_KEYWORDS , kept for imports that still reference the old name. */
export const OUT_OF_AUCKLAND_KEYWORDS = AUCKLAND_OOA_KEYWORDS;

// ── Trucks (ordered smallest to largest) ──
export const TRUCKS: TruckSpec[] = [
  {
    name: "Hino",
    capacity: 15,
    loadTime: { easy: 45, hard: 90 },
    unloadTime: { easy: 45, hard: 90 },
  },
  {
    name: "Piano",
    capacity: 18,
    loadTime: { easy: 60, hard: 120 },
    unloadTime: { easy: 60, hard: 120 },
  },
  {
    name: "Foton",
    capacity: 20,
    loadTime: { easy: 60, hard: 120 },
    unloadTime: { easy: 60, hard: 120 },
  },
  {
    name: "Class 2",
    capacity: 26,
    loadTime: { easy: 120, hard: 180 },
    unloadTime: { easy: 120, hard: 180 },
  },
  {
    name: "Gullwing",
    capacity: 28,
    loadTime: { easy: 135, hard: 180 },
    unloadTime: { easy: 135, hard: 180 },
  },
];

// ── Travel times (minutes) ──
export const DEFAULT_TRAVEL_MINS = 30;
export const OUTER_TRAVEL_MINS = 50;

// ── GST ──
export const GST_MULTIPLIER = 1.15;

// ── Packing prices by bedroom (excl GST) ──
// The MINIMUM a full house pack quotes and bills at (Richard, 2026-09-10): more
// to pack bills more, never less. Mirrors pricing.py PACKING_PRICE in the
// automation repo (Joey's quote floor + Margret's billing floor) — change both.
// 2026-09-24 (Richard): packers $180 -> $190/hr, each bundle's labour hours x $10
// more, materials unchanged. Was 1700 / 1986 / 2192 / 2758.
// 2026-10-30 (Richard): packers $190 -> $200/hr, same derivation. Was
// 1750 / 2041 / 2252 / 2833.
export const PACKING_PRICES: Record<Bedrooms, number> = {
  1: 1800,
  2: 2096,
  3: 2312,
  4: 2908,
};

// ── Cleaning prices by bedroom (excl GST) ──
// Read from the bed x bath grid in cleaning-pricing.ts (default bathrooms, the
// Option 2 price the pricing page lists). This was a hand-typed copy until
// 2026-11-02, and its 4+ bedroom clean had drifted to $600 against $590 on
// the grid, the quote deck and the booking page.
const cleaningFor = (bedrooms: Bedrooms): number => {
  const ex = getCleaningQuoteExclGst(bedrooms);
  if (ex == null) throw new Error(`No cleaning price for ${bedrooms} bedrooms`);
  return ex;
};
export const CLEANING_PRICES: Record<Bedrooms, number> = {
  1: cleaningFor(1),
  2: cleaningFor(2),
  3: cleaningFor(3),
  4: cleaningFor(4),
};

/** Cleaning price incl. GST for a bedroom count, so a quote add-on toggle can
 *  price cleaning that was not already quoted. Returns null if we can't (no
 *  bedroom count), in which case cleaning is treated as a "request". */
export function getCleaningPriceInclGst(bedrooms?: number): number | null {
  if (!bedrooms || bedrooms < 1) return null;
  const b = Math.min(Math.round(bedrooms), 4) as Bedrooms;
  const ex = CLEANING_PRICES[b];
  return ex ? Math.round(ex * GST_MULTIPLIER * 100) / 100 : null;
}

// ── Piano base prices (excl GST) ──
// `grand` is the smallest grand (up to 6ft), so it doubles as the "from"
// price the pricing page lists. The bigger sizes live in GRAND_PIANO_BASE.
export const PIANO_BASE: Record<PianoType, number> = {
  upright: 290,
  grand: 550,
};

// ── Grand piano base prices by size (excl GST, retail) ──
// 2026-11-02 (Richard): the form asked only upright or grand, so every grand
// priced at $550, including 7ft and concert grands that are $650 and $1100 of
// work. Mirrors pricing.py PIANO_BASE retail grand_small / grand_mid /
// grand_concert in the automation repo; change both. Hamilton grands use the
// same table, only the zone surcharge differs. "unsure" prices as the small
// grand and the result card says we will confirm the size.
export type GrandSize = "small" | "mid" | "concert" | "unsure";
export const GRAND_PIANO_BASE: Record<GrandSize, number> = {
  small: PIANO_BASE.grand,
  mid: 650,
  concert: 1100,
  unsure: PIANO_BASE.grand,
};

// ── Piano location surcharges (excl GST) ──
export const PIANO_SURCHARGES: Record<string, number> = {
  silverdale: 0,
  whangaparaoa: 30,
  orewa: 30,
  "stanmore bay": 30,
  "red beach": 30,
  papakura: 50,
  kumeu: 50,
  riverhead: 50,
  laingholm: 50,
  helensville: 100,
  beachlands: 100,
  maraetai: 100,
  pukekohe: 150,
  waiuku: 200,
};

// ── Piano "past the Auckland edge" (Auckland branch only) ──
// Mirrors pricing.py PIANO_FRINGE_OOA_SUBURBS in the automation repo; change
// both. Since 2026-07-17 the backend sends piano leads here to Taine for a
// personalised quote: they sit inside the 80km line but past the practical
// edge for a 2-man piano crew. The site never had the list, so it showed a
// fixed in-town price ($290 upright to Warkworth, 2026-12-02) that the office
// then had to walk back. Orewa, Waiwera and Pukekohe themselves stay in-scope.
export const PIANO_FRINGE_OOA_SUBURBS = [
  // North of Waiwera (SH1 + Matakana coast)
  "puhoi", "pohuehue", "mahurangi", "ahuroa", "warkworth", "wellsford",
  "matakana", "snells beach", "algies bay", "sandspit", "leigh", "omaha",
  "point wells", "te hana", "tomarata",
  // Rural north-west
  "helensville", "kaukapakapa", "parakai", "south head", "wharehine", "tapora",
  // South of Pukekohe
  "pokeno", "tuakau", "bombay", "waiuku", "onewhero", "pukekawa", "aka aka",
  "glenbrook", "waiau pa", "clarks beach", "patumahoe",
  // Rural east / south-east
  "beachlands", "maraetai", "clevedon", "kawakawa bay", "orere point",
];

// ── Piano stairs surcharge (excl GST, per flight) ──
// $100 per set of more than 3 steps, either end, universal across retail,
// trade and venue -- brain/context/pricing.md is the source. This said 80
// until 2026-09-10 while HAMILTON_PIANO_STAIRS_PER_FLIGHT below already said
// 100 and pricing.py charged 100, so the Auckland number was simply stale and
// every Auckland piano quote with stairs went out $20 a flight light.
export const PIANO_STAIRS_PER_FLIGHT = 100;

// ── Piano disposal (excl GST, Auckland only) ──
// Pickup and tip run, mirrors pricing.py PIANO_DUMP_RATES. Stairs charge on top.
// 2026-10-30 (Richard): published on /pricing; upright $350 -> $400.
export const PIANO_DUMP: Record<PianoType, number> = {
  upright: 400,
  grand: 550,
};

