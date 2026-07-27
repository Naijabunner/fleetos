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
  USERS_UPDATE: 'users.update',
  DRIVERS_CREATE: 'drivers.create',
  DRIVERS_READ: 'drivers.read',
  DRIVERS_UPDATE: 'drivers.update',
  VEHICLES_CREATE: 'vehicles.create',
  VEHICLES_READ: 'vehicles.read',
  VEHICLES_UPDATE: 'vehicles.update',
  CATEGORIES_CREATE: 'categories.create',
  CATEGORIES_READ: 'categories.read',
  CATEGORIES_UPDATE: 'categories.update',
  SETTLEMENTS_CREATE: 'settlements.create',
  SETTLEMENTS_READ: 'settlements.read',
  SETTLEMENTS_UPDATE: 'settlements.update',
  SETTLEMENTS_SUBMIT: 'settlements.submit',
  SETTLEMENTS_COLLECT: 'settlements.collect',
  SETTLEMENTS_PAY: 'settlements.pay',
  SETTLEMENTS_VOID: 'settlements.void',
  REPORTS_VIEW: 'reports.view',
  REPORTS_AUDIT_VIEW: 'reports.audit.view',
  DASHBOARD_VIEW: 'dashboard.view',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

/**
 * Static role -> permission map. Accountant and Driver are defined roles
 * (per docs/01-PRD.md §5.1) but their access is deferred, so they carry no
 * permissions yet. Driver management (§5.2) is MVP scope for both active
 * roles, per the Fleet Owner / Transport Manager target users in the PRD.
 * `reports.audit.view` (void/audit report) is intentionally left off
 * FLEET_MANAGER — compliance oversight of corrections is more sensitive
 * than day-to-day reporting, same reasoning as `users.*` staying
 * SUPER_ADMIN-only.
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.SUPER_ADMIN]: ALL_PERMISSIONS,
  [Role.FLEET_MANAGER]: [
    PERMISSIONS.DRIVERS_CREATE,
    PERMISSIONS.DRIVERS_READ,
    PERMISSIONS.DRIVERS_UPDATE,
    PERMISSIONS.VEHICLES_CREATE,
    PERMISSIONS.VEHICLES_READ,
    PERMISSIONS.VEHICLES_UPDATE,
    PERMISSIONS.CATEGORIES_CREATE,
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.CATEGORIES_UPDATE,
    PERMISSIONS.SETTLEMENTS_CREATE,
    PERMISSIONS.SETTLEMENTS_READ,
    PERMISSIONS.SETTLEMENTS_UPDATE,
    PERMISSIONS.SETTLEMENTS_SUBMIT,
    PERMISSIONS.SETTLEMENTS_COLLECT,
    PERMISSIONS.SETTLEMENTS_PAY,
    PERMISSIONS.SETTLEMENTS_VOID,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.DASHBOARD_VIEW,
  ],
  [Role.ACCOUNTANT]: [],
  [Role.DRIVER]: [],
};
