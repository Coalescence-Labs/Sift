import { sfMockListings } from "@sift/data";
import { DbListingsRepository, ensureDb } from "@sift/db";

const PLACEHOLDER_IMAGES = [
  "/placeholders/mission-loft.svg",
  "/placeholders/noe-valley-flat.svg",
  "/placeholders/soma-studio.svg",
  "/placeholders/interior-detail.svg",
  "/placeholders/listing-fallback.svg",
];

function withPlaceholderImages() {
  return sfMockListings.map((listing, index) => ({
    ...listing,
    imageUrls:
      listing.imageUrls.length > 0
        ? listing.imageUrls
        : [PLACEHOLDER_IMAGES[index % PLACEHOLDER_IMAGES.length]!],
  }));
}

async function seed(): Promise<void> {
  await ensureDb();
  const repo = new DbListingsRepository();
  const count = await repo.count();

  if (count > 0) {
    console.log(`Seed skipped: ${count} listings already present`);
    return;
  }

  const listings = withPlaceholderImages();
  await repo.upsertMany(listings);
  console.log(`Seeded ${listings.length} listings`);
}

void seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
