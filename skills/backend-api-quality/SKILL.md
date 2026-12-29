---
name: backend-api-quality
description: Prevents and fixes common API and backend problems, including those in AI-generated code, covering error handling, duplicate data, transactions, access control, validation, secrets, rate limits, pagination, retries, webhooks, logging, and deploys. Use whenever building, changing, fixing, or reviewing any endpoint, server action, database query, auth, payment, webhook, or third-party integration in any language or framework, and before a production release, including when the user only says "build an endpoint", "make a CRUD", "orders are created twice", "stock went negative", or "is this ready to ship?", and even if they never mention security or reliability. Not for visual UI work; use frontend-ui-quality for that.
---

# API and Backend Quality

Backend code often passes the happy path and then fails on two simultaneous requests, a curious user, or a third-party service that is down. This skill collects problems like these, each with a fix. Issue numbers are the same in every file, so use them when reporting.

## Choose a mode

- **Building or changing a backend:** apply the relevant rules from the start, then write tests for the main risks.
- **Review or audit:** read the code, compare it with the references, and report using the format at the end. Do not change code unless asked.
- **Fixing a bug:** find the root cause, write a failing test, fix it, then check other endpoints for the same pattern.

## Steps

1. Identify the existing stack, database, authentication method, and error format. Follow the contract already in use; changing the response format can break existing clients (40).
2. Work out what is at stake: personal data, money, stock, or the cost of paid services.
3. Read only the references that match the work:

| Working on | Read | Issues |
|---|---|---|
| Errors, status codes, endpoint design, documentation | [references/errors-and-contracts.md](references/errors-and-contracts.md) | 1-5, 38-42 |
| Orders, payments, stock, transactions, money, time | [references/data-and-consistency.md](references/data-and-consistency.md) | 6-13 |
| Auth, access control, validation, secrets, uploads, incoming webhooks | [references/security.md](references/security.md) | 14-25 |
| Rate limits, queries, caching, queues, third-party services | [references/performance-and-integrations.md](references/performance-and-integrations.md) | 26-37 |
| Logs, monitoring, deploys, migrations, tests | [references/operations.md](references/operations.md) | 43-49 |
| Where a claim comes from | [references/sources.md](references/sources.md) | - |

4. Run the tests. If something cannot be tested, say what remains untested.

## Priorities

| Stage | Issues |
|---|---|
| Before release | 5, 14, 15, 16, 18, 19 |
| When money or stock is involved | 6, 7, 8, 10, 37 |
| Before traffic grows | 26, 27, 33, 43 |
| After that | The rest, as needed |

Match the effort to the size of the project. An outbox (11) and circuit breaker (36) are often too much for a small MVP: mention them as later options instead of adding them right away.

## Principles for cases not listed

- **The client cannot be trusted.** Anyone can change IDs, roles, prices, and bodies. Take identity from the session and prices from the database.
- **Let the database enforce the rules.** Checks in code lose to two simultaneous requests; constraints and atomic updates do not.
- **Assume every request can arrive twice.** A timeout does not mean the action did not happen.
- **Fail clearly.** The client gets a general message and a request ID; the log keeps the details.

## Quick tests

Run these in the project's local or test environment, not in production.

- [ ] Sign in as A, open an ID that belongs to B: rejected (14)
- [ ] Call an admin endpoint with a regular account: rejected (15)
- [ ] Send `role: "admin"` in a profile update: ignored or rejected (16)
- [ ] Send the same POST twice at once with the same key: only one record is created (6, 7)
- [ ] Send an empty body, wrong types, and very long text: 4xx, not 500 (18)
- [ ] Enter a wrong password repeatedly: the limit applies (26)
- [ ] Request `limit=1000000`: the server caps it (27)
- [ ] Turn off the third-party service: requests fail quickly and clearly (33, 36)
- [ ] Trigger a 500 error: no stack trace in the response, but it is in the log (5, 43)

## Review report format

Sort by risk, highest first. Report only what you actually found in the code; skip issues that do not apply. If you find a secret, give only its location and never copy its value.

```markdown
## Backend review results

| Priority | No. | Location | Failure scenario | Fix |
|---|---|---|---|---|
| High | 14 | src/orders.ts:31 | User A can open B's order | Add an owner filter to the query |

**Not confirmed:** anything that depends on configuration or infrastructure.
```
