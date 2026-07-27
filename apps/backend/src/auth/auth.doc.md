# Auth module

Handles login, session issuance, and access control primitives (JWT validation, permission checks) used by every other module.

## Endpoints

| Method | Path | Guard | Description |
|---|---|---|---|
| `POST` | `/auth/login` | — | Validates email/password (`AuthService.validateUser`), signs a JWT, sets it as an httpOnly `access_token` cookie, returns the `SafeUser`. |
| `POST` | `/auth/logout` | — | Clears the `access_token` cookie. Stateless JWT: there's no server-side revocation list (would need Redis, deferred), so a token copied elsewhere stays valid until it expires. |
| `GET` | `/auth/me` | `JwtAuthGuard` | Returns the current `SafeUser`, resolved from the JWT via `@CurrentUser()`. |

`SafeUser` is `User` minus `password` (see `apps/backend/src/users/users.service.ts`).

## Session mechanics

- **Token**: signed via `@nestjs/jwt`, payload is `{ sub: userId, email }` (`JwtPayload`, `strategies/jwt.strategy.ts`). Secret and expiry come from `JWT_SECRET` / `JWT_EXPIRES_IN` env vars, wired in `auth.module.ts`.
- **Transport**: httpOnly cookie (`access_token`), not a bearer header — set with `secure` in production, `sameSite: lax`.
- **Validation**: `JwtStrategy` extracts the cookie, verifies the signature/expiry, then re-fetches the user via `UsersService.findSafeById` on every request (so a deleted/disabled user is rejected even with a still-valid token).
- **`JwtAuthGuard`** (`guards/jwt-auth.guard.ts`): thin wrapper around Passport's `AuthGuard('jwt')`; apply to any route that requires a logged-in user.
- **`@CurrentUser()`** (`decorators/current-user.decorator.ts`): param decorator that pulls the `SafeUser` Passport attached to the request.

## Permissions

Role-based access is a static, code-defined map — not a database table — because MVP only has two active roles (see `docs/01-PRD.md` §5.1: Accountant/Driver access is deferred).

- **`permissions.ts`**: the `PERMISSIONS` catalog (permission strings like `users.create`) and `ROLE_PERMISSIONS`, a `Record<Role, Permission[]>`. `SUPER_ADMIN` gets every permission. `FLEET_MANAGER` gets the master-data permissions (drivers, vehicles, categories) per the PRD's target users — but not `users.*`, since managing accounts/roles is a `SUPER_ADMIN`-only capability. `ACCOUNTANT` and `DRIVER` currently get none. New permissions are added here as each domain module ships real business logic — don't pre-declare permissions for features that don't enforce access yet.
- **`@RequirePermissions(...permissions)`** (`decorators/permissions.decorator.ts`): attaches required permissions to a route/controller via Nest metadata.
- **`PermissionsGuard`** (`guards/permissions.guard.ts`): reads that metadata, looks up `request.user.role` in `ROLE_PERMISSIONS`, and throws `403 Forbidden` if any required permission is missing. **Must run after `JwtAuthGuard`** (it needs `request.user` already populated) — apply both together: `@UseGuards(JwtAuthGuard, PermissionsGuard)`.

## Files

| File | Role |
|---|---|
| `auth.controller.ts` | HTTP surface — login/logout/me |
| `auth.service.ts` | Credential validation (bcrypt compare) + JWT signing |
| `auth.repository.ts` | Prisma access for the auth domain (currently empty — user lookups go through `UsersService`, per the cross-module rule in `docs/03-System-Architecture.md` §3) |
| `auth.module.ts` | Wires `JwtModule`, `PassportModule`, `UsersModule` |
| `strategies/jwt.strategy.ts` | Passport strategy: extracts + validates the JWT cookie |
| `guards/jwt-auth.guard.ts` | Route guard requiring a valid session |
| `guards/permissions.guard.ts` | Route guard requiring specific permissions |
| `decorators/current-user.decorator.ts` | Injects the authenticated `SafeUser` into a handler |
| `decorators/permissions.decorator.ts` | Declares required permissions on a route |
| `permissions.ts` | Permission catalog + role→permission map |
| `dto/login.dto.ts` | `POST /auth/login` request validation |

## Not built yet

- Refresh tokens (session is a single long-lived JWT, 3 days by default).
- Server-side token revocation (logout is client-side cookie clearing only).
- Per-user permission overrides — if Accountant/Driver later need overrides beyond their role, this static map needs to become DB-backed.
