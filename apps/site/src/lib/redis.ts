/**
 * The smallest possible client for Upstash Redis over its REST API, for the presence counter.
 *
 * Connect a database through the Vercel Marketplace (Upstash for Redis): that sets
 * `KV_REST_API_URL` and `KV_REST_API_TOKEN` on the project. Locally, put them in `.env.local`.
 * Without them, {@link redis} returns null and the counter stays hidden.
 */
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

export type RedisCommand = (string | number)[];

/** Runs the commands in one round trip and returns their results, or null without a database. */
export async function redis(
  commands: RedisCommand[],
): Promise<unknown[] | null> {
  if (!url || !token) return null;
  const response = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Upstash answered ${response.status}`);
  }
  const results = (await response.json()) as {
    result?: unknown;
    error?: string;
  }[];
  return results.map((r) => {
    if (r.error) throw new Error(`Upstash: ${r.error}`);
    return r.result;
  });
}
