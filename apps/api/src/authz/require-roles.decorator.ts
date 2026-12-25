import { SetMetadata } from "@nestjs/common";
import { MembershipRole } from "./actor-context";

export const REQUIRED_ROLES_KEY = "requiredRoles";

export function RequireRoles(...roles: readonly MembershipRole[]) {
  return SetMetadata(REQUIRED_ROLES_KEY, roles);
}
