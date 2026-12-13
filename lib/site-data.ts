import { serviceBlurbs, serviceWhyChooseCopy } from "./legacy-site-content";

export const jobTypes = [
  "Piano Move",
  "Home Move",
  "Office Move",
  "Commercial Move",
  "Packing",
  "Hard to Shift",
  "Cleaning",
] as const;

export type JobType = (typeof jobTypes)[number];

export const phoneNumber = "0212282728";
export const phoneDisplay = "(021) 228 2728";

export const services = [
  {
    slug: "furniture-movers",
    title: serviceBlurbs["furniture-movers"].title,
    description: serviceBlurbs["furniture-movers"].excerpt,
    defaultJobType: "Home Move" as const,
    includedBullets: [
      "Single-item moves, part-loads, and full household furniture removals",
      "Heavy and awkward pieces: spa pools, safes, pool tables, marble tops",
      "Disassembly and reassembly of beds, tables, and modular furniture",
      "Blankets, shrink wrap or mattress covers included, not charged as an extra",
    ],
    whyChooseCopy: serviceWhyChooseCopy["furniture-movers"],
    relatedSlugs: ["house-moving", "hard-to-shift", "packing-services"],
  },
  {
    slug: "house-moving",
    title: serviceBlurbs["house-moving"].title,
    description: serviceBlurbs["house-moving"].excerpt,
    defaultJobType: "Home Move" as const,
    includedBullets: [
      "Residential moving for houses, apartments, and townhouses",
      "Local and long-distance moves across New Zealand",
      "Furniture removals, professional packing, storage solutions, secure transportation, and timely delivery",
      "Professional packing and unpacking support",
      "Furniture disassembly and reassembly",
      "Secure storage solutions when needed",
    ],
    whyChooseCopy: serviceWhyChooseCopy["house-moving"],
    relatedSlugs: [
      "packing-services",
      "piano-movers",
      "office-moving",
      "hard-to-shift",
      "loading-unloading",
      "commercial-moving",
    ],
  },
  {
    slug: "office-moving",
    title: serviceBlurbs["office-moving"].title,
    description: serviceBlurbs["office-moving"].excerpt,
    defaultJobType: "Office Move" as const,
    includedBullets: [
      "Office furniture moved and rebuilt: workstations, task chairs, filing, compactus, and boardroom tables",
      "IT equipment and fragile items handled with care",
      "After-hours and weekend moves to reduce downtime",
      "Lift access, loading zones, and building rules planned in advance",
    ],
    whyChooseCopy: serviceWhyChooseCopy["office-moving"],
    relatedSlugs: ["commercial-moving", "packing-services", "loading-unloading", "house-moving"],
  },
  {
    slug: "piano-movers",
    title: serviceBlurbs["piano-movers"].title,
    description: serviceBlurbs["piano-movers"].excerpt,
    defaultJobType: "Piano Move" as const,
    includedBullets: [
      "Piano skids, skid boards, dollies, straps, and protective coverings",
      "Shrink wrap and padded covers for damage-free Auckland transport",
      "Upright, baby grand, grand, and digital pianos",
      "Custom crating for grand and international moves",
      "Short-term and long-term piano storage",
      "Minimum three trained movers on standard piano jobs",
      "Specialist transport insurance options on request",
    ],
    whyChooseCopy: serviceWhyChooseCopy["piano-movers"],
    relatedSlugs: ["house-moving", "packing-services", "hard-to-shift"],
  },
  {
    slug: "commercial-moving",
    title: serviceBlurbs["commercial-moving"].title,
    description: serviceBlurbs["commercial-moving"].excerpt,
    defaultJobType: "Commercial Move" as const,
    includedBullets: [
      "Cabinetry and fit outs",
      "Office relocations, staging, and tenant moves",
      "Printer, vending machine, and specialist equipment deliveries",
      "Trained crews with the right gear, careful handling, and clear timelines",
    ],
    whyChooseCopy: serviceWhyChooseCopy["commercial-moving"],
    relatedSlugs: ["office-moving", "loading-unloading", "packing-services", "house-moving"],
  },
  {
    slug: "packing-services",
    title: serviceBlurbs["packing-services"].title,
    description: serviceBlurbs["packing-services"].excerpt,
    defaultJobType: "Packing" as const,
    includedBullets: [
      "Professional packing service with quality packing materials and moving blankets",
      "Packing and unpacking assistance",
      "Furniture disassembly and reassembly support",
      "Access to storage facilities for short-term and long-term needs",
    ],
    whyChooseCopy: serviceWhyChooseCopy["packing-services"],
    relatedSlugs: ["house-moving", "commercial-moving", "piano-movers"],
  },
  {
    slug: "hard-to-shift",
    title: serviceBlurbs["hard-to-shift"].title,
    description: serviceBlurbs["hard-to-shift"].excerpt,
    defaultJobType: "Hard to Shift" as const,
    includedBullets: [
      "Fragile and bulky furniture with packing materials and moving blankets to protect in transit",
      "Spa pools, bathtubs, saunas and other difficult items",
      "Specialist equipment and safe moving techniques",
      "Careful planning for stairs, tight access points and tricky pathways",
    ],
    whyChooseCopy: serviceWhyChooseCopy["hard-to-shift"],
    relatedSlugs: ["house-moving", "loading-unloading", "packing-services"],
  },
  {
    slug: "cleaning-services",
    title: serviceBlurbs["cleaning-services"].title,
    description: serviceBlurbs["cleaning-services"].excerpt,
    defaultJobType: "Cleaning" as const,
    includedBullets: [
      "Tenancy, settlement, and post-construction cleans across Auckland, Hamilton, and the Waikato",
      "Fixed prices by bedrooms and bathrooms on our quote form",
      "Property spotless and fully ready for inspection",
      "Smooth and hassle-free handover process",
      "Scheduling aligned with your move-out date",
    ],
    whyChooseCopy: serviceWhyChooseCopy["cleaning-services"],
    relatedSlugs: ["house-moving", "packing-services", "hard-to-shift"],
  },
  {
    slug: "international-moving",
    title: serviceBlurbs["international-moving"].title,
    description: serviceBlurbs["international-moving"].excerpt,
    defaultJobType: "Home Move" as const,
    includedBullets: [
      "North Island, South Island and international destinations",
      "Careful planning and packaging coordination",
      "Clear communication around timing and logistics",
      "Reliable handling for furniture and delicate items",
    ],
    whyChooseCopy: serviceWhyChooseCopy["international-moving"],
    relatedSlugs: ["packing-services", "house-moving"],
  },
  {
    slug: "loading-unloading",
    title: serviceBlurbs["loading-unloading"].title,
    description: serviceBlurbs["loading-unloading"].excerpt,
    defaultJobType: "Home Move" as const,
    includedBullets: [
      "Movers for hire for transportation and heavy lifting",
      "Loading and unloading trucks, containers and storage",
      "Careful handling for furniture and boxed items",
      "Services adapted to suit your needs",
    ],
    whyChooseCopy: serviceWhyChooseCopy["loading-unloading"],
    relatedSlugs: ["house-moving", "commercial-moving", "hard-to-shift"],
  },
  {
    slug: "winz-quotes",
    title: serviceBlurbs["winz-quotes"].title,
    description: serviceBlurbs["winz-quotes"].excerpt,
    defaultJobType: "Home Move" as const,
    includedBullets: [
      "Written itemised quote for a Moving Costs Grant application",
      "Clear scope and prompt follow-up",
      "Simple communication so you get the details you need",
    ],
    whyChooseCopy: serviceWhyChooseCopy["winz-quotes"],
    relatedSlugs: ["house-moving", "cleaning-services", "packing-services"],
  },
] as const;

export const pianoServices = [
  {
    slug: "grand-piano",
    title: "Grand Piano Moving",
    defaultJobType: "Piano Move" as const,
    includedBullets: [
      "Specialist preparation for grand pianos (including legs/pedals/lid handling)",
      "Protective padding, tape and secure straps",
      "Safe transport with careful care for delicate instrument components",
      "Timing updates and expert placement",
    ],
    whyChooseCopy:
      "Grand pianos require extra precision. We use proven techniques and the right tools to protect your instrument from pickup to final placement.",
    relatedSlugs: ["upright-piano", "piano-storage", "international-piano", "piano-movers"],
  },
  {
    slug: "upright-piano",
    title: "Upright Piano Moving",
    defaultJobType: "Piano Move" as const,
    includedBullets: [
      "Careful handling for upright pianos through tight access and stairs",
      "Custom dollies, padding tape and secure straps to reduce risk",
      "Protective moving materials for safe transit",
      "Experienced team with clear communication",
    ],
    whyChooseCopy:
      "Upright pianos can be awkward to move. We plan the route, protect the instrument, and handle the job with the care it deserves.",
    relatedSlugs: ["grand-piano", "piano-storage", "piano-movers"],
  },
  {
    slug: "international-piano",
    title: "International Piano Shipping",
    defaultJobType: "Piano Move" as const,
    includedBullets: [
      "Overseas piano shipping guidance and specialist coordination",
      "Protective packing and careful instrument handling",
      "Clear communication around timing and logistics",
      "Support for safe and reliable delivery",
    ],
    whyChooseCopy:
      "International piano shipping is high-stakes. We focus on careful prep, clear communication, and specialist handling that protects your instrument across the journey.",
    relatedSlugs: ["grand-piano", "upright-piano", "piano-storage", "piano-movers"],
  },
  {
    slug: "piano-storage",
    title: "Piano Storage",
    defaultJobType: "Piano Move" as const,
    includedBullets: [
      "Safe piano storage planning",
      "Protective handling during pickup and storage transitions",
      "Careful coordination so your piano is ready when you are",
      "Expert team with experience moving pianos into storage solutions",
    ],
    whyChooseCopy:
      "When timing changes, storage can save your move. We help you store your piano safely with expert handling before the next step.",
    relatedSlugs: ["grand-piano", "upright-piano", "piano-tuning", "piano-movers"],
  },
  {
    slug: "piano-tuning",
    title: "Piano tuning",
    defaultJobType: "Piano Move" as const,
    includedBullets: [
      "Standard tuning for upright and grand pianos",
      "Pitch correction when the piano has slipped between services",
      "Advice on humidity, heating, and how often to book",
      "Coordination with piano moves when you need both services",
    ],
    whyChooseCopy:
      "Regular tuning keeps your piano sounding its best and helps catch small problems before they become expensive repairs.",
    relatedSlugs: ["piano-movers", "grand-piano", "upright-piano", "piano-storage"],
  },
] as const;

/** Slugs match WordPress paths on specialistmovers.co.nz for SEO continuity. */
export const blogPosts = [
  {
    slug: "the-ultimate-guide-to-house-moving-in-auckland",
    title: "The Ultimate Guide to Moving Home in Auckland",
    seoTitle: "Moving Home Guide Auckland | Specialist Movers",
    publishedDate: "2026-04-22",
    excerpt:
      "Moving house in Auckland? Straight talk on dates, packing, movers, and local tips. Plan your move with less stress and clearer costs.",
  },
  {
    slug: "diy-packing-vs-professional-packing-services",
    title: "DIY Packing vs Professional Packers: What Each Really Costs",
    seoTitle: "DIY vs Professional Packing Auckland: Real Prices | Specialist Movers",
    publishedDate: "2026-08-03",
    excerpt:
      "What packing your own house really costs against paying packers, with our actual Auckland prices by bedroom count, and the split most people end up choosing.",
  },
  {
    slug: "how-much-do-movers-cost-in-auckland",
    title: "What Movers Charge in Auckland and What Pushes the Bill Up",
    seoTitle: "Moving Costs Auckland 2026: Real Prices | Specialist Movers",
    publishedDate: "2026-07-20",
    excerpt:
      "Actual Auckland moving costs from a company that does this daily: hourly rates, callout fees, worked examples by house size, and what pushes the price up.",
  },
  {
    slug: "office-move-auckland-planning-guide",
    title: "Planning an Office Move in Auckland: Timeline, Costs and What Everyone Forgets",
    seoTitle: "Office Move Auckland: Planning Guide & Costs | Specialist Movers",
    publishedDate: "2026-07-20",
    excerpt:
      "A realistic office relocation guide for Auckland businesses: the 6-week timeline, how commercial moves are priced, and the details that derail move day.",
  },
  {
    slug: "auckland-moving-day-checklist",
    title: "The Complete Auckland Moving-Day Checklist: 4 Weeks to Keys in Hand",
    seoTitle: "Auckland Moving Checklist | Specialist Movers",
    publishedDate: "2026-07-24",
    excerpt:
      "Exactly what to do 4 weeks out, 1 week out, the night before, and on moving day. Auckland-specific tips on rain, parking, lifts, and traffic.",
  },
  {
    slug: "moving-into-out-of-auckland-apartment",
    title: "Moving Into or Out of an Auckland Apartment: What You Need to Know",
    seoTitle: "Auckland Apartment Moving Guide | Specialist Movers",
    publishedDate: "2026-07-24",
    excerpt:
      "Body corporate rules, service lifts, loading zones and more. A plain-English guide to apartment moves in Auckland, from the team who does them every week.",
  },
  {
    slug: "balcony-fridge-delivery-st-heliers-auckland",
    title: "A Full-Size Fridge, a St Heliers Balcony and No Lift",
    seoTitle: "Balcony Fridge Move St Heliers | Specialist Movers",
    publishedDate: "2026-07-24",
    excerpt:
      "A 900mm-wide fridge, an 820mm balcony gap, one flight of stairs. Here is exactly how our two-person crew planned and completed this St Heliers job.",
  },
  {
    slug: "hoist-move-newmarket-how-we-did-it",
    title: "When the Stairs Are Not an Option: A Hoist Job in Newmarket",
    seoTitle: "Hoist Movers Auckland: A Real Job Story | Specialist Movers",
    publishedDate: "2026-07-30",
    excerpt:
      "A Newmarket commercial move needed a hoist to shift heavy items safely. Here is exactly how our four-person crew planned and executed it.",
  },
  {
    slug: "piano-and-couch-lift-to-balcony-freemans-bay-auckland",
    title: "How We Got a Piano and a Couch Up to a Freemans Bay Balcony",
    seoTitle: "Piano & Couch Balcony Lift, Freemans Bay | Specialist Movers",
    publishedDate: "2026-08-02",
    excerpt:
      "A Freemans Bay apartment job that needed a piano moved and a couch lifted to a balcony. Here's exactly how our crew planned and pulled it off.",
  },
  {
    slug: "how-to-choose-a-moving-company-auckland",
    title: "How to Choose a Moving Company in Auckland: the Exact Questions to Ask Before You Book",
    seoTitle: "How to Choose a Moving Company Auckland | Specialist Movers",
    publishedDate: "2026-07-30",
    excerpt:
      "Not all Auckland removalists are the same. Here are the exact questions to ask before you hand over your keys and your couch.",
  },
  {
    slug: "moving-house-with-kids-and-pets-nz",
    title: "Moving House with Kids and Pets: How to Keep the Day on Track",
    seoTitle: "Moving with Kids & Pets NZ | Specialist Movers",
    publishedDate: "2026-07-30",
    excerpt:
      "Practical advice for Auckland families moving house with children and pets. Plan the day, settle animals fast, and time your move around school zones.",
  },
  {
    slug: "downsizing-retirement-village-auckland",
    title: "Moving to a Retirement Village in Auckland: A Plain Guide to Downsizing",
    seoTitle: "Downsizing to a Retirement Village Auckland | Specialist Movers",
    publishedDate: "2026-08-02",
    excerpt:
      "Practical advice on sorting what comes with you, lining up settlement dates, bridging storage, and why a viewing makes retirement moves smoother in Auckland.",
  },
  {
    slug: "moving-in-winter-auckland",
    title: "Moving in Winter Auckland: Why July to September Might Be Your Best Option",
    seoTitle: "Winter Moving Auckland: Tips & Benefits | Specialist Movers",
    publishedDate: "2026-08-02",
    excerpt:
      "Thinking about moving in winter in Auckland? July to September has real advantages. Here's what to expect and how we keep your gear dry on rainy days.",
  },
  {
    slug: "how-much-does-it-cost-to-move-a-piano-in-auckland",
    title: "How Much Does It Cost to Move a Piano in Auckland? Real 2026 Numbers",
    seoTitle: "Piano Moving Cost Auckland: Real 2026 Prices | Specialist Movers",
    publishedDate: "2026-08-10",
    excerpt:
      "What moving a piano actually costs in Auckland, how movers charge for it, and the access details that change the number. Upright, grand and digital, with real rates.",
  },
  {
    slug: "how-much-does-it-cost-to-move-an-office-in-auckland",
    title: "Budgeting an Office Relocation in Auckland: Where the Money Goes",
    seoTitle: "Office Relocation Costs Auckland | Specialist Movers",
    publishedDate: "2026-08-10",
    excerpt:
      "Auckland office move costs by desk count, the three ways movers price commercial jobs, and the downtime cost that never appears on the invoice. With our real rates.",
  },
  {
    slug: "how-much-do-furniture-movers-cost-in-auckland",
    title: "Furniture Removals in Auckland: What You Are Paying For",
    seoTitle: "Furniture Removal Prices Auckland | Specialist Movers",
    publishedDate: "2026-08-10",
    excerpt:
      "What it costs to move a sofa, bed, fridge or a Trade Me pickup in Auckland, how long each item actually takes, and why moving several at once costs far less per item.",
  },
  {
    slug: "crane-lift-beach-haven-how-we-did-it",
    title: "Crane Lift in Beach Haven: How We Got the Furniture In",
    seoTitle: "Crane Lift Movers Auckland | Specialist Movers",
    publishedDate: "2026-08-16",
    excerpt:
      "No stairs wide enough, no hallway that works. Here is how our Auckland crane lift crew got a large piece into a Beach Haven home in August 2026.",
  },
  {
    slug: "moving-truck-hamilton",
    title: "Getting a Moving Truck in Hamilton: What the Job Actually Looks Like",
    seoTitle: "Moving Truck Hamilton | Specialist Movers",
    publishedDate: "2026-08-24",
    excerpt:
      "Need a moving truck in Hamilton? Here's what the job involves, how we quote it, and the mistakes people make before moving day in the Waikato.",
  },
  {
    slug: "what-professional-packers-do-auckland",
    title: "Inside a Day-Before Pack: What the Crew Does, Room by Room",
    seoTitle: "Professional Packers Auckland | Specialist Movers",
    publishedDate: "2026-08-24",
    excerpt:
      "Wondering what professional packers actually do? Here's how a day-before pack works room by room, what materials are used, and what you should handle yourself.",
  },
  {
    slug: "auckland-office-relocation-building-access-guide",
    title: "Before the Truck Arrives: Building Access, Lifts and Loading Docks in an Auckland Office Move",
    seoTitle: "Office Relocation Auckland: Access & Logistics Guide | Specialist Movers",
    publishedDate: "2026-08-27",
    excerpt:
      "A practical checklist for Auckland office managers on freight lifts, loading dock bookings, after-hours access and why sequencing makes or breaks a commercial move.",
  },
  {
    slug: "balcony-hoist-couch-freemans-bay",
    title: "Bringing a Couch Down Two Storeys in Freemans Bay",
    seoTitle: "Balcony Hoist Movers Auckland | Specialist Movers",
    publishedDate: "2026-08-30",
    excerpt:
      "A large couch, a second-floor balcony in Freemans Bay, and no clear path through the building. Here is how we planned and ran the hoist.",
  },
  {
    slug: "moving-furniture-from-new-zealand-to-australia",
    title: "Shipping Your Furniture to Australia: What Actually Happens and Who You Need",
    seoTitle: "Moving Furniture NZ to Australia | Specialist Movers",
    publishedDate: "2026-08-30",
    excerpt:
      "Thinking of shifting your furniture from Auckland to Sydney or Melbourne? Here's what the process really involves and who should be doing what.",
  },
  {
    slug: "business-relocation-auckland-no-lost-working-day",
    title: "Monday Morning Ready: How Auckland Businesses Relocate Without Losing a Working Day",
    seoTitle: "Business Relocation Auckland | Specialist Movers",
    publishedDate: "2026-08-30",
    excerpt:
      "A practical guide for Auckland operations leads. Cover IT sequencing, after-hours crews, and the decisions in the week before move day that protect Monday morning.",
  },
  {
    slug: "crane-lift-wairau-valley-third-fourth-floor-delivery",
    title: "A Crane, a Tight Street and a Wairau Valley Delivery",
    seoTitle: "Wairau Valley Crane Lift Move | Specialist Movers",
    publishedDate: "2026-09-06",
    excerpt:
      "A three-person crew, a crane, and a commercial load bound for the third and fourth floors. Here is exactly how we planned and ran it.",
  },
  {
    slug: "removalists-auckland",
    title: "What Auckland Removalists Actually Do (and How to Pick the Right One)",
    seoTitle: "Auckland Removalists | Specialist Movers",
    publishedDate: "2026-09-06",
    excerpt:
      "What removalists do in Auckland, how pricing works, what catches people out, and how to get a quote that covers the whole job. Plain advice, no fluff.",
  },
  {
    slug: "storage-between-houses-auckland-settlement-gap",
    title: "When Settlement Dates Don't Line Up: Storage and Two-Stage Moves in Auckland",
    seoTitle: "Storage Between Houses Auckland | Specialist Movers",
    publishedDate: "2026-09-06",
    excerpt:
      "Settlement dates rarely match perfectly in Auckland. Here's what to do with your furniture, how short-term storage works, and how a two-stage move is organised.",
  },
  {
    slug: "moving-office-furniture-auckland-workstations-desks-cabinets",
    title: "Office Furniture That Fights Back: A Practical Guide for Auckland Office Managers",
    seoTitle: "Moving Office Furniture in Auckland | Specialist Movers",
    publishedDate: "2026-09-13",
    excerpt:
      "Workstations, sit-stand desks, filing cabinets, boardroom tables. Here's what Auckland office managers need to know before moving day.",
  },
  {
    slug: "commercial-movers-waikato-hamilton-cambridge-te-awamutu",
    title: "Moving Your Waikato Business: What Changes When the Route Is Regional",
    seoTitle: "Commercial Movers Waikato & Hamilton | Specialist Movers",
    publishedDate: "2026-09-13",
    excerpt:
      "Cambridge, Te Awamutu, Hamilton, and beyond. Here's what a regional business move looks like and how to plan it without losing a working day.",
  },
  {
    slug: "what-happens-when-movers-pack-your-house",
    title: "Strangers in Your Wardrobe: What Packing Crews Actually Do",
    seoTitle: "What Movers Pack and How It Works | Specialist Movers",
    publishedDate: "2026-09-20",
    excerpt:
      "Do movers pack your clothes, books and kitchen? Here's exactly what a professional pack-out covers, what to prepare, and when it's worth hiring help.",
  },
  {
    slug: "downsizing-to-a-retirement-village-auckland",
    title: "Smaller Space, Big Decisions: Moving to an Auckland Retirement Village",
    seoTitle: "Retirement Village Movers Auckland | Specialist Movers",
    publishedDate: "2026-09-20",
    excerpt:
      "Moving to a retirement village is different from any move you've done before. Here's a calm, practical guide to getting it right in Auckland.",
  },
  {
    slug: "crane-lift-wairau-valley-third-fourth-floor",
    title: "Craning a Workshop Delivery to the Third and Fourth Floor",
    seoTitle: "Upper Floor Crane Delivery Auckland | Specialist Movers",
    publishedDate: "2026-09-22",
    excerpt:
      "A commercial crane lift in Wairau Valley: how our three-person crew planned and executed a third and fourth floor delivery when stairs were never an option.",
  },
  {
    slug: "two-tenancies-one-move-auckland-office-relocation-sequencing",
    title: "Two Tenancies, One Move: Sequencing an Auckland Office Relocation When the Dates Don't Cooperate",
    seoTitle: "Auckland Office Relocation Sequencing | Specialist Movers",
    publishedDate: "2026-09-23",
    excerpt:
      "Old lease ending before the new fit-out is ready? This guide walks Auckland office managers through the exact order of operations to protect uptime and budget.",
  },
  {
    slug: "office-move-costs-hamilton-waikato",
    title: "What Drives the Price of a Waikato Office Move",
    seoTitle: "Office Move Costs Hamilton & Waikato | Specialist Movers",
    publishedDate: "2026-09-22",
    excerpt:
      "No dollar figures, just plain facts. Here's what actually changes the price of a Hamilton or Waikato office move and what to have ready when you call.",
  },
  {
    slug: "couch-over-balcony-hobsonville",
    title: "Couch Over the Balcony: How a Hobsonville Hoist Job Comes Together",
    seoTitle: "Balcony Couch Hoist in Hobsonville | Specialist Movers",
    publishedDate: "2026-09-27",
    excerpt:
      "A Hobsonville couch couldn't come down the stairs. Here's how we planned the balcony hoist, what gear we used, and what to do if you have a similar problem.",
  },
  {
    slug: "sitewise-gold-commercial-moves-auckland-hamilton",
    title: "When the Loading Dock Says No: SiteWise Certification and Your Commercial Move",
    seoTitle: "SiteWise Gold & Office Moves Auckland | Specialist Movers",
    publishedDate: "2026-10-04",
    excerpt:
      "Managed sites and shared business parks can turn a commercial move sideways fast. Here is what SiteWise Gold certification means and how to check before move day.",
  },
  {
    slug: "it-equipment-office-move-auckland",
    title: "Your IT on Moving Day: Who Does What, and in What Order",
    seoTitle: "IT Equipment in an Office Move Auckland | Specialist Movers",
    publishedDate: "2026-10-04",
    excerpt:
      "Monitors, servers, workstations: who disconnects them, who moves them, and how to sequence your IT team so you're back online by Monday morning.",
  },
  {
    slug: "partial-floor-office-move-auckland",
    title: "Half the Floor, Half the Headache: Running a Partial Office Move in a Live Auckland Building",
    seoTitle: "Partial Office Move Auckland | Specialist Movers",
    publishedDate: "2026-10-11",
    excerpt:
      "Relocating one floor while the rest stays live? This guide covers sequencing, access windows and why after-hours work is often the only real option.",
  },
  {
    slug: "hamilton-office-move-october-november-q4-guide",
    title: "Q4 Office Moves in Hamilton and the Waikato: Booking Before the Calendar Closes",
    seoTitle: "Office Movers Hamilton: Q4 Timing Guide | Specialist Movers",
    publishedDate: "2026-10-11",
    excerpt:
      "October and November are the busiest months for commercial moves in Hamilton. Here's how to sequence yours before weekend slots fill and road works add time.",
  },
  {
    slug: "downsizing-waikato-retirement-village-move-guide",
    title: "When the Family Home No Longer Fits the Life: Downsizing in the Waikato",
    seoTitle: "Downsizing Movers Hamilton & Waikato | Specialist Movers",
    publishedDate: "2026-10-18",
    excerpt:
      "A plain guide for Hamilton, Cambridge and Waikato families planning a move into a retirement village or smaller home. What fits, what to keep and how to time it.",
  },
  {
    slug: "above-ground-floor-office-moves-auckland",
    title: "Floor Three, No Freight Lift: What Auckland Office Moves Above Street Level Actually Require",
    seoTitle: "Office Movers Auckland: Above Ground Floor Moves | Specialist Movers",
    publishedDate: "2026-10-18",
    excerpt:
      "Moving your Auckland office to an upper floor? This guide covers crew size, freight lift access, loading dock rules, hoists, and what to tell movers before you book.",
  },
  {
    slug: "removalist-auckland-what-the-job-actually-involves",
    title: "Calling a Removalist in Auckland: What the Job Involves and How to Get It Right",
    seoTitle: "Removalist Auckland | Specialist Movers",
    publishedDate: "2026-11-01",
    excerpt:
      "Searching for a removalist in Auckland? Here is what the job actually involves, how pricing works, how we quote, and what people get wrong before moving day.",
  },
  {
    slug: "hamilton-waikato-office-moves-november-january",
    title: "November Booked Out, January Half-Staffed: Moving Your Waikato Office Through the Worst Window of the Year",
    seoTitle: "Office Movers Hamilton | Waikato Business Moves | Specialist Movers",
    publishedDate: "2026-11-01",
    excerpt:
      "A practical sequencing guide for Hamilton and Waikato ops managers planning an office move between November and January, when every contractor is already spoken for.",
  },
  {
    slug: "downsizing-auckland-office-mid-lease",
    title: "Less Space, Live Business: Relocating to a Smaller Auckland Office Without the Chaos",
    seoTitle: "Auckland Office Downsizing Move | Specialist Movers",
    publishedDate: "2026-11-08",
    excerpt:
      "Relocating to a smaller Auckland tenancy mid-lease? This plain guide covers what fits, what goes, and how to move without shutting your business down.",
  },
  {
    slug: "signing-the-lease-is-the-easy-part-waikato-office-relocation-guide",
    title: "Signing the Lease Is the Easy Part: A Waikato Business Owner's Guide to What Comes Next",
    seoTitle: "Office Movers Hamilton: Planning Your Commercial Move | Specialist Movers",
    publishedDate: "2026-11-08",
    excerpt:
      "Signed a new lease in Hamilton or the wider Waikato? Here's the full picture of what a commercial move actually involves, from first planning call to Monday morning.",
  },
  {
    slug: "weekend-after-hours-or-staged-auckland-office-move",
    title: "Friday Night, Saturday Morning or Spread Across the Week: Picking the Right Move Window for Your Auckland Office",
    seoTitle: "Auckland Office Move Timing Guide | Specialist Movers",
    publishedDate: "2026-12-13",
    excerpt:
      "Weekend, after-hours or staged weekday move? This guide helps Auckland office managers protect Monday productivity and choose the right approach.",
  },
] as const;
