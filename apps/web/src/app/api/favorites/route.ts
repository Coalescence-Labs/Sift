import { learnFromListingInteraction } from "@sift/ai";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getFavoritesRepo, getListingsRepo, getMemoryStore, initDb } from "@/lib/db";
import { getOrCreateUserId } from "@/lib/session";

export async function GET(): Promise<NextResponse> {
  await initDb();
  const userId = await getOrCreateUserId();
  const listingIds = await getFavoritesRepo().list(userId);
  return NextResponse.json({ listingIds });
}

const postSchema = z.object({ listingId: z.string().min(1) });

export async function POST(request: NextRequest): Promise<NextResponse> {
  await initDb();
  const userId = await getOrCreateUserId();
  const body = postSchema.safeParse(await request.json());

  if (!body.success) {
    return NextResponse.json({ error: "Invalid body", details: body.error.flatten() }, { status: 400 });
  }

  const listing = await getListingsRepo().findById(body.data.listingId);
  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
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

  return NextResponse.json({ ok: true, listingId: body.data.listingId });
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  await initDb();
  const userId = await getOrCreateUserId();
  const listingId = request.nextUrl.searchParams.get("listingId");

  if (!listingId) {
    return NextResponse.json({ error: "listingId query param required" }, { status: 400 });
  }

  const removed = await getFavoritesRepo().remove(userId, listingId);
  return NextResponse.json({ ok: removed });
}
