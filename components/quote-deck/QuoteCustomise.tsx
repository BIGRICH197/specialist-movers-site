"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  classifyLineItem,
  formatNzd,
  packingOfferInclGst,
  quoteHasSections,
  quoteTotalInclGst,
  usesXeroQuoteTable,
  type HouseMoveQuote,
} from "@/lib/quote-deck/house-move-quote";
import { QuoteTable } from "@/components/quote-deck/house-move/QuoteTable";
import { quoteCategory, type AddOnId, type QuoteCategory } from "@/lib/quote-deck/quote-categories";
import { isPianoItem } from "@/lib/company-facts";
import {
  cleaningOptionalExtras,
  type CleaningExtra,
} from "@/lib/cleaning-schedule";
import { isVipOfferLive, VIP_OFFER_END_TEXT } from "@/lib/promo";

// Interactive add-ons + accept flow around a hosted quote. The add-ons live in a
// purple panel ABOVE the quote (tick cleaning/packing/insurance). The quote table
// is rendered HERE so a ticked add-on appears as a real line item with the
// subtotal/GST/total recalculated. The heading + move details are passed as
// children (above the table); validity copy in afterTable (below it). The
// owner's-risk + Accept button sit BELOW the quote. Selections flow to
// /api/quote-accept (Slack) and into the booking form via query params.

type Props = {
  quoteRef: string;
  quote: HouseMoveQuote;
  /** Which add-on rows show and the cover wording (quote-categories). */
  category?: QuoteCategory;
  /** Where Accept goes; defaults to the live /quote/[ref]/book. */
  bookPath?: string;
  cleaningQuoted: boolean;
  cleaningPriceInclGst: number | null;
  packingQuoted: boolean;
  packingPriceInclGst: number;
  /** Heading + move details — rendered between the add-ons and the quote table. */
  children: ReactNode;
  /** Validity copy etc — rendered directly under the quote table. */
  afterTable?: ReactNode;
};

function Tick({ on }: { on: boolean }) {
  return (
    <span
      className={
        "proposal-addon-checkbox mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border " +
        (on ? "border-brand-yellow bg-brand-yellow text-brand-purple" : "border-white/45 bg-transparent")
      }
      aria-hidden
    >
      {on ? (
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor">
          <path d="M10.2 2.8 4.5 8.5 1.8 5.8l-.9.9 3.6 3.6 6.6-6.6-.9-.9Z" />
        </svg>
      ) : null}
    </span>
  );
}

export function QuoteCustomise({
  quoteRef,
  quote,
  category = quoteCategory("house"),
  bookPath,
  cleaningQuoted,
  cleaningPriceInclGst,
  packingQuoted,
  packingPriceInclGst,
  children,
  afterTable,
}: Props) {
  const router = useRouter();
  // A row the category does not offer is never shown, and its lines are never
  // dropped from the table: "packed in padded covers" on a piano quote is part
  // of the piano move, not a packing add-on to untick.
  // Piano cover is only offered when the quote moves a piano; a spa pool or
  // vending machine quote shows the plain owner's-risk box instead.
  const coverApplies =
    !category.coverPriceExGst || quote.lineItems.some((l) => isPianoItem(l.description));
  const has = (id: AddOnId) => category.addOns.includes(id) && (id !== "insurance" || coverApplies);
  const ownersRisk = coverApplies ? category.ownersRisk : quoteCategory("commercial").ownersRisk;
  const [cleaningOn, setCleaningOn] = useState(cleaningQuoted);
  const [packingOn, setPackingOn] = useState(packingQuoted);
  // A pack we priced for this house but did not include: shown with its price,
  // unticked, and only added to the quote when the customer ticks it.
  const packingOfferPrice = packingOfferInclGst(quote);
  const packingOffered = packingOfferPrice != null;
  const [insuranceOn, setInsuranceOn] = useState(false);
  // Cleaning extras: id -> quantity. Absent = not selected. Shown as soon as
  // cleaning is ticked, so the options are never a click away.
  const [extras, setExtras] = useState<Record<string, number>>({});
  const [ownerRisk, setOwnerRisk] = useState(false);
  const [mattress, setMattress] = useState<"own" | "bring" | null>(null);
  const [mattressCount, setMattressCount] = useState(1);
  const [accepting, setAccepting] = useState(false);
  const [callState, setCallState] = useState<"idle" | "sending" | "done">("idle");

  const cleaningHasPrice = cleaningPriceInclGst != null;

  // The table always mirrors the ticks, in both directions:
  //   untick something already quoted -> its line items drop out of the table
  //   tick cleaning we had not quoted  -> a real cleaning line is appended
  // Either way the subtotal, GST and total recalculate from the rows shown, so
  // the breakdown can never disagree with the "Your total" below it.
  const exGst = (incl: number) => Math.round((incl / 1.15) * 100) / 100;

  // Extras only ever count while cleaning itself is on.
  const chosenExtras: { extra: CleaningExtra; qty: number }[] = has("cleaning") && cleaningOn
    ? cleaningOptionalExtras
        .filter((x) => (extras[x.id] ?? 0) > 0)
        .map((x) => ({ extra: x, qty: extras[x.id] }))
    : [];

  function toggleExtra(x: CleaningExtra) {
    setExtras((prev) => {
      const next = { ...prev };
      if (next[x.id]) delete next[x.id];
      else next[x.id] = 1;
      return next;
    });
  }

  function setExtraQty(x: CleaningExtra, qty: number) {
    setExtras((prev) => ({ ...prev, [x.id]: qty }));
  }

  const displayQuote: HouseMoveQuote = (() => {
    let lineItems = quote.lineItems.filter((item) => {
      const cls = classifyLineItem(item);
      if (cls === "cleaning" && has("cleaning") && !cleaningOn) return false;
      if (cls === "packing" && has("packing") && !packingOn) return false;
      return true;
    });

    if (has("packing") && packingOn && packingOffered) {
      const sections = quoteHasSections(quote);
      const xero = usesXeroQuoteTable(quote);
      lineItems = [
        ...lineItems,
        ...(quote.offeredPacking ?? []).map((item) => {
          const line = { ...item };
          if (!sections) delete line.section;
          if (!xero) {
            delete line.quantity;
            delete line.unitPriceExclGst;
          }
          return line;
        }),
      ];
    }

    if (has("cleaning") && cleaningOn && !cleaningQuoted && cleaningHasPrice) {
      lineItems = [
        ...lineItems,
        {
          description: "End of Tenancy Clean",
          amountExclGst: exGst(cleaningPriceInclGst!),
          ...(quoteHasSections(quote) ? { section: "Cleaning" } : {}),
          ...(quote.quoteTable === "xero"
            ? { quantity: 1, unitPriceExclGst: exGst(cleaningPriceInclGst!) }
            : {}),
        },
      ];
    }

    // Piano cover is a priced add-on: ticked, it is a real line on the quote.
    if (has("insurance") && insuranceOn && category.coverPriceExGst) {
      lineItems = [
        ...lineItems,
        {
          description: `${category.insuranceLabel.replace(/^Add /, "")}`,
          amountExclGst: category.coverPriceExGst,
          ...(quote.quoteTable === "xero" ? { quantity: 1, unitPriceExclGst: category.coverPriceExGst } : {}),
        },
      ];
    }

    for (const { extra, qty } of chosenExtras) {
      const amount = Math.round(extra.priceExclGst * qty * 100) / 100;
      lineItems = [
        ...lineItems,
        {
          description: qty > 1 ? `${extra.label} x${qty}` : extra.label,
          amountExclGst: amount,
          ...(quoteHasSections(quote) ? { section: "Cleaning" } : {}),
          ...(quote.quoteTable === "xero"
            ? { quantity: qty, unitPriceExclGst: extra.priceExclGst }
            : {}),
        },
      ];
    }

    return lineItems === quote.lineItems ? quote : { ...quote, lineItems };
  })();

  // One source of truth: the total is the rows the customer can actually see.
  const liveTotal = quoteTotalInclGst(displayQuote);

  // Every mattress travels in a protector ($20 + GST each, pricing.md), so a
  // house move can't be accepted until the customer says whose they are. A
  // quote that already prices them has nothing to ask.
  const askMattress =
    category.key === "house" && !quote.lineItems.some((i) => /mattress/i.test(i.description));
  const mattressOk = !askMattress || mattress != null;
  const canAccept = (insuranceOn || ownerRisk) && mattressOk;

  async function accept() {
    if (accepting || !canAccept) return;
    setAccepting(true);
    try {
      await fetch("/api/quote-accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ref: quoteRef,
          addOns: {
            cleaning: has("cleaning") && cleaningOn,
            packing: has("packing") && packingOn,
            insurance: insuranceOn,
            cleaningPriced: cleaningHasPrice,
          },
          ...(askMattress
            ? { mattressProtectors: mattress, mattressProtectorCount: mattress === "bring" ? mattressCount : 0 }
            : {}),
          cleaningExtras: chosenExtras.map(({ extra, qty }) =>
            qty > 1 ? `${extra.label} x${qty}` : extra.label,
          ),
        }),
      });
    } catch {
      /* notify is best-effort; still proceed to the form */
    }
    const qs = new URLSearchParams({
      clean: has("cleaning") && cleaningOn ? "1" : "0",
      pack: has("packing") && packingOn ? "1" : "0",
      ins: insuranceOn ? "1" : "0",
      ...(askMattress && mattress ? { mp: mattress === "bring" ? String(mattressCount) : "0" } : {}),
      ...(chosenExtras.length
        ? {
            extras: chosenExtras
              .map(({ extra, qty }) => (qty > 1 ? `${extra.id}:${qty}` : extra.id))
              .join(","),
          }
        : {}),
    }).toString();
    router.push(`${bookPath ?? `/quote/${quoteRef}/book`}?${qs}`);
  }

  async function requestCall() {
    if (callState !== "idle") return;
    setCallState("sending");
    try {
      await fetch("/api/quote-callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: quoteRef }),
      });
      setCallState("done");
    } catch {
      setCallState("idle");
    }
  }

  const rowCls = "flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed sm:text-sm";
  const showFuelNote = !quote.lineItems.some((i) => /fuel/i.test(i.description));

  return (
    <>
      {/* ── Add-ons (purple panel, ABOVE the quote) ── */}
      {category.addOns.some((id) => has(id)) ? (
      <div className="proposal-purple-panel proposal-addons-panel mb-4 px-4 py-4 sm:px-5 sm:py-5">
        <h3 className="font-heading text-xs font-bold text-brand-yellow sm:text-sm">Add-ons</h3>
        <p className="mt-1 text-[10px] text-white/60 sm:text-xs">Tick to add to your {category.noun}</p>

        <ul className="proposal-addon-list mt-2.5 space-y-2.5">
          {has("cleaning") ? (
          <li>
            <label className={rowCls} onClick={() => setCleaningOn((v) => !v)}>
              <Tick on={cleaningOn} />
              <span className="flex-1">
                <span className="flex items-center justify-between gap-3">
                  <span className={cleaningOn ? "text-white" : "text-white/75"}>Exit cleaning</span>
                  <span className={cleaningOn ? "text-white" : "text-white/75"}>
                    {cleaningHasPrice ? `${formatNzd(cleaningPriceInclGst!)} incl GST` : "Price on request"}
                  </span>
                </span>
                <span className="mt-0.5 block text-[10px] text-white/55 sm:text-xs">
                  A professional end-of-tenancy clean, fixed price.
                  {!cleaningHasPrice ? " Our team will confirm the price." : ""}{" "}
                  <a
                    href="/cleaning-schedule"
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="font-semibold text-brand-yellow underline underline-offset-2"
                  >
                    View the cleaning schedule →
                  </a>
                </span>
              </span>
            </label>

            {cleaningOn ? (
              <div className="ml-6 mt-2 rounded-xl bg-black/15 px-3 py-2.5">
                <div className="flex items-center justify-between gap-3 text-[11px] font-semibold text-brand-yellow sm:text-xs">
                  <span>Cleaning extras (optional)</span>
                  {chosenExtras.length ? (
                    <span className="font-normal text-white/70">{chosenExtras.length} added</span>
                  ) : null}
                </div>

                <p className="mt-1.5 text-[10px] text-white/50 sm:text-[11px]">
                      All prices + GST. Quantities confirmed before the clean.
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {cleaningOptionalExtras.map((x) => {
                        const qty = extras[x.id] ?? 0;
                        const on = qty > 0;
                        return (
                          <li key={x.id} className="flex items-center gap-2 text-[11px] sm:text-xs">
                            <button
                              type="button"
                              onClick={() => toggleExtra(x)}
                              className="flex flex-1 items-center gap-2 text-left"
                            >
                              <Tick on={on} />
                              <span className={on ? "flex-1 text-white" : "flex-1 text-white/75"}>
                                {x.label}
                                {x.unit ? (
                                  <span className="text-white/45"> ({x.unit})</span>
                                ) : null}
                              </span>
                            </button>
                            {on && x.unit ? (
                              <select
                                value={qty}
                                onChange={(e) => setExtraQty(x, Number(e.target.value))}
                                className="h-6 rounded border border-white/25 bg-white/10 px-1 text-[11px] text-white"
                                aria-label={`Quantity, ${x.label}`}
                              >
                                {[1, 2, 3, 4].map((n) => (
                                  <option key={n} value={n} className="text-brand-purple">
                                    {n}
                                  </option>
                                ))}
                              </select>
                            ) : null}
                            <span className={on ? "text-white" : "text-white/75"}>
                              ${x.priceExclGst}
                            </span>
                          </li>
                        );
                      })}
                </ul>
              </div>
            ) : null}
          </li>
          ) : null}

          {has("packing") ? (
          <li>
            <label className={rowCls} onClick={() => setPackingOn((v) => !v)}>
              <Tick on={packingOn} />
              <span className="flex-1">
                <span className="flex items-center justify-between gap-3">
                  <span className={packingOn ? "text-white" : "text-white/75"}>Full packing, packers come in the day before</span>
                  <span className={packingOn ? "text-white" : "text-white/75"}>
                    {packingQuoted
                      ? `${formatNzd(packingPriceInclGst)} incl GST`
                      : packingOffered
                        ? `${formatNzd(packingOfferPrice!)} incl GST`
                        : "Price on request"}
                  </span>
                </span>
                <span className="mt-0.5 block text-[10px] text-white/55 sm:text-xs">
                  {packingQuoted ? (
                    <>
                      {isVipOfferLive()
                        ? `Untick if you would rather pack yourself. Book by ${VIP_OFFER_END_TEXT} and a full pack gets our VIP upgrade with a free exit clean; the quoted packing price is the minimum price for a full pack to be eligible.`
                        : "Untick if you would rather pack yourself."}{" "}
                      <a
                        href="/promotions"
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-white"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Offer terms
                      </a>
                    </>
                  ) : (
                    <>
                      {isVipOfferLive() ? (
                        <>
                          <span className="font-semibold text-brand-yellow">
                            Book a full house pack with your move by {VIP_OFFER_END_TEXT} and your exit clean is free.
                          </span>{" "}
                        </>
                      ) : null}
                      {packingOffered
                        ? "Priced for your home. Tick to add it to your quote."
                        : "Tick to add it and our team will confirm the price."}{" "}
                      <a
                        href="/promotions"
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-white"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Offer terms
                      </a>
                    </>
                  )}
                </span>
              </span>
            </label>
          </li>
          ) : null}

          {has("insurance") ? (
          <li>
            <label className={rowCls} onClick={() => setInsuranceOn((v) => !v)}>
              <Tick on={insuranceOn} />
              <span className="flex-1">
                <span className="flex items-center justify-between gap-3">
                  <span className={insuranceOn ? "text-white" : "text-white/75"}>{category.insuranceLabel}</span>
                  {category.coverPriceExGst ? (
                    <span className={insuranceOn ? "text-white" : "text-white/75"}>
                      ${category.coverPriceExGst} + GST
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block text-[10px] text-white/55 sm:text-xs">
                  {category.insuranceHint}
                </span>
              </span>
            </label>
          </li>
          ) : null}
        </ul>
      </div>
      ) : null}

      {/* ── The quote: heading + move details, then the live table ── */}
      {children}
      <QuoteTable quote={displayQuote} />
      {afterTable}

      {/* ── Checkout (total + owner's-risk + Accept, BELOW the quote) ── */}
      <div className="mt-4 rounded-2xl border border-brand-purple/15 bg-brand-canvas/40 p-4 text-brand-purple sm:p-5">
        {!insuranceOn ? (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-brand-yellow/40 bg-brand-yellow/10 px-4 py-3 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={ownerRisk}
              onChange={(e) => setOwnerRisk(e.target.checked)}
            />
            <span>{ownersRisk}</span>
          </label>
        ) : null}

        {askMattress ? (
          <div className="mt-3 rounded-xl border border-brand-yellow/40 bg-brand-yellow/10 px-4 py-3 text-sm first:mt-0">
            <p>
              All mattresses need to be in a mattress protector. Please confirm if you have some
              already or you would like us to bring them.
            </p>
            <div className="mt-2 space-y-1.5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={mattress === "own"}
                  onChange={(e) => setMattress(e.target.checked ? "own" : null)}
                />
                <span>I have my own mattress protectors</span>
              </label>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={mattress === "bring"}
                  onChange={(e) => setMattress(e.target.checked ? "bring" : null)}
                />
                <span>Please bring them, $20 + GST per mattress</span>
              </label>
              {mattress === "bring" ? (
                <label className="ml-7 flex items-center gap-2">
                  <span>How many?</span>
                  <select
                    value={mattressCount}
                    onChange={(e) => setMattressCount(Number(e.target.value))}
                    className="h-7 rounded border border-brand-purple/25 bg-white px-1.5"
                    aria-label="How many mattress protectors"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <span className="text-brand-purple/60">= ${mattressCount * 20} + GST</span>
                </label>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="mt-3 flex items-center justify-between border-t border-brand-purple/10 pt-3 first:mt-0 first:border-0 first:pt-0">
          <span className="text-sm text-brand-purple/70">Your total</span>
          <span className="font-heading text-xl">{formatNzd(liveTotal)} incl GST</span>
        </div>

        <div className="mt-4 flex flex-col items-stretch gap-2">
          <button
            type="button"
            onClick={accept}
            disabled={accepting || !canAccept}
            className="w-full rounded-full bg-brand-purple px-6 py-3.5 text-base font-bold text-white shadow-lg transition hover:bg-brand-purple/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {accepting ? "One moment…" : "Accept & continue to booking"}
          </button>
          {!canAccept ? (
            <p className="text-center text-xs font-medium text-brand-purple/60">
              {category.key === "house" ? (
                !(insuranceOn || ownerRisk) ? (
                  <>Tick insurance, or confirm owner&apos;s risk above, to continue.</>
                ) : (
                  <>Confirm your mattress protectors above to continue.</>
                )
              ) : has("insurance") ? (
                `Tick "${category.insuranceLabel}", or confirm the box above, to continue.`
              ) : (
                "Confirm the box above to continue."
              )}
            </p>
          ) : null}

          {callState === "done" ? (
            <p className="text-center text-sm font-medium text-brand-purple">Thanks, we&apos;ll call you shortly.</p>
          ) : (
            <button
              type="button"
              onClick={requestCall}
              disabled={callState === "sending"}
              className="text-sm font-semibold text-brand-purple underline-offset-4 hover:underline disabled:opacity-60"
            >
              {callState === "sending" ? "Sending…" : "Or request a call back"}
            </button>
          )}
        </div>

        {/* Joey's links carry no fuel line; the quote builder's do, and there
            the note would contradict the table (Richard, 2026-10-28). */}
        {showFuelNote ? (
          <p className="mt-4 border-t border-brand-purple/10 pt-3 text-xs leading-relaxed text-brand-purple/70">
            Please note: we currently have a fuel surcharge due to the global fuel crisis, which is
            not included in this quote. It fluctuates, but you can confirm the current amount in the
            email signature on any email we&apos;ve sent you.
          </p>
        ) : null}
      </div>
    </>
  );
}
