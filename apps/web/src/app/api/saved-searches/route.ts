import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getSavedSearchesRepo, initDb } from "@/lib/db";
import { getOrCreateUserId } from "@/lib/session";

export async function GET(): Promise<NextResponse> {
  await initDb();
  const userId = await getOrCreateUserId();
  const searches = await getSavedSearchesRepo().list(userId);
  return NextResponse.json({ searches });
}

const postSchema = z.object({
  name: z.string().min(1).max(80),
  params: z.record(z.string(), z.string()),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  await initDb();
  const userId = await getOrCreateUserId();
  const body = postSchema.safeParse(await request.json());

  if (!body.success) {
    return NextResponse.json({ error: "Invalid body", details: body.error.flatten() }, { status: 400 });
  }

  const search = await getSavedSearchesRepo().create(userId, body.data.name, body.data.params);
  return NextResponse.json({ search });
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  await initDb();
  const userId = await getOrCreateUserId();
  const id = request.nextUrl.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "id query param required" }, { status: 400 });
  }

  const removed = await getSavedSearchesRepo().remove(userId, id);
  if (!removed) {
    return NextResponse.json({ error: "Saved search not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
