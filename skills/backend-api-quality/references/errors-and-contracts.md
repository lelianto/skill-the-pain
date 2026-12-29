# Error handling and API contracts

Examples use TypeScript. Adapt them to the project's stack. ⚠️ marks the most common or most dangerous issues.

## A. Error handling

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 1 ⚠️ | Errors are caught and then ignored | `catch {}`, a `catch` that only calls `console.log` | Handle it, or pass it to one global handler that logs and responds consistently |
| 2 ⚠️ | Status 200 on failure | `{ success: false }` with status 200 | Use status codes for what they mean |
| 3 | Different error format per endpoint | A mix of `error`, `message`, and `msg` | One format, such as RFC 9457 |
| 4 | The message is just "An error occurred" | No code or field details | A machine-readable code, a clear message, and per-field errors |
| 5 ⚠️ | Stack trace or query leaks to the client | `res.json({ error: err.message })` | Details go to the log; the client gets a general message and a request ID |

| Code | Use when |
|---|---|
| 400 | The request cannot be read, such as broken JSON |
| 401 | Not signed in, or the token is not valid |
| 403 | Signed in but not allowed |
| 404 | Does not exist, or its existence must not be revealed |
| 409 | Conflicts with the current state |
| 422 | Readable, but the content is not valid |
| 429 | Too many requests |
| 500, 502, 503, 504 | Server error, upstream failure, temporarily unavailable, or timeout |

If the project already uses 400 consistently for validation, keep it. Consistency matters more than switching to 422.

Example response:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://api.example.com/errors/validation",
  "title": "Invalid data",
  "status": 422,
  "detail": "1 field needs to be corrected.",
  "instance": "/orders",
  "request_id": "req_01HXYZ",
  "errors": [
    { "pointer": "#/quantity", "detail": "Must be greater than 0" }
  ]
}
```

`request_id` and `errors` are extra fields, which RFC 9457 allows.

One global handler (1, 3, 5), using Express:

```ts
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const known = err instanceof AppError; // errors the app raises on purpose
  const status = known ? err.status : 500;
  req.log.error({ err, requestId: req.id }, "request failed");
  res.status(status).type("application/problem+json").json({
    type: known ? err.type : "about:blank",
    title: known ? err.title : "Something went wrong on the server",
    status,
    request_id: req.id,
  });
});
```

- Valid reasons to `catch`: adding context and rethrowing, converting to a known error, or using a planned fallback that is logged.
- Express 4 does not forward errors from async handlers automatically; Express 5 does.
- In login and forgot-password responses, do not distinguish "email not registered" from "wrong password".

## F. Design and contracts

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 38 | Every endpoint is POST, or GET changes data | `GET /delete?id=1` | Use methods for what they mean; GET must not change data |
| 39 | Mixed naming and response shapes | `user_id` alongside `userId` | One naming style and one list response shape |
| 40 | Changes break existing clients | Fields removed or renamed directly | Versioning and a transition period |
| 41 | Documentation does not match the code | Hand-written OpenAPI | Generate it from the same schema used for validation |
| 42 | Undocumented status codes and enums | Only the 200 response is described | List every value and possible error |

- Prefetching, crawlers, and caches can call GET automatically, which is why a GET that changes data is dangerous (38).
- Suggested list shape: `{ "data": [...], "next_cursor": "..." }`. Returning a bare array makes it hard to add pagination later (39).
- Safe for existing clients: adding response fields or optional parameters. Breaking: removing, renaming, changing a type, or making a new parameter required (40).
- New enum values can break clients too. Document that clients must accept values they do not recognize (42).
