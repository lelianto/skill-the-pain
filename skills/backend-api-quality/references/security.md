# Security

⚠️ marks the most common or most dangerous issues.

## C. Problems

| No. | Problem | Signs in code | Fix |
|---|---|---|---|
| 14 ⚠️ | Changing the ID in the URL opens someone else's data | `findById(params.id)` without an owner | Check ownership on every data access that uses an ID from the user |
| 15 ⚠️ | Permissions checked only in the frontend | Admin button hidden, endpoint open | Check roles on the server, including admin endpoints |
| 16 ⚠️ | Request body goes straight into the database | `update(req.body)`, `{ ...body }` | Allowlist fields with a schema |
| 17 | Response leaks sensitive fields | `res.json(user)` | Define the response schema explicitly |
| 18 ⚠️ | Validation only in the form | Handler uses the body without parsing it | Validate again, separately, on the server |
| 19 ⚠️ | Secrets in code or sent to the frontend | Keys in the repository, `NEXT_PUBLIC_` or `VITE_` on a secret | Secret manager, rotation, and repository scanning |
| 20 | Tokens that never expire or cannot be revoked | JWT without `exp` | Short lifetime, refresh tokens, and revocation |
| 21 | Queries built from strings | Template string containing input | Parameterized queries |
| 22 | CORS open to every origin | `origin: "*"`, or the origin is reflected | Restrict origins; CORS does not replace authentication |
| 23 | Server fetches a user-supplied URL (SSRF) | `fetch(body.url)` | Allowlist destinations and block internal networks |
| 24 | Uploads without size limits or type checks | Trusts `Content-Type` or the extension | Limit size, inspect the content, store outside the app server |
| 25 | Incoming webhooks are not verified | Handler processes the body directly | Verify the signature against the raw body |

## Access control (14, 15)

Put the owner in the query itself, so no path can forget the check:

```ts
const order = await db.order.findFirst({
  where: { id: params.id, userId: session.userId },
});
if (!order) throw new NotFoundError(); // 404 so the ID's existence is not revealed
```

- This also applies to updates, deletes, exports, file downloads, bulk actions, and IDs inside the body, not only GET.
- In a multi-tenant app, every query needs a tenant filter. Take `tenantId` from the session, not the body.
- UUIDs make guessing harder but do not replace the check.
- Server actions and internal routes can also be called directly, so treat them like public endpoints.
- Deny by default: a new endpoint stays closed until its access rule is written.

## Input and output (16, 17, 18)

```ts
const UpdateProfile = z.object({
  name: z.string().trim().min(1).max(100),
  bio: z.string().max(500).optional(),
}).strict(); // other fields, such as role, are rejected

const data = UpdateProfile.parse(req.body);
const user = await db.user.update({
  where: { id: session.userId },
  data,
  select: { id: true, name: true, bio: true },
});
```

- Also validate the URL parameters, query, and headers you use. Limit text length, array size, and body size.
- Calculate prices, totals, discounts, and payment status on the server.
- Make sure a validation failure becomes a 4xx, not a 500.

## Secrets and tokens (19, 20)

- Every variable that ends up in the browser bundle is public.
- A secret that was ever committed to Git must be rotated. Removing it from the latest commit is not enough because it stays in the history.
- Do not write secret values in reports, logs, or chat. The account owner does the rotation.
- In the browser, keep session tokens in a cookie with `HttpOnly`, `Secure`, and `SameSite`. Endpoints that use cookies also need CSRF protection.
- Changing the password and signing out of all devices must revoke refresh tokens.

## Queries, CORS, and SSRF (21, 22, 23)

- Parameters protect values only. Column names for sorting must be picked from a fixed list.
- CORS restricts only browsers; scripts and other servers can still call the API. Do not reflect any `Origin` together with `credentials: true`.
- For SSRF, a host allowlist is the first choice. If arbitrary URLs are truly needed:
  - Allow only `http` and `https`.
  - Reject DNS results that point to private, loopback, link-local, and cloud metadata addresses, for both IPv4 and IPv6.
  - Connect to the IP that was checked, because DNS can change after the check.
  - Check every redirect again, and limit response time and size.

## Uploads (24)

- Enforce the size limit while data is streaming, not after the whole file is in memory.
- Generate the file name yourself; the user's name is for display only.
- Store files in object storage. Serve user files from a separate domain or with `Content-Disposition: attachment`, because SVG and HTML can run scripts.

## Incoming webhooks (25)

Use the verification function from the provider's SDK if there is one. If you must do it manually:

```ts
const expected = createHmac("sha256", secret).update(rawBody).digest();
const received = Buffer.from(signatureHex, "hex");
const valid = received.length === expected.length && timingSafeEqual(received, expected);
```

- Use the raw body. The result of `JSON.parse` followed by `JSON.stringify` can differ from what was signed.
- Signature formats differ between providers, so follow their documentation.
- Check the timestamp when one is provided, to reject old replays. Issue 37 covers duplicate events.
