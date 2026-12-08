import { NextResponse } from "next/server";
import {
  calculateHouseMove,
  calculatePianoMove,
  detectQuoteBranch,
  needsManualQuote,
  type HouseMoveInput,
  type PianoMoveInput,
} from "@/lib/pricing";
import { isGooglePlacesConfigured } from "@/lib/google-places-config";
import type { ParsedPlaceAddress } from "@/lib/parse-place-address";
import { quoteEstimateRange } from "@/lib/quote-display";
import { createHubSpotDeal } from "@/lib/hubspot";
import type { Attribution } from "@/lib/attribution";
import {
  attributionNoteLines,
  classifyTrafficSource,
} from "@/lib/traffic-source";
import type {
  AccessDifficulty,
  Bedrooms,
  GrandSize,
  PianoType,
} from "@/lib/pricing-data";
import { isDialable, PHONE_ERROR } from "@/lib/phone";
import { isEmailish, EMAIL_ERROR } from "@/lib/email";

function parseRooms(value: number | undefined): Bedrooms {
  const rooms = value ?? 2;
  if (rooms === 1 || rooms === 2 || rooms === 3 || rooms === 4) return rooms;
  return 2;
}

type QuoteBody = {
  mode:
    | "house"
    | "piano"
    | "office"
    | "commercial"
    | "callback"
    | "contact"
    | "hard-to-shift";
  serviceType?: string;
  // House
  bedrooms?: Bedrooms;
  pickupAddress?: string;
  dropoffAddress?: string;
  pickupAccess?: AccessDifficulty;
  dropoffAccess?: AccessDifficulty;
  preferredDate?: string;
  wantsPacking?: boolean;
  wantsCleaning?: boolean;
  wantsInsurance?: boolean;
  // Office / commercial
  officeSize?: string;
  // Piano
  pianoType?: PianoType;
  grandSize?: GrandSize;
  pickupStairFlights?: number;
  dropoffStairFlights?: number;
  // Contact
  name: string;
  phone: string;
  email?: string;
  message?: string;
  /** Both addresses selected from Google Places and in service area. */
  addressesVerified?: boolean;
  /** Page path the form was submitted from, e.g. /hamilton/piano-movers. */
  sourcePage?: string;
  /** Google Places parsed components for each address, when verified. */
  pickupParsed?: ParsedPlaceAddress;
  dropoffParsed?: ParsedPlaceAddress;
  /** First-touch attribution captured on the landing page. */
  attribution?: Attribution;
};

/**
 * Branch for the HubSpot deal. Uses Google Places data when available.
 * Unverified addresses that don't classify get NO branch (blank in HubSpot)
 * rather than a possibly-wrong "out of town" tag.
 */
function resolveDealBranch(
  body: QuoteBody,
): "auckland" | "hamilton" | "manual" | undefined {
  if (!body.pickupAddress || !body.dropoffAddress) return undefined;
  const branch = detectQuoteBranch(body.pickupAddress, body.dropoffAddress, {
    pickupParsed: body.pickupParsed,
    dropoffParsed: body.dropoffParsed,
  });
  if (branch !== "manual") return branch;
  return body.addressesVerified ? "manual" : undefined;
}

function accessLabel(access: AccessDifficulty | undefined): string {
  return access === "hard" ? "Stairs / difficult" : "Easy (ground level)";
}

function stairsLabel(flights: number | undefined): string {
  const n = flights ?? 0;
  if (n === 0) return "No stairs (ground level)";
  return n === 1 ? "1 flight of stairs" : `${n} flights of stairs`;
}

function parseGrandSize(value: unknown): GrandSize {
  return value === "mid" || value === "concert" || value === "unsure"
    ? value
    : "small";
}

/**
 * service_type_piano wording. new_deals.build_piano_email reads the tier off
 * this string: "concert" or 7.7ft+ is concert, a feet figure from 6.0 to 7.6 or
 * a "mid grand" keyword is mid, any other "grand" is small. So the small grand
 * spells "six feet" in words: "up to 6ft" parses as 6.0ft and lands in mid,
 * $100 over what the customer was just shown (Richard, 2026-11-02). Unsure
 * stays plain "Grand Piano", which prices small there as well as here.
 */
function pianoTypeLabel(pianoType: PianoType, grandSize: GrandSize): string {
  if (pianoType !== "grand") return "Upright Piano";
  if (grandSize === "mid") return "Grand Piano (6ft-7.6ft)";
  if (grandSize === "concert") return "Concert Grand Piano (7.7ft+)";
  if (grandSize === "small") return "Grand Piano (up to six feet)";
  return "Grand Piano";
}

function requiresCustomQuote(
  pickupAddress: string,
  dropoffAddress: string,
  addressesVerified?: boolean,
  pickupParsed?: ParsedPlaceAddress,
  dropoffParsed?: ParsedPlaceAddress,
): boolean {
  if (!isGooglePlacesConfigured() || addressesVerified !== true) {
    return true;
  }
  return needsManualQuote(pickupAddress, dropoffAddress, {
    pickupParsed,
    dropoffParsed,
  });
}

function withDisplayPricing<T extends { totalIncGst: number }>(
  pricing: T,
  variableIncGst: number,
) {
  return { ...pricing, ...quoteEstimateRange(pricing.totalIncGst, variableIncGst) };
}

export async function POST(request: Request) {
  const body = (await request.json()) as QuoteBody;

  const trafficSource = classifyTrafficSource(body.attribution);
  const landingPage = body.attribution?.landingPage;
  const attributionNote =
    attributionNoteLines(body.attribution).join("\n") || undefined;

  if (body.mode === "commercial") {
    if (
      !body.name?.trim() ||
      !body.phone?.trim() ||
      !body.email?.trim() ||
      !body.message?.trim()
    ) {
      return NextResponse.json(
        { ok: false, error: "Name, phone, email, and description required" },
        { status: 400 },
      );
    }
    if (!isDialable(body.phone)) {
      return NextResponse.json({ ok: false, error: PHONE_ERROR }, { status: 400 });
    }
    if (!isEmailish(body.email)) {
      return NextResponse.json({ ok: false, error: EMAIL_ERROR }, { status: 400 });
    }

    await createHubSpotDeal({
      name: body.name,
      phone: body.phone.trim(),
      email: body.email,
      serviceType: "Commercial Move",
      pickupAddress: "",
      dropoffAddress: "",
      sourcePage: body.sourcePage,
      trafficSource,
      landingPage,
      attributionNote,
      notes: `Website commercial enquiry\n\n${body.message.trim()}`,
    });

    return NextResponse.json({
      ok: true,
      mode: "commercial",
      pricing: { quoteRequested: true },
    });
  }

  if (body.mode === "contact") {
    if (!body.name?.trim() || !body.phone?.trim() || !body.email?.trim()) {
      return NextResponse.json(
        { ok: false, error: "Name, phone, and email required" },
        { status: 400 },
      );
    }
    if (!isDialable(body.phone)) {
      return NextResponse.json({ ok: false, error: PHONE_ERROR }, { status: 400 });
    }
    if (!isEmailish(body.email)) {
      return NextResponse.json({ ok: false, error: EMAIL_ERROR }, { status: 400 });
    }

    await createHubSpotDeal({
      name: body.name,
      phone: body.phone,
      email: body.email,
      serviceType: "Website Enquiry",
      pickupAddress: "",
      dropoffAddress: "",
      sourcePage: body.sourcePage,
      trafficSource,
      landingPage,
      attributionNote,
      notes: body.message?.trim()
        ? `Website contact form message:\n\n${body.message.trim()}`
        : "Website contact form submission (no message).",
    });

    return NextResponse.json({ ok: true, mode: "contact" });
  }

  if (body.mode === "hard-to-shift") {
    if (
      !body.name?.trim() ||
      !body.email?.trim() ||
      !body.pickupAddress?.trim() ||
      !body.dropoffAddress?.trim() ||
      !body.message?.trim()
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Name, email, pickup, drop-off, and what you are shifting are required",
        },
        { status: 400 },
      );
    }
    // Hard-to-shift jobs are quoted on a phone call, never automatically — a
    // lead with no number is a lead we cannot work (Taine, 2026-08-11).
    if (!isDialable(body.phone)) {
      return NextResponse.json({ ok: false, error: PHONE_ERROR }, { status: 400 });
    }
    if (!isEmailish(body.email)) {
      return NextResponse.json({ ok: false, error: EMAIL_ERROR }, { status: 400 });
    }

    await createHubSpotDeal({
      name: body.name,
      phone: body.phone.trim(),
      email: body.email,
      serviceType: "Hard to Shift",
      pickupAddress: body.pickupAddress.trim(),
      dropoffAddress: body.dropoffAddress.trim(),
      branch: resolveDealBranch(body),
      sourcePage: body.sourcePage,
      trafficSource,
      landingPage,
      attributionNote,
      notes: `Website hard-to-shift enquiry\n\nWhat to shift:\n${body.message.trim()}`,
    });

    return NextResponse.json({ ok: true, mode: "hard-to-shift" });
  }

  if (!body.name || !body.phone) {
    return NextResponse.json(
      { ok: false, error: "Name and phone required" },
      { status: 400 },
    );
  }

  if (!isDialable(body.phone)) {
    return NextResponse.json({ ok: false, error: PHONE_ERROR }, { status: 400 });
  }

  // Every mode requires an email, callback included — quotes and follow-ups
  // travel by email, and phone-only leads were reaching the team unanswerable
  // (Richard, 2026-10-02: every website form must collect one).
  if (!isEmailish(body.email)) {
    return NextResponse.json({ ok: false, error: EMAIL_ERROR }, { status: 400 });
  }

  if (body.mode === "callback") {
    await createHubSpotDeal({
      name: body.name,
      phone: body.phone,
      email: body.email,
      serviceType: "Callback Request",
      pickupAddress: "",
      dropoffAddress: "",
      sourcePage: body.sourcePage,
      trafficSource,
      landingPage,
      attributionNote,
      notes: "Customer requested a callback from the website.",
    });

    return NextResponse.json({ ok: true, callback: true });
  }

  if (!body.pickupAddress || !body.dropoffAddress) {
    return NextResponse.json(
      { ok: false, error: "Addresses required" },
      { status: 400 },
    );
  }

  if (body.mode === "house") {
    const input: HouseMoveInput = {
      bedrooms: parseRooms(body.bedrooms),
      pickupAddress: body.pickupAddress,
      dropoffAddress: body.dropoffAddress,
      preferredDate: body.preferredDate,
      pickupAccess: body.pickupAccess ?? "easy",
      dropoffAccess: body.dropoffAccess ?? "easy",
      wantsPacking: body.wantsPacking ?? false,
      wantsCleaning: body.wantsCleaning ?? false,
      pickupParsed: body.pickupParsed,
      dropoffParsed: body.dropoffParsed,
    };

    const result = calculateHouseMove(input);
    const customQuote = requiresCustomQuote(
      body.pickupAddress,
      body.dropoffAddress,
      body.addressesVerified,
      body.pickupParsed,
      body.dropoffParsed,
    );

    const addOnNotes = [
      body.wantsPacking ? "Packing add-on requested" : "",
      body.wantsCleaning ? "Exit cleaning add-on requested" : "",
      body.wantsInsurance ? "Full moving insurance add-on requested" : "",
    ]
      .filter(Boolean)
      .join("\n");

    const extraNotes = [
      addOnNotes ? `Add-ons:\n${addOnNotes}` : "",
      body.message?.trim() ? `Customer notes:\n${body.message.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const notesSuffix = extraNotes ? `\n\n${extraNotes}` : "";

    const manualReason = customQuote
      ? result.outOfAuckland
        ? "Outside service area"
        : "Addresses not verified via Places"
      : null;

    // Only the hourly moving line carries the band; packing and cleaning
    // are quoted prices.
    const variableIncGst = result.moveCostExGst * 1.15;
    const range = customQuote
      ? null
      : quoteEstimateRange(result.totalIncGst, variableIncGst);
    const rangeText = range
      ? `$${range.lowIncGst} to $${range.highIncGst} incl GST`
      : undefined;

    await createHubSpotDeal({
      name: body.name,
      phone: body.phone,
      email: body.email,
      serviceType: "Home Move",
      pickupAddress: body.pickupAddress,
      dropoffAddress: body.dropoffAddress,
      preferredDate: body.preferredDate,
      estimatedValue: customQuote ? undefined : result.totalIncGst,
      bedrooms: parseRooms(body.bedrooms),
      branch: resolveDealBranch(body),
      sourcePage: body.sourcePage,
      trafficSource,
      landingPage,
      attributionNote,
      pickupAccess: accessLabel(body.pickupAccess),
      dropoffAccess: accessLabel(body.dropoffAccess),
      addOns: [
        body.wantsPacking ? "Packing" : "",
        body.wantsCleaning ? "Exit cleaning" : "",
        body.wantsInsurance ? "Insurance" : "",
      ].filter(Boolean),
      quoteRange: rangeText,
      notes: customQuote
        ? `Website quote: Custom quote needed (${manualReason})\n${parseRooms(body.bedrooms)} rooms, ${body.pickupAddress} to ${body.dropoffAddress}${notesSuffix}`
        : `Website quote: $${result.totalIncGst} incl GST\nCustomer shown range: ${rangeText}\n${result.breakdown}${notesSuffix}`,
    });

    if (customQuote) {
      return NextResponse.json({
        ok: true,
        mode: "house",
        pricing: {
          outOfAuckland: true,
          branch: result.branch,
          customReason: result.outOfAuckland ? "outside_area" : "unverified",
        },
      });
    }

    return NextResponse.json({
      ok: true,
      mode: "house",
      pricing: withDisplayPricing(result, variableIncGst),
    });
  }

  if (body.mode === "piano") {
    const input: PianoMoveInput = {
      pianoType: body.pianoType ?? "upright",
      grandSize: parseGrandSize(body.grandSize),
      pickupAddress: body.pickupAddress,
      dropoffAddress: body.dropoffAddress,
      pickupStairFlights: body.pickupStairFlights ?? 0,
      dropoffStairFlights: body.dropoffStairFlights ?? 0,
      pickupParsed: body.pickupParsed,
      dropoffParsed: body.dropoffParsed,
    };

    const result = calculatePianoMove(input);
    // result.outOfAuckland also covers the piano-only fringe (Warkworth,
    // Helensville, Beachlands...), which the shared branch check calls Auckland.
    const customQuote =
      result.outOfAuckland ||
      requiresCustomQuote(
        body.pickupAddress,
        body.dropoffAddress,
        body.addressesVerified,
        body.pickupParsed,
        body.dropoffParsed,
      );

    const extraNotes = body.message?.trim()
      ? `\n\nCustomer notes:\n${body.message.trim()}`
      : "";

    const manualReason = customQuote
      ? result.outOfAuckland
        ? "Outside service area"
        : "Addresses not verified via Places"
      : null;

    // Piano is a fixed price, so the customer sees one figure, not a range.
    const rangeText = customQuote
      ? undefined
      : `$${result.totalIncGst} incl GST (fixed)`;

    await createHubSpotDeal({
      name: body.name,
      phone: body.phone,
      email: body.email,
      serviceType: "Piano Move",
      pickupAddress: body.pickupAddress,
      dropoffAddress: body.dropoffAddress,
      estimatedValue: customQuote ? undefined : result.totalIncGst,
      branch: resolveDealBranch(body),
      sourcePage: body.sourcePage,
      trafficSource,
      landingPage,
      attributionNote,
      pickupAccess: stairsLabel(body.pickupStairFlights),
      dropoffAccess: stairsLabel(body.dropoffStairFlights),
      quoteRange: rangeText,
      // The piano TYPE, into a field and not just the note prose. Everything
      // downstream that decides "upright or grand" reads service_type_piano;
      // until 2026-09-16 we priced off pianoType, printed it in the breakdown
      // and then dropped it, so new_deals.py could not quote a single website
      // piano lead and sent them all the "when can we call you" ack instead
      // (Richard, 2026-09-15). Wording matches what the retired piano form
      // wrote, which is what new_deals.build_piano_email parses. Set on the
      // custom-quote path too: Taine still needs to know what he is looking at.
      // Since 2026-11-02 it carries the grand's size too (pianoTypeLabel).
      extraProperties: {
        service_type_piano: pianoTypeLabel(
          input.pianoType,
          input.grandSize ?? "small",
        ),
      },
      notes: customQuote
        ? `Website quote: Custom quote needed (${manualReason})\n${pianoTypeLabel(input.pianoType, input.grandSize ?? "small")}, ${body.pickupAddress} to ${body.dropoffAddress}${extraNotes}`
        : `Website quote: $${result.totalIncGst} incl GST\nCustomer shown range: ${rangeText}\n${result.breakdown}${extraNotes}`,
    });

    if (customQuote) {
      return NextResponse.json({
        ok: true,
        mode: "piano",
        pricing: {
          outOfAuckland: true,
          branch: result.branch,
          customReason: result.outOfAuckland ? "outside_area" : "unverified",
        },
      });
    }

    return NextResponse.json({
      ok: true,
      mode: "piano",
      pricing: withDisplayPricing(result, 0),
    });
  }

  if (body.mode === "office") {
    const serviceType = body.serviceType ?? "Office Move";
    const sizeLabel =
      body.officeSize === "small"
        ? "Small (up to 10 staff)"
        : body.officeSize === "large"
          ? "Large (30+ staff)"
          : body.officeSize === "floor"
            ? "Whole floor / multi-level"
            : "Medium (10 to 30 staff)";

    await createHubSpotDeal({
      name: body.name,
      phone: body.phone,
      email: body.email,
      serviceType,
      pickupAddress: body.pickupAddress,
      dropoffAddress: body.dropoffAddress,
      preferredDate: body.preferredDate,
      branch: resolveDealBranch(body),
      sourcePage: body.sourcePage,
      trafficSource,
      landingPage,
      attributionNote,
      pickupAccess: accessLabel(body.pickupAccess),
      dropoffAccess: accessLabel(body.dropoffAccess),
      notes: [
        `Website ${serviceType} quote request`,
        `Office size: ${sizeLabel}`,
        `Pickup access: ${body.pickupAccess ?? "easy"}`,
        `Drop-off access: ${body.dropoffAccess ?? "easy"}`,
        body.message?.trim() ? `Details: ${body.message.trim()}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });

    return NextResponse.json({
      ok: true,
      mode: "office",
      pricing: { quoteRequested: true },
    });
  }

  return NextResponse.json({ ok: false, error: "Invalid mode" }, { status: 400 });
}

