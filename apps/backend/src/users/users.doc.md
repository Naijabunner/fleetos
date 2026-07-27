# Users module

Account management — creating staff accounts and assigning/changing their `Role`. This is where roles actually get assigned; `auth` only consumes the role that's already on the user record (see `../auth/auth.doc.md`).

## Endpoints

| Method | Path | Permission | Description |
|---|---|---|---|
| `GET` | `/users` | `users.read` | List users. Optional `?search=` (matches `name`/`email`, case-insensitive). |
| `POST` | `/users` | `users.create` | Create a user. `role` is required — there's no default, callers must decide it explicitly. Password is hashed (bcrypt) before storage. `409` if the email is already taken. |
| `PATCH` | `/users/:id` | `users.update` | Update `email`, `name`, and/or `role`. This is how a user's role gets changed after creation. `409` if changing `email` collides with another user. Password changes are out of scope here (no reset flow yet). |

All three permissions are `SUPER_ADMIN`-only (see `../auth/permissions.ts`) — account/role management is more sensitive than the master-data modules (drivers/vehicles/categories), which `FLEET_MANAGER` also has.

`SafeUser` (`User` minus `password`) is what every endpoint returns — the password hash never leaves this module.

## Files

| File | Role |
|---|---|
| `users.controller.ts` | HTTP surface — list/create/update, permission-gated |
| `users.service.ts` | Email-conflict checks, bcrypt hashing on create, `SafeUser` mapping |
| `users.repository.ts` | Prisma access; `findMany` builds the `search` `where` clause |
| `users.module.ts` | Wires controller/service/repository; exports `UsersService` for `AuthModule` |
| `dto/create-user.dto.ts` | `POST` body validation — `role` required |
| `dto/update-user.dto.ts` | `PATCH` body validation — all fields optional |
| `dto/query-users.dto.ts` | `GET` query-param validation (`search`) |

## Not built yet

- Password reset / change-password flow.
- Deactivating a user account (there's no `isActive`/status field on `User` — a role change is the only lifecycle action today).
- A safeguard against a `SUPER_ADMIN` editing their own role and locking themselves out — not enforced yet.
