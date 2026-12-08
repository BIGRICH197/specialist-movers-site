import {
  type AccessDifficulty,
  type Bedrooms,
  type CrewSize,
  type DayOfWeek,
  type GrandSize,
  type PianoType,
  type Tier,
  type TruckSpec,
  AUCKLAND_OOA_KEYWORDS,
  BEDROOM_CUBES,
  BEDROOM_CREW,
  CALLOUT_FEES,
  CLEANING_PRICES,
  GRAND_PIANO_BASE,
  GST_MULTIPLIER,
  MOVE_HOURS,
  PACKING_PRICES,
  PIANO_BASE,
  PIANO_STAIRS_PER_FLIGHT,
  PIANO_SURCHARGES,
  PIANO_FRINGE_OOA_SUBURBS,
  TIER_1_RATES,
  TIER_2_RATES,
  TIER_2_SUBURBS,
  TIER_3_RATES,
  TIER_3_SUBURBS,
  TRUCKS,
} from "./pricing-data";
import {
  type HamiltonZone,
  HAMILTON_CALLOUT_FEES,
  HAMILTON_CLEANING_CALLOUT,
  HAMILTON_IN_AREA_KEYWORDS,
  HAMILTON_OOA_KEYWORDS,
  HAMILTON_PIANO_STAIRS_PER_FLIGHT,
  HAMILTON_PIANO_ZONE_SURCHARGE,
  HAMILTON_TIER_1_RATES,
  HAMILTON_ZONE_B_KEYWORDS,
  HAMILTON_ZONE_C_KEYWORDS,
} from "./hamilton-pricing-data";
import { classifyServiceArea } from "./service-area";
import type { ParsedPlaceAddress } from "./parse-place-address";
import { isVipOfferLive } from "./promo";

export type QuoteBranch = "auckland" | "hamilton" | "manual";

function normalize(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function suburbMatch(address: string, keywords: string[]): boolean {
  const addr = normalize(address);
  return keywords.some((kw) => addr.includes(normalize(kw)));
}

export function detectTier(address: string): Tier {
  if (suburbMatch(address, TIER_3_SUBURBS)) return 3;
  if (suburbMatch(address, TIER_2_SUBURBS)) return 2;
  return 1;
}

export function isHamiltonInArea(address: string): boolean {
  return suburbMatch(address, HAMILTON_IN_AREA_KEYWORDS);
}

export function isHamiltonOOA(address: string): boolean {
  return suburbMatch(address, HAMILTON_OOA_KEYWORDS);
}

export function isAucklandOOA(address: string): boolean {
  return suburbMatch(address, AUCKLAND_OOA_KEYWORDS);
}

/** @deprecated Use detectQuoteBranch or needsManualQuote */
export function isOutOfAuckland(pickup: string, dropoff: string): boolean {
  return needsManualQuote(pickup, dropoff);
}

export function detectHamiltonZone(address: string): HamiltonZone {
  if (suburbMatch(address, HAMILTON_ZONE_C_KEYWORDS)) return "C";
  if (suburbMatch(address, HAMILTON_ZONE_B_KEYWORDS)) return "B";
  return "A";
}

export type QuoteBranchOptions = {
  pickupParsed?: ParsedPlaceAddress | null;
  dropoffParsed?: ParsedPlaceAddress | null;
};

export function detectQuoteBranch(
  pickup: string,
  dropoff: string,
  options?: QuoteBranchOptions,
): QuoteBranch {
  const pZone = classifyServiceArea(pickup, options?.pickupParsed);
  const dZone = classifyServiceArea(dropoff, options?.dropoffParsed);

  if (
    pZone === "outside" ||
    dZone === "outside" ||
    pZone === "unrecognised" ||
    dZone === "unrecognised"
  ) {
    return "manual";
  }

  if (pZone === "auckland" && dZone === "hamilton") return "manual";
  if (pZone === "hamilton" && dZone === "auckland") return "manual";
  if (pZone === "hamilton" && dZone === "hamilton") return "hamilton";
  if (pZone === "auckland" && dZone === "auckland") return "auckland";

  return "manual";
}

export function needsManualQuote(
  pickup: string,
  dropoff: string,
  options?: QuoteBranchOptions,
): boolean {
  return detectQuoteBranch(pickup, dropoff, options) === "manual";
}

function selectTruck(cubes: number): TruckSpec {
  for (const truck of TRUCKS) {
    if (truck.capacity >= cubes) return truck;
  }
  return TRUCKS[TRUCKS.length - 1];
}

/**
 * Estimated labour hours from bedroom size + access at each end.
 * base hours (both ends easy) + perHardEnd for each end with hard access.
 */
function estimateMoveHours(
  bedrooms: Bedrooms,
  pickupAccess: AccessDifficulty,
  dropoffAccess: AccessDifficulty,
): number {
  const { base, perHardEnd } = MOVE_HOURS[bedrooms];
  const hardEnds =
    (pickupAccess === "hard" ? 1 : 0) + (dropoffAccess === "hard" ? 1 : 0);
  return round2(base + perHardEnd * hardEnds);
}

function dateToDayKey(dateStr: string): DayOfWeek {
  const d = new Date(dateStr + "T12:00:00");
  const days: DayOfWeek[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  return days[d.getDay()];
}

function getAucklandHourlyRate(
  tier: Tier,
  crew: CrewSize,
  day: DayOfWeek,
): number {
  if (tier === 2) return TIER_2_RATES[crew].hourly;
  if (tier === 3) return TIER_3_RATES[crew].hourly;
  return TIER_1_RATES[day][crew];
}

function getAucklandCalloutFee(tier: Tier, crew: CrewSize): number {
  if (tier === 2) return TIER_2_RATES[crew].callout;
  if (tier === 3) return TIER_3_RATES[crew].callout;
  return CALLOUT_FEES[crew];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function zoneRank(zone: HamiltonZone): number {
  return zone === "C" ? 3 : zone === "B" ? 2 : 1;
}

function maxHamiltonZone(a: HamiltonZone, b: HamiltonZone): HamiltonZone {
  return zoneRank(a) >= zoneRank(b) ? a : b;
}

export interface HouseMoveInput {
  bedrooms: Bedrooms;
  pickupAddress: string;
  dropoffAddress: string;
  preferredDate?: string; // YYYY-MM-DD
  pickupAccess: AccessDifficulty;
  dropoffAccess: AccessDifficulty;
  wantsPacking: boolean;
  wantsCleaning: boolean;
  pickupParsed?: ParsedPlaceAddress | null;
  dropoffParsed?: ParsedPlaceAddress | null;
}

export interface HouseMoveResult {
  branch: QuoteBranch;
  outOfAuckland: boolean;
  cubes: number;
  crew: CrewSize;
  crewCount: number;
  tier: Tier;
  truck: string;
  numberOfLoads: number;
  totalHours: number;
  dayOfWeek: string;
  hourlyRate: number;
  calloutFee: number;
  moveCostExGst: number;
  moveCostIncGst: number;
  packingCostExGst: number | null;
  packingCostIncGst: number | null;
  cleaningCostExGst: number | null;
  cleaningCostIncGst: number | null;
  /** True when the VIP full-pack offer makes the exit clean free. */
  cleaningFreeWithPack: boolean;
  /** What the clean would have cost (ex GST), shown as "worth $X". */
  cleaningValueExGst: number | null;
  totalExGst: number;
  totalIncGst: number;
  breakdown: string;
}

export function calculateHouseMove(input: HouseMoveInput): HouseMoveResult {
  const branch = detectQuoteBranch(input.pickupAddress, input.dropoffAddress, {
    pickupParsed: input.pickupParsed,
    dropoffParsed: input.dropoffParsed,
  });
  const outOfAuckland = branch === "manual";

  const result =
    branch === "hamilton"
      ? calculateHouseMoveHamilton(input, outOfAuckland)
      : calculateHouseMoveAuckland(input, branch, outOfAuckland);
  return applyFreeCleanOffer(result);
}

/** VIP full-pack offer (live since 2026-08-21, brain/context/pricing.md "Free
 *  exit clean with a full pack"): book the house pack with the move and the
 *  exit clean is free. Until 2026-11-02 the form still charged for the clean
 *  when both boxes were ticked, while every email told the same customer it
 *  was on us. The form's packing option is the whole-house pack (3 packers,
 *  day before), so ticking it qualifies. Ends after VIP_OFFER_END (lib/promo.ts). */
function applyFreeCleanOffer(
  r: Omit<HouseMoveResult, "cleaningFreeWithPack" | "cleaningValueExGst">,
): HouseMoveResult {
  const cleaningValueExGst = r.cleaningCostExGst;
  if (!isVipOfferLive() || r.packingCostExGst === null || r.cleaningCostExGst === null) {
    return { ...r, cleaningFreeWithPack: false, cleaningValueExGst };
  }
  const totalExGst = round2(r.totalExGst - r.cleaningCostExGst);
  const totalIncGst = round2(r.totalIncGst - (r.cleaningCostIncGst ?? 0));
  const breakdown = r.breakdown
    .split("\n")
    .map((line) =>
      line.startsWith("Cleaning:")
        ? `Cleaning: FREE with full pack (VIP offer, worth $${cleaningValueExGst} + GST)`
        : line.startsWith("Total:")
          ? `Total: $${totalExGst} + GST = $${totalIncGst} incl. GST`
          : line,
    )
    .join("\n");
  return {
    ...r,
    cleaningCostExGst: 0,
    cleaningCostIncGst: 0,
    cleaningFreeWithPack: true,
    cleaningValueExGst,
    totalExGst,
    totalIncGst,
    breakdown,
  };
}

function calculateHouseMoveAuckland(
  input: HouseMoveInput,
  branch: QuoteBranch,
  outOfAuckland: boolean,
): Omit<HouseMoveResult, "cleaningFreeWithPack" | "cleaningValueExGst"> {
  const cubes = BEDROOM_CUBES[input.bedrooms];
  const crew = BEDROOM_CREW[input.bedrooms];
  const crewCount = crew === "2M" ? 2 : 3;
  const tierPickup = detectTier(input.pickupAddress);
  const tierDropoff = detectTier(input.dropoffAddress);
  const tier = Math.max(tierPickup, tierDropoff) as Tier;

  const day = input.preferredDate ? dateToDayKey(input.preferredDate) : "tue";
  const dayLabel = input.preferredDate
    ? new Date(input.preferredDate + "T12:00:00").toLocaleDateString("en-NZ", {
        weekday: "long",
      })
    : "Any day";

  const truck = selectTruck(cubes);
  const numberOfLoads = Math.ceil(cubes / truck.capacity);

  const totalHours = estimateMoveHours(
    input.bedrooms,
    input.pickupAccess,
    input.dropoffAccess,
  );

  const hourlyRate = getAucklandHourlyRate(tier, crew, day);
  const calloutFee = getAucklandCalloutFee(tier, crew);

  const moveCostExGst = round2(totalHours * hourlyRate + calloutFee);
  const moveCostIncGst = round2(moveCostExGst * GST_MULTIPLIER);

  const packingCostExGst = input.wantsPacking
    ? PACKING_PRICES[input.bedrooms]
    : null;
  const packingCostIncGst =
    packingCostExGst !== null
      ? round2(packingCostExGst * GST_MULTIPLIER)
      : null;

  const cleaningCostExGst = input.wantsCleaning
    ? CLEANING_PRICES[input.bedrooms]
    : null;
  const cleaningCostIncGst =
    cleaningCostExGst !== null
      ? round2(cleaningCostExGst * GST_MULTIPLIER)
      : null;

  const totalExGst = round2(
    moveCostExGst + (packingCostExGst ?? 0) + (cleaningCostExGst ?? 0),
  );
  const totalIncGst = round2(
    moveCostIncGst + (packingCostIncGst ?? 0) + (cleaningCostIncGst ?? 0),
  );

  const lines: string[] = [];
  lines.push(`${crewCount} movers, ${dayLabel}, ~${totalHours}hrs`);
  lines.push(`Moving: $${moveCostExGst} + GST = $${moveCostIncGst} incl. GST`);
  lines.push(`  ($${hourlyRate}/hr x ${totalHours}hrs + $${calloutFee} callout)`);
  if (packingCostIncGst !== null) {
    lines.push(
      `Packing: $${packingCostExGst} + GST = $${packingCostIncGst} incl. GST`,
    );
  }
  if (cleaningCostIncGst !== null) {
    lines.push(
      `Cleaning: $${cleaningCostExGst} + GST = $${cleaningCostIncGst} incl. GST`,
    );
  }
  lines.push(`Total: $${totalExGst} + GST = $${totalIncGst} incl. GST`);

  return {
    branch,
    outOfAuckland,
    cubes,
    crew,
    crewCount,
    tier,
    truck: truck.name,
    numberOfLoads,
    totalHours,
    dayOfWeek: dayLabel,
    hourlyRate,
    calloutFee,
    moveCostExGst,
    moveCostIncGst,
    packingCostExGst,
    packingCostIncGst,
    cleaningCostExGst,
    cleaningCostIncGst,
    totalExGst,
    totalIncGst,
    breakdown: lines.join("\n"),
  };
}

function calculateHouseMoveHamilton(
  input: HouseMoveInput,
  outOfAuckland: boolean,
): Omit<HouseMoveResult, "cleaningFreeWithPack" | "cleaningValueExGst"> {
  const cubes = BEDROOM_CUBES[input.bedrooms];
  const crew = BEDROOM_CREW[input.bedrooms];
  const crewCount = crew === "2M" ? 2 : 3;
  const zone = maxHamiltonZone(
    detectHamiltonZone(input.pickupAddress),
    detectHamiltonZone(input.dropoffAddress),
  );
  const tier = 1 as Tier;

  const day = input.preferredDate ? dateToDayKey(input.preferredDate) : "tue";
  const dayLabel = input.preferredDate
    ? new Date(input.preferredDate + "T12:00:00").toLocaleDateString("en-NZ", {
        weekday: "long",
      })
    : "Any day";

  const truck = selectTruck(cubes);
  const numberOfLoads = Math.ceil(cubes / truck.capacity);

  const totalHours = estimateMoveHours(
    input.bedrooms,
    input.pickupAccess,
    input.dropoffAccess,
  );

  const hourlyRate = HAMILTON_TIER_1_RATES[day][crew];
  const calloutFee = HAMILTON_CALLOUT_FEES[zone][crew];

  const moveCostExGst = round2(totalHours * hourlyRate + calloutFee);
  const moveCostIncGst = round2(moveCostExGst * GST_MULTIPLIER);

  const packingCostExGst = input.wantsPacking
    ? PACKING_PRICES[input.bedrooms]
    : null;
  const packingCostIncGst =
    packingCostExGst !== null
      ? round2(packingCostExGst * GST_MULTIPLIER)
      : null;

  let cleaningCostExGst: number | null = null;
  let cleaningCostIncGst: number | null = null;
  if (input.wantsCleaning) {
    const cleaningCallout = HAMILTON_CLEANING_CALLOUT[zone];
    cleaningCostExGst = round2(
      CLEANING_PRICES[input.bedrooms] + cleaningCallout,
    );
    cleaningCostIncGst = round2(cleaningCostExGst * GST_MULTIPLIER);
  }

  const totalExGst = round2(
    moveCostExGst + (packingCostExGst ?? 0) + (cleaningCostExGst ?? 0),
  );
  const totalIncGst = round2(
    moveCostIncGst + (packingCostIncGst ?? 0) + (cleaningCostIncGst ?? 0),
  );

  const lines: string[] = [];
  lines.push(
    `${crewCount} movers, ${dayLabel}, Waikato Zone ${zone}, ~${totalHours}hrs`,
  );
  lines.push(`Moving: $${moveCostExGst} + GST = $${moveCostIncGst} incl. GST`);
  lines.push(`  ($${hourlyRate}/hr x ${totalHours}hrs + $${calloutFee} callout)`);
  if (packingCostIncGst !== null) {
    lines.push(
      `Packing: $${packingCostExGst} + GST = $${packingCostIncGst} incl. GST`,
    );
  }
  if (cleaningCostIncGst !== null) {
    const cleaningCallout = HAMILTON_CLEANING_CALLOUT[zone];
    if (cleaningCallout > 0) {
      lines.push(
        `Cleaning: $${cleaningCostExGst} + GST = $${cleaningCostIncGst} incl. GST (incl. $${cleaningCallout} zone callout)`,
      );
    } else {
      lines.push(
        `Cleaning: $${cleaningCostExGst} + GST = $${cleaningCostIncGst} incl. GST`,
      );
    }
  }
  lines.push(`Total: $${totalExGst} + GST = $${totalIncGst} incl. GST`);

  return {
    branch: "hamilton",
    outOfAuckland,
    cubes,
    crew,
    crewCount,
    tier,
    truck: truck.name,
    numberOfLoads,
    totalHours,
    dayOfWeek: dayLabel,
    hourlyRate,
    calloutFee,
    moveCostExGst,
    moveCostIncGst,
    packingCostExGst,
    packingCostIncGst,
    cleaningCostExGst,
    cleaningCostIncGst,
    totalExGst,
    totalIncGst,
    breakdown: lines.join("\n"),
  };
}

export interface PianoMoveInput {
  pianoType: PianoType;
  /** Grand only. Missing (older callers, the chat tool) prices as "small". */
  grandSize?: GrandSize;
  pickupAddress: string;
  dropoffAddress: string;
  pickupStairFlights: number;
  dropoffStairFlights: number;
  pickupParsed?: ParsedPlaceAddress | null;
  dropoffParsed?: ParsedPlaceAddress | null;
}

export interface PianoMoveResult {
  branch: QuoteBranch;
  outOfAuckland: boolean;
  pianoType: PianoType;
  /** Set for a grand only, so the result card can say "priced as small". */
  grandSize: GrandSize | null;
  baseCostExGst: number;
  locationSurchargeExGst: number;
  stairsSurchargeExGst: number;
  totalExGst: number;
  totalIncGst: number;
  breakdown: string;
}

function getAucklandPianoSurcharge(address: string): number {
  const addr = normalize(address);
  let highest = 0;
  for (const [suburb, surcharge] of Object.entries(PIANO_SURCHARGES)) {
    if (addr.includes(suburb) && surcharge > highest) {
      highest = surcharge;
    }
  }
  return highest;
}

// Same false-friend rules as pricing._keyword_in_address: "Bombay Road" in
// Glen Eden is a street, not Bombay, and "Mt Albert" is not Albert.
const FRINGE_MT_PREFIX_RX = /\b(?:mt|mount)\.?\s+$/;
const FRINGE_STREET_TYPE_RX =
  /^\s+(?:st|street|rd|road|ave|avenue|dr|drive|pl|place|cres|crescent|tce|terr|terrace|pde|parade|way|lane|ln|quay|grove|close|court|ct|rise|highway|hwy|blvd|boulevard|esplanade|mews|walk|heights|park)\b/;

/** Word-boundary match, like pricing.address_contains_keyword, so "leigh"
 * does not fire on "Ashleigh Street" nor "bombay" on "Bombay Road". */
export function isPianoFringeOOA(...addresses: string[]): boolean {
  const addr = addresses.map(normalize).join(" ");
  return PIANO_FRINGE_OOA_SUBURBS.some((kw) => {
    const rx = new RegExp(`\\b${normalize(kw).replace(/\s+/g, "\\s+")}\\b`, "g");
    let m: RegExpExecArray | null;
    while ((m = rx.exec(addr)) !== null) {
      const start = m.index;
      if (FRINGE_MT_PREFIX_RX.test(addr.slice(0, start))) continue;
      if (FRINGE_STREET_TYPE_RX.test(addr.slice(start + m[0].length))) continue;
      return true;
    }
    return false;
  });
}

export function calculatePianoMove(input: PianoMoveInput): PianoMoveResult {
  let branch = detectQuoteBranch(input.pickupAddress, input.dropoffAddress, {
    pickupParsed: input.pickupParsed,
    dropoffParsed: input.dropoffParsed,
  });
  // Past the Auckland edge: a personalised quote, never the in-town price.
  if (
    branch === "auckland" &&
    isPianoFringeOOA(input.pickupAddress, input.dropoffAddress)
  ) {
    branch = "manual";
  }
  const outOfAuckland = branch === "manual";

  const grandSize: GrandSize | null =
    input.pianoType === "grand" ? (input.grandSize ?? "small") : null;
  const baseCost =
    grandSize != null
      ? (GRAND_PIANO_BASE[grandSize] ?? PIANO_BASE.grand)
      : PIANO_BASE[input.pianoType];
  const totalFlights = input.pickupStairFlights + input.dropoffStairFlights;

  let locationSurcharge = 0;
  let stairsPerFlight = PIANO_STAIRS_PER_FLIGHT;

  if (branch === "hamilton") {
    const zone = maxHamiltonZone(
      detectHamiltonZone(input.pickupAddress),
      detectHamiltonZone(input.dropoffAddress),
    );
    locationSurcharge = HAMILTON_PIANO_ZONE_SURCHARGE[zone];
    stairsPerFlight = HAMILTON_PIANO_STAIRS_PER_FLIGHT;
  } else if (branch === "auckland") {
    const pickupSurcharge = getAucklandPianoSurcharge(input.pickupAddress);
    const dropoffSurcharge = getAucklandPianoSurcharge(input.dropoffAddress);
    locationSurcharge = Math.max(pickupSurcharge, dropoffSurcharge);
  }

  const stairsSurcharge = totalFlights * stairsPerFlight;
  const totalExGst = baseCost + locationSurcharge + stairsSurcharge;
  const totalIncGst = round2(totalExGst * GST_MULTIPLIER);

  const lines: string[] = [];
  const typeLabel =
    grandSize === "mid"
      ? "Grand piano (6ft to 7.6ft)"
      : grandSize === "concert"
        ? "Concert grand piano (over 7.6ft)"
        : grandSize === "unsure"
          ? "Grand piano (size to confirm, priced up to 6ft)"
          : grandSize === "small"
            ? "Grand piano (up to 6ft)"
            : "Upright piano";
  lines.push(`${typeLabel}: $${baseCost} + GST`);
  if (locationSurcharge > 0) {
    const label =
      branch === "hamilton" ? "Waikato zone surcharge" : "Travel surcharge";
    lines.push(`${label}: $${locationSurcharge} + GST`);
  }
  if (stairsSurcharge > 0) {
    lines.push(
      `Stairs (${totalFlights} flight${totalFlights > 1 ? "s" : ""}): $${stairsSurcharge} + GST`,
    );
  }
  lines.push(`Total: $${totalExGst} + GST = $${totalIncGst} incl. GST`);

  return {
    branch,
    outOfAuckland,
    pianoType: input.pianoType,
    grandSize,
    baseCostExGst: baseCost,
    locationSurchargeExGst: locationSurcharge,
    stairsSurchargeExGst: stairsSurcharge,
    totalExGst,
    totalIncGst,
    breakdown: lines.join("\n"),
  };
}
