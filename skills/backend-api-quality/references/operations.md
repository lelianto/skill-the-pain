# Operations

⚠️ marks the most common or most dangerous issues.

## G. Problems

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 43 ⚠️ | No traceable logs | `console.log("error")` | Structured logs with a request ID, without passwords or tokens |
| 44 | No metrics or alerts | Problems are discovered through user complaints | Monitor error rate, latency, and queue length |
| 45 | Health check always says "ok" | `/health` just returns 200 | Separate liveness and readiness |
| 46 | Deploys cut off running requests | `SIGTERM` is not handled | Graceful shutdown |
| 47 | Migrations lock tables or cannot be reversed | Column renamed in one step | Migrate in stages: add, move the data, then delete |
| 48 | Important actions without an audit log | Unclear who made a change | Record who did what, and when |
| 49 | Tests cover only the happy path | No tests for 403, 409, or timeouts | Test access by other users, duplicate requests, and external services that are down |

## Logs and metrics (43, 44)

```json
{
  "level": "error",
  "time": "2026-01-05T03:12:45Z",
  "request_id": "req_01HXYZ",
  "user_id": 42,
  "route": "POST /orders",
  "status": 500,
  "duration_ms": 183,
  "error": "payment provider timeout"
}
```

- Return the request ID to the client, and pass it to queues and other services so one flow can be traced.
- Redact passwords, tokens, cookies, `Authorization` headers, and personal data in the logger configuration instead of relying on memory at each call.
- Base alerts on symptoms users feel, such as the 5xx rate or p95 latency. Alerts that fire too often get ignored.

## Health checks and shutdown (45, 46)

- **Liveness:** is the process still alive? Do not check the database here; a database outage would restart every instance.
- **Readiness:** is it ready for traffic? It may check strictly required dependencies, with a short timeout.

When `SIGTERM` arrives:

1. Mark readiness as failing so new traffic goes elsewhere.
2. Stop accepting new connections.
3. Wait for running requests and jobs, with a time limit below the platform's.
4. Close database connections, then exit.

Serverless platforms handle much of this themselves, so follow their documentation.

## Migrations (47)

Renaming a column without interrupting the service:

1. Add the new column as nullable.
2. Release code that writes to both the old and new columns.
3. Copy the old data in small batches.
4. Release code that reads from the new column.
5. Stop writing to the old column, then delete it in a later release.

- Old and new code run side by side during a deploy, so every step must work with both.
- In PostgreSQL, build indexes on large tables with `CREATE INDEX CONCURRENTLY`, which cannot run inside a transaction. Set a `lock_timeout` so a migration fails fast instead of holding up every query.
- A dropped column or table cannot be recovered without a backup. Ask the user for approval before running this on a database with real data.

## Audit log (48)

Record the actor, action, object, time, and request ID for role changes, money, deletions, data exports, and admin access. Write it in the same transaction as the change, and do not give the app permission to edit or delete the records.

## Tests (49)

| Risk | Minimum test |
|---|---|
| Access control (14, 15) | User B requests A's data; a regular account calls an admin endpoint |
| Duplicate requests (6, 7) | Two requests through `Promise.all`, then count the rows in the database |
| Stock (10) | Simultaneous purchases beyond the stock; final stock is not negative |
| External services (33) | A fake that never responds; confirm the timeout works |
| Validation (16, 18) | Extra fields, empty body, wrong types |

Concurrency tests need a real database. A mock does not have the same constraints and locks.
