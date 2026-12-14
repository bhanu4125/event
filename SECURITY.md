# Security Policy & Controls

## Authentication & Token Management
- Passwords are hashed using `bcryptjs` with per-user salts (`User` pre-save hook).
- JWTs are signed and verified exclusively through `backend/src/utils/jwt.js`.
- `JWT_SECRET` is mandatory in `NODE_ENV=production`; no static fallback secret is embedded in source code.
- `POST /api/auth/demo-login` is disabled in `NODE_ENV=production` (`403`).
- Public `POST /api/auth/register` restricts self-assigned roles to `student` or `organizer` (never `admin`).

## Input Sanitization & Abuse Prevention
- Auth routes (`/api/auth/login`, `/api/auth/register`) are protected by an in-memory sliding-window rate limiter (`middleware/rateLimit.js`).
- User search queries are sanitized with `escapeRegex()` (`utils/regex.js`) to prevent regex injection and ReDoS.
- All `:id` route parameters are validated via `validateObjectId()` before querying MongoDB.
- CSV exports (`utils/csvExport.js`) neutralize spreadsheet formula-injection prefixes (`=`, `+`, `-`, `@`, `\t`, `\r`).

## HTTP & CORS Hardening
- CORS origins are restricted to `CLIENT_URL` allowlist entries.
- Responses include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Request-Id`.
