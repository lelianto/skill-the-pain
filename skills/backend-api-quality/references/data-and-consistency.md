# Duplicate data and consistency

SQL examples use PostgreSQL. Adapt them to the project's database. ⚠️ marks the most common or most dangerous issues.

## B. Problems

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 6 ⚠️ | Retries create duplicate orders or payments | Important POST without a key | Accept an `Idempotency-Key`, store the first result, reject the same key with different parameters |
| 7 ⚠️ | Check first, then insert: two simultaneous requests both pass | `findOne` followed by `create` | Unique constraint in the database, then handle the conflict |
| 8 ⚠️ | Several writes without a transaction | Consecutive `await db...` calls | Wrap them in one database transaction |
| 9 | Updates overwrite each other | `UPDATE` without a version condition | Check a version or `updated_at`; return 409 if it changed |
| 10 | Stock or balance calculated in code, then written | `stock = product.stock - qty` | Atomic update or row lock |
| 11 | Data is saved but the event is not sent, or the reverse | `publish()` after commit | Outbox pattern |
| 12 | Money stored as a float | `FLOAT`, `DOUBLE`, `parseFloat` | Integer in the smallest unit, or decimal |
| 13 | Time without a zone | `TIMESTAMP` without a zone, local formats | Store UTC, send ISO 8601 |

## Idempotency (6)

1. The client creates one random key, such as a UUID v4, per action and reuses it on retry.
2. The server stores the key with a unique constraint, per user, along with a hash of the parameters.
3. New key: process it, then store the status code and response body.
4. Same key, same parameters: return the stored response.
5. Same key, different parameters: reject.
6. Same key, first request still running: return 409 and ask the client to try again.
7. Delete old keys regularly.

```sql
CREATE TABLE idempotency_keys (
  user_id         bigint      NOT NULL,
  key             text        NOT NULL,
  request_hash    text        NOT NULL,
  response_status int,        -- NULL = still processing
  response_body   jsonb,
  created_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key)
);

INSERT INTO idempotency_keys (user_id, key, request_hash)
VALUES (:user_id, :key, :request_hash)
ON CONFLICT DO NOTHING
RETURNING key;
-- 1 row = first request, go ahead
-- 0 rows = key already exists, read its row and follow steps 4-6
```

Choose how to store it based on the work:

- **Only writing to your own database:** put the key insert, the data changes, and the stored response in one transaction. If it fails, everything rolls back and the key can be used again. A second request waits for the first, so the "still processing" state is never visible.
- **Calling an external service, such as payments:** commit the key first, then call the service, and pass the same key to it if supported. Plan recovery for rows left stuck when the server dies midway: ask the provider for the status instead of simply repeating the call.

Compute the hash from the method, path, and validated body.

## Check, then insert (7)

```sql
ALTER TABLE users ADD CONSTRAINT users_email_unique UNIQUE (email);
```

Catch the unique violation error (`23505` in PostgreSQL) and return 409. An early check can stay for a friendlier message, but the constraint is the guarantee. Clean up existing duplicates before adding the constraint. For email, normalize letter case first.

## Transactions (8)

- Use the transaction's connection for every query inside it. Using `db` instead of `tx` silently runs that query outside the transaction.
- Do not call external services inside a transaction: locks are held for a long time and the call cannot be rolled back.

## Concurrent updates (9, 10)

```sql
-- Stock (10)
UPDATE products
SET stock = stock - :qty
WHERE id = :id AND stock >= :qty;
-- 0 rows changed = not enough stock (or no such product)

-- Version (9)
UPDATE documents
SET title = :title, version = version + 1
WHERE id = :id AND version = :version;
-- 0 rows changed = someone else changed it (or it does not exist)
```

- Make sure `:qty` is greater than 0. A negative value would add stock.
- Always check the number of changed rows; without that, the failure is invisible.
- Add `CHECK (stock >= 0)` as a last safeguard.
- Use `SELECT ... FOR UPDATE` when the calculation is too complex for one query. Lock rows in the same order everywhere to prevent deadlocks.

## Outbox (11)

Save the event to an `outbox` table in the same transaction as the data, then let a separate worker send it. An event may be sent more than once, so its receiver must be idempotent. For a small MVP, a periodic reconciliation job is often enough.

## Money and time (12, 13)

- Store the currency code with the amount. The number of decimals differs by currency and payment provider, so follow the provider's documentation.
- Define one place and one rule for rounding.
- Use `timestamptz` in PostgreSQL. For future schedules, also store the zone name, such as `Asia/Jakarta`.
- Store dates without a time, such as birth dates, as `DATE` and do not convert them to UTC.
