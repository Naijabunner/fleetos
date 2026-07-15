import { Role } from '../generated/prisma/client';

/**
 * Permission catalog grows as each domain module ships real business logic
 * (see docs/03-System-Architecture.md §5). Add new entries alongside the
 * feature that needs them rather than pre-declaring permissions for
 * modules that don't enforce access yet.
 */
export const PERMISSIONS = {
  USERS_CREATE: 'users.create',
  USERS_READ: 'users.read',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

/**
 * Static role -> permission map. Accountant and Driver are defined roles
 * (per docs/01-PRD.md §5.1) but their access is deferred, so they carry no
 * permissions yet.
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.SUPER_ADMIN]: ALL_PERMISSIONS,
  [Role.FLEET_MANAGER]: [],
  [Role.ACCOUNTANT]: [],
  [Role.DRIVER]: [],
};
