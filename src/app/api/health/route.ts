import { json } from "@/lib/api";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    await db.hotel.count();
    return json({ status: "ok", db: "up", latencyMs: Date.now() - started });
  } catch {
    return json({ status: "degraded", db: "down" }, { status: 503 });
  }
}
