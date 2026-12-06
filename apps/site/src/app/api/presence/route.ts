import {
  countOnline,
  isLabOrigin,
  PRESENCE_TTL_MS,
  parseHeartbeat,
  presenceMember,
} from "@lab/shared/presence";
import { redis } from "@/lib/redis";

/**
 * Who is on the Lab right now.
 *
 * POST: a heartbeat from an open tab of any Lab site (see `@lab/shared/presence-ping`).
 * GET: how many tabs are open now, in total and per site. Public, never cached.
 *
 * One sorted set holds `site:tabId` with the time of the last heartbeat as score; anything
 * older than the TTL is dropped on every call, and the key expires when nobody is around.
 */

const KEY = "lab:presence";
const dev = process.env.NODE_ENV === "development";

function prune(now: number) {
  return ["ZREMRANGEBYSCORE", KEY, 0, now - PRESENCE_TTL_MS];
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!isLabOrigin(origin, dev)) {
    return new Response(null, { status: 403 });
  }
  const text = await request.text();
  if (text.length > 500) return new Response(null, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    body = null;
  }
  const heartbeat = parseHeartbeat(body);
  if (!heartbeat) return new Response(null, { status: 400 });

  const now = Date.now();
  const member = presenceMember(heartbeat);
  try {
    await redis([
      heartbeat.leave ? ["ZREM", KEY, member] : ["ZADD", KEY, now, member],
      prune(now),
      ["PEXPIRE", KEY, PRESENCE_TTL_MS * 2],
    ]);
  } catch (error) {
    console.error("presence: heartbeat not stored", error);
  }
  return new Response(null, {
    status: 204,
    headers: { "Access-Control-Allow-Origin": origin ?? "" },
  });
}

export async function GET() {
  const now = Date.now();
  let members: string[] | null = null;
  try {
    const results = await redis([
      prune(now),
      ["ZRANGE", KEY, now - PRESENCE_TTL_MS, "+inf", "BYSCORE"],
    ]);
    members = results ? (results[1] as string[]) : null;
  } catch (error) {
    console.error("presence: count not read", error);
  }
  return Response.json(members ? countOnline(members) : null, {
    headers: {
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
