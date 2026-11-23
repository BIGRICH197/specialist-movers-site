/** The VIP full-pack offer (book a full house pack with the move, the exit
 *  clean is free) ends on a real date (Richard, 2026-11-23: an always-on offer
 *  stopped feeling special). Bookings made on or before VIP_OFFER_END qualify.
 *  From the next day (NZ time) every place that shows or prices the offer
 *  switches it off on its own. The emails carry the same date in the
 *  automation repo (followup_templates.PROMO_END): a new offer means a new
 *  date in both places. */
export const VIP_OFFER_END = "2026-12-19";
export const VIP_OFFER_END_TEXT = "19 December";

/** Today's date in New Zealand as YYYY-MM-DD. */
function nzToday(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Pacific/Auckland",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isVipOfferLive(now: Date = new Date()): boolean {
  return nzToday(now) <= VIP_OFFER_END;
}
