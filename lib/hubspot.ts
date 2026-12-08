const HUBSPOT_API_URL = "https://api.hubapi.com";
const PIPELINE_ID = "997404386";
const STAGE_NEW = "1526377150"; // "New" stage in pipeline 997404386
export const STAGE_CLOSED_WON = "1526377155"; // "Closed Won" stage in pipeline 997404386

const OWNER_TAINE = "78086404";
const OWNER_DANIELLE = "159727645";
const OWNER_RICHARD = "78086361";
const OWNER_MATTHEW = "168528041";

// Exported so callers (e.g. the chat bot) can force a specific owner.
export const HUBSPOT_OWNERS = {
  taine: OWNER_TAINE,
  danielle: OWNER_DANIELLE,
  richard: OWNER_RICHARD,
  matthew: OWNER_MATTHEW,
};

// The Auckland desk. Used only for deals that are NOT new leads (see below).
const OWNER_AUCKLAND_DESK = OWNER_TAINE;

// NEW LEADS ARE BORN UNOWNED (Richard 2026-12-08). Who gets a lead is decided
// in one place, on the mini PC (new_deals.py: round robin + owner cover), which
// stamps it within ~30 min. This site used to stamp a provisional owner first,
// and HubSpot emailed that person "assigned to you" for a lead that was then
// moved to someone else - Danielle got a notice for every lead while away.
// A site copy of the rule also goes stale: it cannot read owner_cover.json.
//
// ownerFor is for deals created PAST the New stage (a book-in with no prior
// deal lands Closed Won, where the mini PC never looks), so those still need
// an owner at birth: Hamilton to Danielle, everything else to the Auckland desk.
function ownerFor(params: {
  branch?: "auckland" | "hamilton" | "manual";
  sourcePage?: string;
  landingPage?: string;
  pickupAddress: string;
}): string {
  if (params.branch === "hamilton") return OWNER_DANIELLE;
  const page = params.sourcePage || params.landingPage || "";
  if (page.toLowerCase().includes("hamilton")) return OWNER_DANIELLE;
  if (/\bhamilton\b/i.test(params.pickupAddress)) return OWNER_DANIELLE;
  return OWNER_AUCKLAND_DESK;
}

// job_source is a dropdown — only these values are accepted by HubSpot.
// Service types without a matching option get no job_source.
function jobSourceFor(serviceType: string): string | null {
  const s = serviceType.toLowerCase();
  if (s.includes("piano")) return "website_piano";
  if (s.includes("office") || s.includes("commercial")) return "commercial_job";
  if (s.includes("house") || s.includes("home")) return "website_house_move";
  return null;
}

// dealtype is a dropdown: moversgeneral, moverspiano, cleaning (plus international).
function dealTypeFor(serviceType: string): string | null {
  const s = serviceType.toLowerCase();
  if (s.includes("piano")) return "moverspiano";
  if (s.includes("clean")) return "cleaning";
  if (
    s.includes("house") ||
    s.includes("home") ||
    s.includes("office") ||
    s.includes("commercial") ||
    s.includes("hard") ||
    s.includes("shift")
  ) {
    return "moversgeneral";
  }
  return null;
}

function getToken(): string {
  // Strip BOM and whitespace — a stray invisible character in the env var
  // makes the Authorization header invalid and every request fail.
  const token = process.env.HUBSPOT_ACCESS_TOKEN?.replace(/^\uFEFF/, "").trim();
  if (!token) throw new Error("HUBSPOT_ACCESS_TOKEN not set");
  return token;
}

async function hubspotFetch(path: string, opts: RequestInit = {}) {
  const res = await fetch(`${HUBSPOT_API_URL}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...opts.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error(`HubSpot API error ${res.status}: ${body}`);
    return null;
  }
  return res.json();
}

export async function findOrCreateContact(params: {
  name: string;
  /** Optional: chat leads sometimes only give an email. */
  phone?: string;
  email?: string;
}): Promise<string | null> {
  const [firstname, ...rest] = params.name.trim().split(/\s+/);
  const lastname = rest.join(" ") || "";

  // Try find by email first, then phone
  if (params.email) {
    const search = await hubspotFetch("/crm/v3/objects/contacts/search", {
      method: "POST",
      body: JSON.stringify({
        filterGroups: [
          { filters: [{ propertyName: "email", operator: "EQ", value: params.email }] },
        ],
        properties: ["phone", "firstname", "lastname"],
      }),
    });
    if (search?.results?.length > 0) {
      const existing = search.results[0];
      // Fold the fresh submission into the contact instead of returning it
      // untouched. Booking-form contacts were reaching the team with no phone
      // and no name because the contact pre-existed (email-only, created by
      // an earlier touch) and the newly typed details were dropped here —
      // e.g. contact 536854994619 / deal 343017670390 on 2026-08-18.
      const patch: Record<string, string> = {};
      if (params.phone?.trim()) patch.phone = params.phone.trim();
      if (firstname && !existing.properties?.firstname) {
        patch.firstname = firstname;
      }
      if (lastname && !existing.properties?.lastname) {
        patch.lastname = lastname;
      }
      if (Object.keys(patch).length) {
        await hubspotFetch(`/crm/v3/objects/contacts/${existing.id}`, {
          method: "PATCH",
          body: JSON.stringify({ properties: patch }),
        });
      }
      return existing.id;
    }
  }

  // Create new contact
  const properties: Record<string, string> = {
    firstname,
    lastname,
  };
  if (params.phone) properties.phone = params.phone;
  if (params.email) properties.email = params.email;

  const created = await hubspotFetch("/crm/v3/objects/contacts", {
    method: "POST",
    body: JSON.stringify({ properties }),
  });
  return created?.id ?? null;
}

export async function createHubSpotDeal(params: {
  name: string;
  /** Optional: a chat lead may leave an email instead of a number. One of
   *  phone or email is enough — never drop a lead for want of the other. */
  phone?: string;
  email?: string;
  serviceType: string;
  pickupAddress: string;
  dropoffAddress: string;
  preferredDate?: string;
  estimatedValue?: number;
  notes?: string;
  /** Bedroom count from the house/cleaning forms. */
  bedrooms?: number;
  /** Quote branch from the pricing engine — "manual" maps to out_of_town. */
  branch?: "auckland" | "hamilton" | "manual";
  /** Page path the form was submitted from, e.g. /hamilton/piano-movers. */
  sourcePage?: string;
  pickupAccess?: string;
  dropoffAccess?: string;
  addOns?: string[];
  /** Price window shown to the customer, e.g. "$2,450 to $2,890 incl GST". */
  quoteRange?: string;
  /** e.g. "Paid Search - Google Ads", "Organic Search - Google", "Direct". */
  trafficSource?: string;
  /** First page of the visit, with query string. */
  landingPage?: string;
  /** Extra attribution detail (campaign, gclid, referrer) for the note. */
  attributionNote?: string;
  /** Route-specific deal properties (must already exist in HubSpot). */
  extraProperties?: Record<string, string>;
  /** Where the lead came from — shown in the deal title and note so it is
   *  findable, e.g. "Chat Bot". Defaults to "Website Quote". */
  source?: string;
  /** Owner for a deal created past the New stage (a book-in), overriding the
   *  branch rule in ownerFor. Ignored for new leads, which are born unowned. */
  ownerId?: string;
  /** Deal stage id to create at. Defaults to "New"; book-ins pass
   *  STAGE_CLOSED_WON so a job booked in without a prior deal lands as won. */
  dealStage?: string;
}): Promise<{ dealId: string } | { error: string }> {
  try {
    const contactId = await findOrCreateContact({
      name: params.name,
      phone: params.phone,
      email: params.email,
    });

    const source = params.source?.trim() || "Website Quote";
    const fullName = params.name.trim();
    const dealName = `[${params.serviceType}] ${fullName} - ${source}`;

    const properties: Record<string, string> = {
      dealname: dealName,
      pipeline: PIPELINE_ID,
      dealstage: params.dealStage || STAGE_NEW,
      pick_up_deal: params.pickupAddress,
      drop_off_deal: params.dropoffAddress,
    };
    // New leads carry no owner - the mini PC allocates them (see ownerFor).
    const isNewLead = (params.dealStage || STAGE_NEW) === STAGE_NEW;
    const owner = isNewLead ? "" : params.ownerId || ownerFor(params);
    if (owner) properties.hubspot_owner_id = owner;
    const jobSource = jobSourceFor(params.serviceType);
    if (jobSource) properties.job_source = jobSource;
    const dealType = dealTypeFor(params.serviceType);
    if (dealType) properties.dealtype = dealType;
    if (params.preferredDate) {
      properties.deal_preferred_date = params.preferredDate;
    }
    if (params.estimatedValue) {
      properties.amount = String(params.estimatedValue);
    }
    if (params.bedrooms) {
      properties.number_bedrooms = String(params.bedrooms);
    }
    if (params.branch) {
      properties.branch =
        params.branch === "manual" ? "out_of_town" : params.branch;
    }
    if (params.sourcePage) {
      properties.website_source_page = params.sourcePage;
    }
    if (params.pickupAccess) {
      properties.pickup_access = params.pickupAccess;
    }
    if (params.dropoffAccess) {
      properties.drop_off_access = params.dropoffAccess;
    }
    if (params.addOns?.length) {
      properties.website_add_ons = params.addOns.join(", ");
    }
    if (params.quoteRange) {
      properties.website_quote_range = params.quoteRange;
    }
    if (params.trafficSource) {
      properties.website_traffic_source = params.trafficSource;
    }
    if (params.landingPage) {
      properties.website_landing_page = params.landingPage.slice(0, 500);
    }
    if (params.extraProperties) {
      Object.assign(properties, params.extraProperties);
    }

    let deal = await hubspotFetch("/crm/v3/objects/deals", {
      method: "POST",
      body: JSON.stringify({ properties }),
    });

    // An unowned deal beats a lost lead — if the create failed with an
    // owner set, retry once without it.
    if (!deal?.id && properties.hubspot_owner_id) {
      console.error(
        "Deal create failed with hubspot_owner_id set — retrying without owner",
      );
      delete properties.hubspot_owner_id;
      deal = await hubspotFetch("/crm/v3/objects/deals", {
        method: "POST",
        body: JSON.stringify({ properties }),
      });
    }

    if (!deal?.id) return { error: "Failed to create deal" };

    // Associate contact with deal
    if (contactId) {
      await hubspotFetch(
        `/crm/v3/objects/deals/${deal.id}/associations/contacts/${contactId}/3`,
        { method: "PUT" },
      );
    }

    // Add automation note. The note ALWAYS carries the contact details as
    // typed: the contact create above is best-effort, and when it fails the
    // deal is born with no associated contact — deal 342495418044 (2026-08-16,
    // a paid-ads lead) lost its phone number entirely that way. The note is
    // the backstop record.
    const contactLine = [
      `Contact: ${fullName}`,
      params.phone?.trim() ? `Phone: ${params.phone.trim()}` : "",
      params.email?.trim() ? `Email: ${params.email.trim()}` : "",
      contactId ? "" : "(HubSpot contact could not be created/associated)",
    ]
      .filter(Boolean)
      .join(" | ");
    {
      const detail = params.notes ? `${contactLine}\n\n${params.notes}` : contactLine;
      const noteBody = params.attributionNote
        ? `${detail}\n\nAttribution:\n${params.attributionNote}`
        : detail;
      await hubspotFetch("/crm/v3/objects/notes", {
        method: "POST",
        body: JSON.stringify({
          properties: {
            hs_note_body: `[AUTOMATION] ${source}\n${noteBody}`,
            hs_timestamp: new Date().toISOString(),
          },
          associations: [
            {
              to: { id: deal.id },
              types: [
                { associationCategory: "HUBSPOT_DEFINED", associationTypeId: 214 },
              ],
            },
          ],
        }),
      });
    }

    return { dealId: deal.id };
  } catch (err) {
    console.error("HubSpot deal creation failed:", err);
    return { error: String(err) };
  }
}

/** Re-own an existing deal — used when the booking form says who the customer
 *  has been dealing with. That answer is ground truth for whose sale it is, so
 *  it overrides the branch-routed owner. */
export async function setDealOwner(dealId: string, ownerId: string): Promise<boolean> {
  const r = await hubspotFetch(`/crm/v3/objects/deals/${dealId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties: { hubspot_owner_id: ownerId } }),
  });
  return Boolean(r?.id);
}

/** Move an existing deal to a given stage (e.g. Closed Won). */
export async function setDealStage(dealId: string, stage: string): Promise<boolean> {
  const r = await hubspotFetch(`/crm/v3/objects/deals/${dealId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties: { dealstage: stage } }),
  });
  return Boolean(r?.id);
}

/** Find an existing deal for a contact by email. Returns the first associated
 *  deal id, or null if the contact/deal isn't found. Used by the book-in flow
 *  to decide whether to create a fresh Closed Won deal. */
export async function findDealIdByEmail(email: string): Promise<string | null> {
  const clean = email.trim();
  if (!clean) return null;
  try {
    const search = await hubspotFetch("/crm/v3/objects/contacts/search", {
      method: "POST",
      body: JSON.stringify({
        filterGroups: [
          { filters: [{ propertyName: "email", operator: "EQ", value: clean }] },
        ],
        properties: ["email"],
        limit: 1,
      }),
    });
    const contactId = search?.results?.[0]?.id;
    if (!contactId) return null;
    const assoc = await hubspotFetch(
      `/crm/v3/objects/contacts/${contactId}/associations/deals`,
    );
    const dealId = assoc?.results?.[0]?.toObjectId || assoc?.results?.[0]?.id;
    return dealId ? String(dealId) : null;
  } catch (err) {
    console.error("findDealIdByEmail failed:", err);
    return null;
  }
}

