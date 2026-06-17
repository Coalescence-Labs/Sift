import { logInfo, startTimer } from "@sift/observability";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { applyTimingHeaders } from "@/lib/apiHelpers";
import { getSavedSearchesRepo, initDb } from "@/lib/db";
import { getOrCreateUserId } from "@/lib/session";

export async function GET(): Promise<NextResponse> {
  const end = startTimer();
  await initDb();
  const userId = await getOrCreateUserId();
  const searches = await getSavedSearchesRepo().list(userId);
  logInfo("api.saved_searches.list", { userId, count: searches.length });
  return applyTimingHeaders(NextResponse.json({ searches }), "api.saved_searches", end());
}

const postSchema = z.object({
  name: z.string().min(1).max(80),
  params: z.record(z.string(), z.string()),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const end = startTimer();
  await initDb();
  const userId = await getOrCreateUserId();
  const body = postSchema.safeParse(await request.json());

  if (!body.success) {
    logInfo("api.saved_searches.invalid_body", { issues: body.error.flatten() });
    return applyTimingHeaders(
      NextResponse.json({ error: "Invalid body", details: body.error.flatten() }, { status: 400 }),
      "api.saved_searches",
      end(),
    );
  }

  const search = await getSavedSearchesRepo().create(userId, body.data.name, body.data.params);
  logInfo("api.saved_searches.created", { userId, searchId: search.id });
  return applyTimingHeaders(NextResponse.json({ search }), "api.saved_searches", end());
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const end = startTimer();
  await initDb();
  const userId = await getOrCreateUserId();
  const id = request.nextUrl.searchParams.get("id");

  if (!id) {
    return applyTimingHeaders(
      NextResponse.json({ error: "id query param required" }, { status: 400 }),
      "api.saved_searches",
      end(),
    );
  }

  const removed = await getSavedSearchesRepo().remove(userId, id);
  if (!removed) {
    return applyTimingHeaders(
      NextResponse.json({ error: "Saved search not found" }, { status: 404 }),
      "api.saved_searches",
      end(),
    );
  }

  logInfo("api.saved_searches.deleted", { userId, id });
  return applyTimingHeaders(NextResponse.json({ ok: true }), "api.saved_searches", end());
}
