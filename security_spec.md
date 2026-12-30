# Security Specification — Dirawa Coffee Cipondoh Hidden Admin Dashboard

## Data Invariants
1. Public website visitors may only read `/siteContent/main` and `/menuItems/{itemId}` (public cafe information and menu catalog).
2. `/admins/{adminUid}` contains admin emails and is strictly unreadable and unwritable by non-admins.
3. Only the bootstrapped verified owner (`cipondohku@gmail.com` with `email_verified == true`) or a UID registered in `/admins/{uid}` may create, update, or delete `/siteContent/main`, `/menuItems/{itemId}`, or `/admins/{adminUid}`.
4. Every write enforces strict allowlisted keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), strict type checks, string length bounds matching `firebase-blueprint.json`, URL/phone regex guards, `updatedBy == request.auth.uid`, and server timestamp `updatedAt == request.time`.
5. Document IDs are hardened via `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `size() <= 128`).

## Dirty Dozen Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated write to `/menuItems/americano`
2. Authenticated non-admin write to `/menuItems/americano`
3. Unverified email spoofing `cipondohku@gmail.com` (`email_verified: false`) writing to `/siteContent/main`
4. Admin writing ghost field `isSuperOwner: true` to `/menuItems/kopi-dirawa` (shadow update)
5. Admin writing `updatedBy: "someone-else"` (identity spoofing)
6. Admin writing client timestamp instead of `request.time` (temporal spoofing)
7. Admin writing invalid category `"Secret Series"` to `/menuItems/test`
8. Admin writing negative price `-5000` or excessive price `99999999`
9. Admin writing `javascript:alert(1)` into `websiteUrl` or `mapsUrl`
10. Admin writing non-Google embed URL into `mapsEmbedUrl`
11. Admin injecting 1500-char junk string as document ID in `/menuItems/{itemId}`
12. Non-admin attempting `get` or `list` on `/admins`
