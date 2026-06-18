import { learnFromListingInteraction } from "@sift/ai";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getListingsRepo, getMemoryStore, initDb } from "@/lib/db";
import { getOrCreateUserId } from "@/lib/session";
import { incrementMetric } from "@sift/observability";

const eventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("listing_view"),
    listingId: z.string().min(1),
  }),
  z.object({
    type: z.literal("favorite_add"),
    listingId: z.string().min(1),
  }),
]);

export async function POST(request: NextRequest): Promise<NextResponse> {
  await initDb();
  const userId = await getOrCreateUserId();
  const body = eventSchema.safeParse(await request.json());

  if (!body.success) {
    return NextResponse.json({ error: "Invalid event", details: body.error.flatten() }, { status: 400 });
  }

  incrementMetric(`events.${body.data.type}`);

  if (body.data.type === "listing_view" || body.data.type === "favorite_add") {
    const listing = await getListingsRepo().findById(body.data.listingId);
    if (listing) {
      const memoryStore = getMemoryStore();
      const memory = await memoryStore.get(userId);
      await memoryStore.upsert(
        learnFromListingInteraction(memory, userId, {
          neighborhood: listing.neighborhood,
          flooringType: listing.flooringType,
        }),
      );
    }
  }

  return NextResponse.json({ ok: true });
}
