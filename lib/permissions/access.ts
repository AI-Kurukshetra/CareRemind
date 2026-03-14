import type { User } from "@prisma/client";

import { ROLES, type RoleKey } from "@/lib/constants/roles";

type UserWithRoles = User & {
  roles?: Array<{ role: { key: string } }>;
};

export function hasRole(user: UserWithRoles, role: RoleKey) {
  return user.roles?.some((entry) => entry.role.key === role) ?? false;
}

export function requireRole(user: UserWithRoles, role: RoleKey) {
  if (!hasRole(user, role)) {
    throw new Error(`Required role: ${role}`);
  }
}

export function isAdmin(user: UserWithRoles) {
  return (
    hasRole(user, ROLES.ADMIN) || hasRole(user, ROLES.INSTITUTION_ADMIN)
  );
}
