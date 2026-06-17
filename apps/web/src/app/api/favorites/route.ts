import { learnFromListingInteraction } from "@sift/ai";
import { logInfo, startTimer } from "@sift/observability";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { applyTimingHeaders } from "@/lib/apiHelpers";
import { getFavoritesRepo, getListingsRepo, getMemoryStore, initDb } from "@/lib/db";
import { getOrCreateUserId } from "@/lib/session";

export async function GET(): Promise<NextResponse> {
  const end = startTimer();
  await initDb();
  const userId = await getOrCreateUserId();
  const listingIds = await getFavoritesRepo().list(userId);
  logInfo("api.favorites.list", { userId, count: listingIds.length });
  return applyTimingHeaders(NextResponse.json({ listingIds }), "api.favorites", end());
}

const postSchema = z.object({ listingId: z.string().min(1) });

export async function POST(request: NextRequest): Promise<NextResponse> {
  const end = startTimer();
  await initDb();
  const userId = await getOrCreateUserId();
  const body = postSchema.safeParse(await request.json());

  if (!body.success) {
    logInfo("api.favorites.invalid_body", { issues: body.error.flatten() });
    return applyTimingHeaders(
      NextResponse.json({ error: "Invalid body", details: body.error.flatten() }, { status: 400 }),
      "api.favorites",
      end(),
    );
  }

  const listing = await getListingsRepo().findById(body.data.listingId);
  if (!listing) {
    return applyTimingHeaders(
      NextResponse.json({ error: "Listing not found" }, { status: 404 }),
      "api.favorites",
      end(),
    );
  }

  await getFavoritesRepo().add(userId, body.data.listingId);

  const memoryStore = getMemoryStore();
  const memory = await memoryStore.get(userId);
  await memoryStore.upsert(
    learnFromListingInteraction(memory, userId, {
      neighborhood: listing.neighborhood,
      flooringType: listing.flooringType,
    }),
  );

  logInfo("api.favorites.added", { userId, listingId: body.data.listingId });
  return applyTimingHeaders(
    NextResponse.json({ ok: true, listingId: body.data.listingId }),
    "api.favorites",
    end(),
  );
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const end = startTimer();
  await initDb();
  const userId = await getOrCreateUserId();
  const listingId = request.nextUrl.searchParams.get("listingId");

  if (!listingId) {
    return applyTimingHeaders(
      NextResponse.json({ error: "listingId query param required" }, { status: 400 }),
      "api.favorites",
      end(),
    );
  }

  const removed = await getFavoritesRepo().remove(userId, listingId);
  logInfo("api.favorites.removed", { userId, listingId, removed });
  return applyTimingHeaders(NextResponse.json({ ok: removed }), "api.favorites", end());
}
