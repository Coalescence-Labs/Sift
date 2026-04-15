import type { Listing } from "@sift/core";

const NEIGHBORHOODS = [
  "Mission",
  "Noe Valley",
  "SoMa",
  "Pacific Heights",
  "Inner Sunset",
  "Richmond",
  "Marina",
  "Hayes Valley",
  "Dogpatch",
  "Potrero Hill",
  "Nob Hill",
  "Russian Hill",
  "West Portal",
  "North Beach",
  "Financial District",
  "Bernal Heights",
  "Outer Sunset",
  "Castro",
] as const;

function listedAtIso(seed: number): string {
  const day = 1 + (seed % 28);
  return `2026-04-${String(day).padStart(2, "0")}T12:00:00Z`;
}

/** Stable pseudo-coordinates in the SF peninsula for distance sorting and future map use. */
export function mockCoordinatesForListingId(id: string): { latitude: number; longitude: number } {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }
  const latitude = 37.7 + (hash % 1200) / 10000;
  const longitude = -122.52 + ((hash >> 11) % 2000) / 10000;
  return { latitude: Number(latitude.toFixed(6)), longitude: Number(longitude.toFixed(6)) };
}

const TITLE_ADJECTIVES = [
  "Sunlit",
  "Bright",
  "Quiet",
  "Airy",
  "Garden-level",
  "Top-floor",
  "Corner",
  "South-facing",
  "Updated",
  "Classic",
] as const;

const TITLE_TYPES = ["Loft", "Flat", "Studio", "Condo", "Apartment", "Townhome", "TIC", "Rowhome"] as const;

const TITLE_TAILS = [
  "with Skyline Views",
  "with Bay Windows",
  "near Dolores Park",
  "Walk to BART",
  "on a Quiet Block",
  "with Private Deck",
  "and Garage Parking",
  "with In-Unit Laundry",
  "with Updated Kitchen",
  "overlooking the Bay",
] as const;

/** Reads like a real listing line — neighborhood comes from mock data (e.g. SoMa). */
function mockStreetAddress(n: number): string {
  const streets = [
    "Valencia St",
    "Mission St",
    "Market St",
    "Geary Blvd",
    "Irving St",
    "Divisadero St",
    "Van Ness Ave",
  ] as const;
  const num = 200 + ((n * 97) % 2700);
  const zip = 94102 + (n % 28);
  const street = streets[n % streets.length];
  return `${num} ${street}, San Francisco, CA ${zip}`;
}

function naturalListingTitle(n: number, neighborhood: string): string {
  const adj = TITLE_ADJECTIVES[n % TITLE_ADJECTIVES.length];
  const typ = TITLE_TYPES[(n + 2) % TITLE_TYPES.length];
  const tail = TITLE_TAILS[(n * 7) % TITLE_TAILS.length];
  const partsByMode: Record<number, string[]> = {
    0: [adj, neighborhood, typ, tail],
    1: [neighborhood, typ, tail],
    2: [adj, neighborhood, typ],
    3: [neighborhood, adj, typ, tail],
  };
  const parts = partsByMode[n % 4] ?? partsByMode[0];
  return parts.filter(Boolean).join(" ").replace(/\s+/g, " ");
}

function defaultGeneratedListing(n: number): Listing {
  const id = `sf-${String(n).padStart(3, "0")}`;
  const neighborhood = NEIGHBORHOODS[(n - 4) % NEIGHBORHOODS.length];
  const laundryCycle = ["in_unit", "on_site", "none"] as const;
  const lightCycle = ["low", "medium", "high"] as const;
  const floors = ["hardwood", "tile", "carpet", "vinyl", "bamboo", "stone"] as const;

  return {
    id,
    source: "mock-open-data",
    title: naturalListingTitle(n, neighborhood),
    neighborhood,
    address: mockStreetAddress(n),
    price: Math.floor(1650 + ((n * 173) % 3600)),
    bedrooms: 1 + (n % 4),
    bathrooms: [1, 1.5, 2, 2.5, 3][n % 5],
    sqft: Math.floor(520 + ((n * 211) % 2600)),
    laundryOption: laundryCycle[n % 3],
    flooringType: floors[n % floors.length],
    lightingLevel: lightCycle[n % 3],
    imageUrls: [],
    listedAt: listedAtIso(n),
    url: `https://example.com/listings/${id}`,
    score: Math.min(1, Math.max(0, Number((0.42 + (n % 11) / 25).toFixed(3)))),
    ...mockCoordinatesForListingId(id),
  };
}

function additionalMockListings(): Listing[] {
  const out: Listing[] = [];

  for (let n = 4; n <= 53; n += 1) {
    const base = defaultGeneratedListing(n);

    switch (n) {
      case 4:
        out.push({
          ...base,
          title: `Efficient ${base.neighborhood} Studio Near Transit`,
          bedrooms: 0,
          bathrooms: 1,
          price: 1195,
          sqft: 235,
          laundryOption: "none",
          lightingLevel: "low",
          score: 0.41,
        });
        break;
      case 5: {
        const { sqft: _omitSqft, ...rest } = base;
        out.push({
          ...rest,
          title: `Updated ${rest.neighborhood} Two-Bedroom with Parking`,
          price: 2450,
          score: 0.52,
        });
        break;
      }
      case 6: {
        const { laundryOption: _l, flooringType: _f, lightingLevel: _i, ...sparse } = base;
        out.push({
          ...sparse,
          title: `Charming ${sparse.neighborhood} Walk-Up on a Tree-Lined Street`,
          price: 2100,
          score: 0.48,
        });
        break;
      }
      case 7:
        out.push({
          ...base,
          title: `Garden-Level ${base.neighborhood} Apartment with Patio`,
          imageUrls: [],
          score: 0.39,
        });
        break;
      case 8:
        out.push({
          ...base,
          title: `${base.neighborhood} Rear Cottage with Separate Entrance`,
          score: 0,
          price: 2750,
        });
        break;
      case 9:
        out.push({
          ...base,
          title: `Premium ${base.neighborhood} Corner Unit with Panoramic Light`,
          score: 1,
          price: 3200,
        });
        break;
      case 10:
        out.push({
          ...base,
          title: `Sunny ${base.neighborhood} Room in a Shared Victorian`,
          bedrooms: 1,
          bathrooms: 0,
          laundryOption: "on_site",
          score: 0.33,
        });
        break;
      case 11:
        out.push({
          ...base,
          title: `Short-Term ${base.neighborhood} Sublet — Utilities Negotiable`,
          price: 1,
          bedrooms: 0,
          sqft: 120,
          score: 0.12,
        });
        break;
      case 12:
        out.push({
          ...base,
          title: `Full-Floor ${base.neighborhood} Penthouse with Private Terrace`,
          price: 52000,
          bedrooms: 4,
          bathrooms: 4,
          sqft: 4200,
          laundryOption: "in_unit",
          lightingLevel: "high",
          score: 0.88,
        });
        break;
      case 13:
        out.push({
          ...base,
          title: `Spacious ${base.neighborhood} Multi-Generational Home with Yard`,
          bedrooms: 6,
          bathrooms: 4,
          sqft: 3100,
          price: 8900,
          score: 0.72,
        });
        break;
      case 14:
        out.push({
          ...base,
          title: `Cozy ${base.neighborhood} Starter Studio by the Park`,
          sqft: 200,
          price: 1800,
          bedrooms: 1,
          bathrooms: 1,
        });
        break;
      case 15:
        out.push({
          ...base,
          title: `Grand ${base.neighborhood} Edwardian with Formal Rooms and Garden`,
          sqft: 5000,
          price: 12000,
          bedrooms: 5,
          bathrooms: 3,
        });
        break;
      case 16:
        out.push({
          ...base,
          title: `${base.neighborhood} Classic Six with Formal Dining, Original Moldings, Butler Pantry, Two Full Baths, In-Unit Laundry, and Deeded Storage on a Landmark Block Steps from Shops`,
          price: 6200,
          score: 0.61,
        });
        break;
      case 17:
        out.push({
          ...base,
          title: `${base.neighborhood} Two-Bedroom Cottage with Powder Room`,
          bedrooms: 2,
          bathrooms: 0.5,
          sqft: 780,
        });
        break;
      case 18:
        out.push({
          ...base,
          title: `Industrial ${base.neighborhood} Loft with Open Plan`,
          flooringType: "",
          laundryOption: "in_unit",
        });
        break;
      case 19:
        out.push({
          ...base,
          title: `Bright ${base.neighborhood} Micro-Studio Walk to Transit`,
          price: 1000,
          bedrooms: 0,
          bathrooms: 1,
          sqft: 380,
          laundryOption: "none",
          lightingLevel: "low",
        });
        break;
      case 20:
        out.push({
          ...base,
          title: `${base.neighborhood} Three-Bedroom Townhome with Office Nook`,
          price: 10000,
          bedrooms: 3,
          bathrooms: 2,
          sqft: 1650,
        });
        break;
      case 21:
        out.push({
          ...base,
          title: "Hayes Valley Flat Steps from Café Row",
          neighborhood: "Hayes Valley",
          price: 3400,
          score: 0.57,
        });
        break;
      case 22:
        out.push({
          ...base,
          title: `Streamlined ${base.neighborhood} Studio with City Lights`,
          imageUrls: [],
          price: 2980,
        });
        break;
      case 23:
        out.push({
          ...base,
          title: `${base.neighborhood} Split-Level Three-Bedroom with Family Room`,
          bedrooms: 3,
          bathrooms: 3.5,
          sqft: 1480,
        });
        break;
      case 24:
        out.push({
          ...base,
          title: `${base.neighborhood} Spa-Inspired Flat with Primary Suite`,
          bedrooms: 2,
          bathrooms: 5,
          sqft: 1420,
          laundryOption: "in_unit",
        });
        break;
      default:
        out.push(base);
    }
  }

  return out;
}

const sfMockListingsCore: Listing[] = [
  {
    id: "sf-001",
    source: "mock-open-data",
    title: "Sunlit Mission District Loft",
    neighborhood: "Mission",
    address: "2841 Mission St, San Francisco, CA 94110",
    price: 3895,
    bedrooms: 2,
    bathrooms: 1.5,
    sqft: 1020,
    laundryOption: "in_unit",
    flooringType: "hardwood",
    lightingLevel: "high",
    imageUrls: [],
    listedAt: "2026-04-10T08:30:00Z",
    url: "https://example.com/listings/sf-001",
    score: 0.91,
    latitude: 37.759864,
    longitude: -122.414823,
  },
  {
    id: "sf-002",
    source: "mock-open-data",
    title: "Noe Valley Family Flat",
    neighborhood: "Noe Valley",
    address: "3961 24th St, San Francisco, CA 94114",
    price: 4650,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1320,
    laundryOption: "on_site",
    flooringType: "engineered wood",
    lightingLevel: "medium",
    imageUrls: [],
    listedAt: "2026-04-11T09:00:00Z",
    url: "https://example.com/listings/sf-002",
    score: 0.86,
    latitude: 37.750242,
    longitude: -122.433682,
  },
  {
    id: "sf-003",
    source: "mock-open-data",
    title: "SOMA Studio with Skyline Views",
    neighborhood: "SoMa",
    address: "88 Howard St, San Francisco, CA 94105",
    price: 3150,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 690,
    laundryOption: "none",
    flooringType: "polished concrete",
    lightingLevel: "high",
    imageUrls: [],
    listedAt: "2026-04-12T13:15:00Z",
    url: "https://example.com/listings/sf-003",
    score: 0.78,
    latitude: 37.789527,
    longitude: -122.394194,
  },
];

export const sfMockListings: Listing[] = [...sfMockListingsCore, ...additionalMockListings()];
