import type { Metadata } from "next";
import Link from "next/link";
import { FaqPageJsonLd } from "@/components/FaqPageJsonLd";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { PageUpdatedStamp } from "@/components/PageUpdatedStamp";
import { SectionReveal } from "@/components/SectionReveal";
import { contentUpdatedLabelFor } from "@/lib/content-dates";
import { fromPrice, typicalThreeBed } from "@/lib/pricing-copy";
import {
  aucklandCallout,
  aucklandDayRates,
  aucklandFromHourly,
  cleaningExtraRows,
  cleaningRows,
  fixedPriceRows,
  hamiltonCallout,
  hamiltonDayRates,
  hamiltonFromHourly,
  jobDurations,
  outerTiers,
  pianoCraneRows,
  pianoDumpRows,
  pianoRows,
  pianoStairsPerFlight,
  type Rate,
} from "@/lib/pricing-page-data";
import { buildPageMetadata } from "@/lib/seo";
import { siteName, siteUrl } from "@/lib/site-config";
import { isVipOfferLive, VIP_OFFER_END_TEXT } from "@/lib/promo";

const PATH = "/pricing";

// Re-render hourly so the dated VIP offer (lib/promo.ts) drops off on its own.
export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: "Moving Prices Auckland & Hamilton | Specialist Movers",
  },
  description: `Our full moving rates. Two movers and a truck from $${aucklandFromHourly.ex} + GST per hour in Auckland ($${aucklandFromHourly.incl} incl GST), with hourly rates by day, callout fees, packing, exit cleaning and piano prices.`,
  path: PATH,
});

const breadcrumbs = [{ label: "Home", href: "/" }, { label: "Pricing" }];

/**
 * Every price on this page is quoted twice: the retail figure a customer pays
 * and the ex-GST figure the rest of the site and the trade quote in. Showing
 * one without the other is how a published rate ends up feeling like a bait
 * and switch at invoice time.
 */
/**
 * Whole dollars stay whole; anything with cents shows both of them. An
 * incl-GST figure can carry cents (the old $150 + GST rate was $172.50), and the default
 * formatter would print that as "172.5".
 */
function money(value: number): string {
  return value.toLocaleString("en-NZ", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

function Money({ value, className }: { value: Rate; className?: string }) {
  return (
    <span className={className}>
      <span className="font-semibold text-brand-purple">${money(value.incl)}</span>
      <span className="whitespace-nowrap text-brand-purple/60"> / ${money(value.ex)} ex</span>
    </span>
  );
}

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="scroll-mt-24 font-heading text-2xl text-brand-purple sm:text-3xl"
    >
      {children}
    </h2>
  );
}

function TableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-5 overflow-x-auto rounded-2xl border border-brand-purple/15 bg-white shadow-sm">
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  );
}

const th = "border-b border-brand-purple/15 px-4 py-3 font-heading text-xs uppercase tracking-wider text-brand-purple/70";
const td = "border-b border-brand-purple/10 px-4 py-3 text-brand-purple/85";

const faqs = [
  {
    q: "How much do movers cost in Auckland?",
    a: `Two movers and a truck cost $${aucklandFromHourly.incl} an hour including GST ($${aucklandFromHourly.ex} + GST), any day of the week. There is a one-off callout fee of $${aucklandCallout.twoMovers.incl} incl GST on top. A typical three-bedroom move works out around ${typicalThreeBed.auckland} + GST all in.`,
  },
  {
    q: "Is it cheaper to move on a particular day in Auckland?",
    a: `No. Two movers and a truck are $${aucklandFromHourly.incl} an hour incl GST every day of the week, weekends included. Bigger crews follow the same shape: a third mover adds $40 an hour and a fourth adds $60, on whichever day you move. What does change is availability: Fridays, weekends and the end of the month book out first.`,
  },
  {
    q: "How long does it take to move a three-bedroom house?",
    a: "About 4 hours with two movers if both ends have easy access, and about 6 hours if stairs, long carries or tight parking are involved at both ends. We bill for the hours actually worked, not the estimate.",
  },
  {
    q: "Is there a callout fee?",
    a: `Yes, one per job. It is $${aucklandCallout.twoMovers.incl} incl GST for a two-mover crew and $${aucklandCallout.threeMovers.incl} for three movers in Auckland. It covers getting the truck and crew to you and is charged once, not per leg.`,
  },
  {
    q: "How much does packing cost?",
    a: `A full house pack starts at $${fixedPriceRows[0].packing.incl.toLocaleString("en-NZ")} incl GST for a one-bedroom home and $${fixedPriceRows[3].packing.incl.toLocaleString("en-NZ")} for four bedrooms or more. Those figures are the minimum for a full pack of that size: our packers in every room, with all cartons and materials supplied. If there is more to pack than expected, the extra hours and materials bill at the rates on your quote. Our price cap promise covers the moving day, not packing or materials. Part packs, such as just the kitchen, are priced by the hour. Exit cleaning is different: it is a fixed price from the start, $${cleaningRows[0].price.incl} to $${cleaningRows[cleaningRows.length - 1].price.incl} incl GST by bedrooms and bathrooms.`,
  },
  {
    q: "How much does it cost to move a piano?",
    a: `Piano moves are a fixed job price rather than hourly: from $${pianoRows[0].from.incl} incl GST for an upright and from $${pianoRows[1].from.incl} for a grand. Stairs add $${pianoStairsPerFlight.incl} incl GST per flight, and some outer suburbs carry a travel surcharge.`,
  },
  {
    q: "Are these prices a fixed quote?",
    a: "These are our standard rates, and they are what your written quote is built from. Hourly moving work is billed on the hours actually worked, so that figure depends on how the day runs. A full house pack bills at the quoted packing price as a minimum, and more only if there is more to pack. Exit cleaning and piano moves are fixed prices confirmed in writing before we start. Every house move quote is backed by our price cap promise: if the move runs more than 2 hours over the quoted moving hours, the extra time is free. The cap applies to moving labour only, not packing or materials.",
  },
  {
    q: "Do you charge more for stairs or difficult access?",
    a: "Not as a surcharge on house moves. Difficult access simply takes longer, and the extra time shows in the hours. We ask about stairs, lifts and parking when we quote so the estimate reflects the job rather than surprising you on the day. Piano moves are the exception: stairs are charged per flight because the crew and gear needed change.",
  },
] as const;

/**
 * Schema prices use the retail (incl GST) figure, matching the number the page
 * leads with, and say so explicitly with valueAddedTaxIncluded. An assistant
 * reading this should never have to guess which side of GST a number sits on.
 */
/**
 * `kind` decides how firm the published number is. "estimate" is for packing:
 * the figure is the MINIMUM for a full house pack of that size (every room, all
 * materials supplied) — the real number can be higher when there is more to
 * pack, never lower — so the offer carries a description saying exactly that.
 */
function buildOffer(name: string, price: number, kind: "hourly" | "fixed" | "estimate") {
  return {
    "@type": "Offer",
    name,
    ...(kind === "estimate"
      ? {
          description:
            "Minimum price for a full house pack of this size: our packers in every room, all cartons and materials supplied. More to pack bills at the quoted rates.",
        }
      : {}),
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price,
      priceCurrency: "NZD",
      valueAddedTaxIncluded: true,
      ...(kind === "hourly" ? { unitCode: "HUR", unitText: "per hour" } : {}),
    },
  };
}

const pricingSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${siteUrl}${PATH}#service`,
  name: "House and office moving",
  serviceType: "Moving company",
  provider: {
    "@type": "MovingCompany",
    name: siteName,
    url: siteUrl,
  },
  areaServed: [
    { "@type": "City", name: "Auckland" },
    { "@type": "City", name: "Hamilton" },
  ],
  offers: {
    "@type": "OfferCatalog",
    name: "Moving rates",
    itemListElement: [
      ...aucklandDayRates.map((row) =>
        buildOffer(`Auckland — 2 movers and a truck, ${row.label}`, row.twoMovers.incl, "hourly"),
      ),
      ...aucklandDayRates.map((row) =>
        buildOffer(`Auckland — 3 movers and a truck, ${row.label}`, row.threeMovers.incl, "hourly"),
      ),
      ...hamiltonDayRates.map((row) =>
        buildOffer(`Hamilton — 2 movers and a truck, ${row.label}`, row.twoMovers.incl, "hourly"),
      ),
      ...fixedPriceRows.map((row) =>
        buildOffer(`Full house pack, minimum — ${row.label}`, row.packing.incl, "estimate"),
      ),
      ...cleaningRows.map((row) =>
        buildOffer(`Exit cleaning — ${row.label}`, row.price.incl, "fixed"),
      ),
      ...pianoRows.map((row) => buildOffer(`${row.label} move`, row.from.incl, "fixed")),
    ],
  },
};

export default function PricingPage() {
  return (
    <div className="bg-brand-white">
      {/* BreadcrumbList is emitted by PageHero -> Breadcrumbs, not here. */}
      <FaqPageJsonLd items={faqs} />
      <JsonLd data={pricingSchema} />

      <PageHero
        variant="light"
        eyebrow="Pricing"
        title="Moving prices, Auckland and Hamilton"
        description={`Two movers and a truck from $${aucklandFromHourly.incl} an hour including GST. These are the rates our quote engine actually charges, published in full rather than hidden behind a form.`}
        breadcrumbs={breadcrumbs}
      />

      <SectionReveal className="mx-auto max-w-4xl py-12 container-px sm:py-14">
        <PageUpdatedStamp date={contentUpdatedLabelFor(PATH)} className="mb-8 text-sm text-brand-purple/60" />

        {/* Answer-shaped summary first: this is the block an assistant lifts. */}
        <div className="rounded-2xl border border-brand-purple/15 bg-brand-canvas p-6 sm:p-8">
          <h2 className="font-heading text-xl text-brand-purple">The short answer</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-brand-purple/85">
            <li>
              <strong className="text-brand-purple">Auckland:</strong> two movers and a truck from{" "}
              <Money value={aucklandFromHourly} /> per hour, plus a one-off callout fee of{" "}
              <Money value={aucklandCallout.twoMovers} />.
            </li>
            <li>
              <strong className="text-brand-purple">Hamilton:</strong> the same, two movers and a
              truck at <Money value={hamiltonFromHourly} /> per hour, every day of the week.
            </li>
            <li>
              <strong className="text-brand-purple">Smallest job:</strong> {fromPrice.auckland} + GST in
              Auckland, {fromPrice.hamilton} + GST in Hamilton.
            </li>
            <li>
              <strong className="text-brand-purple">Typical three-bedroom move:</strong>{" "}
              {typicalThreeBed.auckland} + GST in Auckland, {typicalThreeBed.hamilton} + GST in Hamilton.
            </li>
            <li>
              <strong className="text-brand-purple">Every day costs the same:</strong> the hourly
              rate is the same Monday to Sunday, in Auckland and in Hamilton.
            </li>
          </ul>
          <p className="mt-5 text-sm leading-relaxed text-brand-purple/70">
            Every price on this page shows the retail figure first and the ex-GST figure beside it.
            Hourly work is billed on the hours actually worked. A full house pack starts at the price
            in the packing table and only goes up if there is more to pack. Exit cleaning and piano
            moves are fixed prices confirmed in writing before we start. Every house move quote is backed
            by our price cap promise: if the move runs more than 2 hours over the quoted moving
            hours, the extra time is free. The cap applies to moving labour only, not packing or
            materials.
          </p>
        </div>

        <section className="mt-12">
          <SectionHeading id="auckland-hourly">Auckland hourly rates</SectionHeading>
          <p className="mt-3 text-sm leading-relaxed text-brand-purple/85">
            One rate every day of the week, whatever size the crew. A third mover adds $40 an hour
            and a fourth adds $60, so the price moves with the crew you need rather than the day you
            pick.
          </p>
          <TableShell>
            <thead>
              <tr>
                <th className={th}>Day</th>
                <th className={th}>2 movers + truck</th>
                <th className={th}>3 movers + truck</th>
              </tr>
            </thead>
            <tbody>
              {aucklandDayRates.map((row) => (
                <tr key={row.label}>
                  <td className={td}>
                    {row.label}
                    {row.cheapest && (
                      <span className="ml-2 rounded-full bg-brand-yellow/25 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-brand-purple">
                        Cheapest
                      </span>
                    )}
                  </td>
                  <td className={td}>
                    <Money value={row.twoMovers} />
                  </td>
                  <td className={td}>
                    <Money value={row.threeMovers} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <p className="mt-4 text-sm leading-relaxed text-brand-purple/85">
            One callout fee applies per job: <Money value={aucklandCallout.twoMovers} /> for a
            two-mover crew and <Money value={aucklandCallout.threeMovers} /> for three. It is charged
            once, not per leg.
          </p>
        </section>

        <section className="mt-12">
          <SectionHeading id="how-long">How long a move takes</SectionHeading>
          <p className="mt-3 text-sm leading-relaxed text-brand-purple/85">
            Multiply these hours by the rate above to estimate your own job. Tight access means stairs,
            a long carry or awkward parking at both ends.
          </p>
          <TableShell>
            <thead>
              <tr>
                <th className={th}>House size</th>
                <th className={th}>Crew</th>
                <th className={th}>Easy access</th>
                <th className={th}>Tight access</th>
              </tr>
            </thead>
            <tbody>
              {jobDurations.map((row) => (
                <tr key={row.label}>
                  <td className={td}>{row.label}</td>
                  <td className={td}>{row.crew}</td>
                  <td className={td}>{row.easyHours} hrs</td>
                  <td className={td}>{row.tightHours} hrs</td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </section>

        <section className="mt-12">
          <SectionHeading id="packing-cleaning">Packing and exit cleaning</SectionHeading>
          <p className="mt-3 text-sm leading-relaxed text-brand-purple/85">
            A full house pack is priced from the table below. That figure is the minimum for a full
            pack of that size: our packers in every room, with all cartons and materials supplied. If
            there turns out to be more to pack, the extra hours and materials bill at the rates on
            your quote. The price cap promise applies to the moving day, not to packing hours or
            materials. Part packs, such as just the kitchen, are priced by the hour. Exit cleaning is a fixed price from the start, set by
            bedrooms and bathrooms, and you can book it off the table below.
          </p>
          {isVipOfferLive() ? (
            <p className="mt-3 rounded-xl border border-brand-purple/15 bg-brand-purple/[0.03] p-4 text-sm leading-relaxed text-brand-purple/85">
              <strong className="text-brand-purple">Until {VIP_OFFER_END_TEXT}:</strong> book a full house pack
              with your move and the exit clean on your old home is free. The quoted packing price is
              the minimum charge for the pack.{" "}
              <Link href="/promotions" className="font-semibold text-brand-purple underline">
                Offer terms
              </Link>
              .
            </p>
          ) : null}
          <TableShell>
            <thead>
              <tr>
                <th className={th}>House size</th>
                <th className={th}>Full house pack (minimum)</th>
              </tr>
            </thead>
            <tbody>
              {fixedPriceRows.map((row) => (
                <tr key={row.label}>
                  <td className={td}>{row.label}</td>
                  <td className={td}>
                    <span className="text-brand-purple/60">from </span>
                    <Money value={row.packing} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>

          <h3 className="mt-8 font-heading text-lg text-brand-purple">Exit cleaning (fixed)</h3>
          <TableShell>
            <thead>
              <tr>
                <th className={th}>Property size</th>
                <th className={th}>Exit clean (fixed)</th>
              </tr>
            </thead>
            <tbody>
              {cleaningRows.map((row) => (
                <tr key={row.label}>
                  <td className={td}>{row.label}</td>
                  <td className={td}>
                    <Money value={row.price} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <h3 className="mt-8 font-heading text-lg text-brand-purple">Cleaning extras (optional)</h3>
          <p className="mt-1 text-sm text-brand-purple/75">
            Added to a clean on request. Quantities are confirmed before the clean.
          </p>
          <TableShell>
            <thead>
              <tr>
                <th className={th}>Extra</th>
                <th className={th}>Price</th>
              </tr>
            </thead>
            <tbody>
              {cleaningExtraRows.map((row) => (
                <tr key={row.label}>
                  <td className={td}>
                    {row.label}
                    {row.unit ? (
                      <span className="text-brand-purple/60"> ({row.unit})</span>
                    ) : null}
                  </td>
                  <td className={td}>
                    <Money value={row.price} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        </section>

        <section className="mt-12">
          <SectionHeading id="piano">Piano moving</SectionHeading>
          <p className="mt-3 text-sm leading-relaxed text-brand-purple/85">
            A fixed job price, not hourly. Stairs add <Money value={pianoStairsPerFlight} /> per flight,
            and some outer suburbs carry a travel surcharge we confirm when we quote.
          </p>
          <TableShell>
            <thead>
              <tr>
                <th className={th}>Piano</th>
                <th className={th}>From</th>
              </tr>
            </thead>
            <tbody>
              {pianoRows.map((row) => (
                <tr key={row.label}>
                  <td className={td}>{row.label}</td>
                  <td className={td}>
                    <Money value={row.from} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <h3 className="mt-8 font-heading text-lg text-brand-purple">
            Crane lifts, where there are no stairs
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-brand-purple/85">
            Second-floor apartments and balconies with no stair access are a hiab
            lift rather than a carry. That is a fixed job price, not the
            per-flight stairs charge, because it is a different job: crane truck,
            a spotter, and the street held while the piano is in the air. Every
            crane lift needs a viewing before we confirm the price.
          </p>
          <TableShell>
            <thead>
              <tr>
                <th className={th}>Crane lift to a second floor</th>
                <th className={th}>From</th>
              </tr>
            </thead>
            <tbody>
              {pianoCraneRows.map((row) => (
                <tr key={row.label}>
                  <td className={td}>{row.label}</td>
                  <td className={td}>
                    <Money value={row.from} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <h3 className="mt-8 font-heading text-lg text-brand-purple">
            Piano disposal
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-brand-purple/85">
            Piano at the end of its life? We collect it and take it to the tip, Auckland only.
            Stairs add <Money value={pianoStairsPerFlight} /> per flight, the same as a move.
          </p>
          <TableShell>
            <thead>
              <tr>
                <th className={th}>Disposal</th>
                <th className={th}>From</th>
              </tr>
            </thead>
            <tbody>
              {pianoDumpRows.map((row) => (
                <tr key={row.label}>
                  <td className={td}>{row.label}</td>
                  <td className={td}>
                    <Money value={row.from} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <p className="mt-4 text-sm leading-relaxed text-brand-purple/70">
            More detail on how we handle them is on our{" "}
            <Link href="/piano-movers" className="font-semibold text-brand-purple underline">
              piano movers page
            </Link>
            .
          </p>
        </section>

        <section className="mt-12">
          <SectionHeading id="hamilton">Hamilton and Waikato rates</SectionHeading>
          <p className="mt-3 text-sm leading-relaxed text-brand-purple/85">
            One flat hourly rate and one flat callout, every day of the week. A job that leaves
            the Waikato is priced as out of town, on the tiers below.
          </p>
          <TableShell>
            <thead>
              <tr>
                <th className={th}>Day</th>
                <th className={th}>2 movers + truck</th>
                <th className={th}>3 movers + truck</th>
              </tr>
            </thead>
            <tbody>
              {hamiltonDayRates.map((row) => (
                <tr key={row.label}>
                  <td className={td}>
                    {row.label}
                    {row.cheapest && (
                      <span className="ml-2 rounded-full bg-brand-yellow/25 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-brand-purple">
                        Cheapest
                      </span>
                    )}
                  </td>
                  <td className={td}>
                    <Money value={row.twoMovers} />
                  </td>
                  <td className={td}>
                    <Money value={row.threeMovers} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <p className="mt-4 text-sm leading-relaxed text-brand-purple/85">
            One callout fee applies per job: <Money value={hamiltonCallout.twoMovers} /> for a
            two-mover crew and <Money value={hamiltonCallout.threeMovers} /> for three.
          </p>
        </section>

        <section className="mt-12">
          <SectionHeading id="outer-auckland">Outer Auckland and Hamilton</SectionHeading>
          <p className="mt-3 text-sm leading-relaxed text-brand-purple/85">
            Flat hourly with no cheap day, because the travel is the same whatever day you move.
            This is the rate for a job that leaves town, from either base, and it is dearer than a
            move inside Auckland or inside Hamilton.
          </p>
          <TableShell>
            <thead>
              <tr>
                <th className={th}>Tier</th>
                <th className={th}>2 movers</th>
                <th className={th}>3 movers</th>
                <th className={th}>Callout</th>
              </tr>
            </thead>
            <tbody>
              {outerTiers.map((row) => (
                <tr key={row.label}>
                  <td className={td}>{row.label}</td>
                  <td className={td}>
                    <Money value={row.twoMovers} />
                  </td>
                  <td className={td}>
                    <Money value={row.threeMovers} />
                  </td>
                  <td className={td}>
                    <Money value={row.callout} />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <dl className="mt-4 space-y-2 text-sm leading-relaxed text-brand-purple/85">
            {outerTiers.map((row) => (
              <div key={row.label}>
                <dt className="inline font-semibold text-brand-purple">{row.label} — </dt>
                <dd className="inline">{row.suburbs}.</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-12">
          <SectionHeading id="what-changes">What changes the price</SectionHeading>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-brand-purple/85">
            <li>
              <strong className="text-brand-purple">How much you have.</strong> More to move means more
              hours, and past a certain volume a third mover is faster and cheaper than two working late.
            </li>
            <li>
              <strong className="text-brand-purple">Access at both ends.</strong> Stairs, long carries
              and tight parking are not surcharged — they simply take longer, and the hours show it.
            </li>
            <li>
              <strong className="text-brand-purple">Where you are.</strong> Outer Auckland carries
              its own rates, listed above. Everywhere else the callout is the same flat fee.
            </li>
            <li>
              <strong className="text-brand-purple">How ready you are.</strong> Boxes packed, sealed and
              labelled before the truck arrives is the cheapest hour you will ever save.
            </li>
          </ul>
        </section>

        <section className="mt-12">
          <SectionHeading id="faq">Pricing questions</SectionHeading>
          <dl className="mt-5 space-y-5">
            {faqs.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-brand-purple/15 bg-white p-6 shadow-sm"
              >
                <dt className="font-heading text-lg text-brand-purple">{item.q}</dt>
                <dd className="mt-3 text-sm leading-relaxed text-brand-purple/85">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-12">
          <SectionHeading id="fine-print">The fine print</SectionHeading>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-brand-purple/80">
            <li>
              Every job is quoted individually, and we reserve the right to price a specific job at a
              different rate from the ones published here. Difficult access, high-risk items or short
              notice can carry a higher rate. Your rate is always given up front, and the rate on your
              quote is the rate that applies.
            </li>
            <li>
              Rates on this page are reviewed from time to time and may change without notice. A
              written quote holds for 14 days.
            </li>
            <li>
              Estimates are based on what you tell us about the home and access. If the job on the day
              is materially different from what we were told, the hours will reflect the actual job,
              and the price cap promise may not apply.
            </li>
            <li>
              The price cap covers the moving crew&rsquo;s working time, not packing, materials or time spent waiting. The most
              common reason a move waits is a <strong>settlement delay</strong> &mdash; settlement not
              confirming, funds not cleared, or keys not released. Settlement sits between you, your
              lawyer and the other party, so that time is charged at the rate on your quote and does
              not count towards the two hours. The same applies if a lift or access is unavailable,
              the home is not ready to load, what we were told at quote time turns out to be wrong,
              or the job changes after we quote it. The cap is there so that our own underestimate is
              our problem rather than yours; it is not cover for a delay neither of us caused. Full
              wording, including every exclusion, is in the Price cap promise clause of our{" "}
              <Link
                href="/policies"
                className="font-semibold text-brand-purple underline"
              >
                moving terms
              </Link>
              .
            </li>
          </ul>
        </section>

        <section className="mt-12 rounded-2xl border border-brand-purple/15 bg-brand-canvas p-6 sm:p-8">
          <h2 className="font-heading text-xl text-brand-purple">Want the number for your move?</h2>
          <p className="mt-3 text-sm leading-relaxed text-brand-purple/85">
            These rates are the starting point. Tell us the two addresses, the date and roughly what you
            have, and we will put the actual figure in writing before you commit to anything.
          </p>
          <Link
            href="/book"
            className="mt-5 inline-flex rounded-full bg-brand-purple px-6 py-3 text-sm font-semibold text-white"
          >
            Get a free quote
          </Link>
        </section>
      </SectionReveal>
    </div>
  );
}
