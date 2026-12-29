# Load, performance, and third-party services

⚠️ marks the most common or most dangerous issues.

## D. Load and performance

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 26 ⚠️ | No rate limit | Open login or AI endpoints | Limit per user and per IP; return 429 with `Retry-After` |
| 27 ⚠️ | Lists without pagination | `findMany()` without a limit | Cap `limit` on the server; use a cursor for large data |
| 28 | N+1 queries | `await` query inside a loop | Join or batch |
| 29 | Filter columns without an index | `WHERE` on an unindexed column | Add indexes for real queries; check with `EXPLAIN` |
| 30 | Heavy work inside a request | Exports, PDFs, or bulk email in the handler | Queue it, return 202, provide a status endpoint |
| 31 | Database connections run out | New client per request, common in serverless | Connection pooling |
| 32 | Personal data ends up in a public cache | No `Cache-Control` | `private` or `no-store` for user data |

**Rate limits (26).** Start with login, OTP, email, and paid AI features.

- Keep counters in a shared store such as Redis. In-memory counters do not work across instances.
- Limit login per account and per IP. Per IP alone is easy to get around, while fully locking an account can be used to harass its owner.
- Read the IP from `X-Forwarded-For` only when a trusted proxy sets it, because clients can fake it.
- Paid features also need a daily cost limit, not only a per-minute limit.

**Pagination (27).**

```ts
const requested = Number(query.limit);
const limit = Number.isInteger(requested) && requested > 0 ? Math.min(requested, 100) : 20;
```

```sql
SELECT id, created_at, total
FROM orders
WHERE user_id = :user_id
  AND (created_at, id) < (:cursor_created_at, :cursor_id) -- omit on the first page
ORDER BY created_at DESC, id DESC
LIMIT :limit_plus_one;
```

`id` keeps the order stable when `created_at` is equal. Fetch one extra row to know whether there is another page.

**Indexes (29).** For the query above: `(user_id, created_at DESC, id DESC)`. Every index slows down writes, so do not index every column. Test `EXPLAIN` with a production-like amount of data.

**Heavy work (30).** A job can run again, so it must be idempotent. The status endpoint must check ownership too (14).

**Connections (31).** Total connections = pool size x number of instances, and must stay below the database limit. In serverless, use the pooler or driver the database provider recommends.

**Caching (32).** A server cache key must include the user or tenant when the content differs per user.

## E. Third-party services

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 33 ⚠️ | No timeout | `fetch(url)` without a `signal` | Connection and request timeouts on every remote call |
| 34 | Immediate, endless retries | `while (true)`, retries without a delay | Exponential backoff, jitter, and an attempt limit |
| 35 | Retries at every layer | SDK, service, and queue all retry | Retry at one layer only |
| 36 | One service goes down and takes everything with it | No path for failure | Circuit breaker and fallback |
| 37 | Webhooks processed twice or out of order | Event ID is not stored | Store the event ID, respond quickly, process in a queue |

> Retries are safe only for idempotent operations. A timeout does not mean the action did not happen.

```ts
async function getWithRetry(url: string, attempts = 3): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(5_000) });
      const retryable = res.status === 429 || res.status >= 500;
      if (!retryable || attempt >= attempts) return res;
      await res.body?.cancel();
    } catch (err) {
      if (attempt >= attempts) throw err;
    }
    const ceiling = Math.min(200 * 2 ** attempt, 5_000);
    await new Promise((resolve) => setTimeout(resolve, Math.random() * ceiling));
  }
}
```

- This example is for GET only. For POST, include an idempotency key that the provider supports (6).
- Respect `Retry-After` when present. Do not retry other 4xx responses, because the result will be the same.
- The total time of all attempts must be shorter than your caller's timeout.
- Check the SDK's built-in retries before adding your own (35).
- For 36, start with timeouts and a simple fallback, such as cached data or turning off the related feature. A circuit breaker pays off only when the service is called often and its failures exhaust resources.

**Webhooks (37).**

1. Verify the signature (25).
2. Store the event ID with a unique constraint. If it already exists, return 2xx and stop.
3. Save or queue the work before returning 2xx, so the event is not lost if the server dies.
4. Process it in a worker. Do not rely on order: fetch the latest state from the provider, or ignore older events.
