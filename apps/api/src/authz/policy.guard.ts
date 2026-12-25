import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import {
  ActorContext,
  MEMBERSHIP_ROLES,
  MEMBERSHIP_SCOPE_TYPES,
  MembershipRole,
  MembershipScopeType
} from "./actor-context";
import { REQUIRED_ROLES_KEY } from "./require-roles.decorator";

type HeaderValue = string | string[] | undefined;

type PolicyRequest = {
  headers: Record<string, HeaderValue>;
  actor?: ActorContext;
};

function firstHeader(value: HeaderValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseRole(value: HeaderValue): MembershipRole | null {
  const role = firstHeader(value);
  return MEMBERSHIP_ROLES.includes(role as MembershipRole) ? (role as MembershipRole) : null;
}

function parseScopeType(value: HeaderValue): MembershipScopeType | null {
  const scopeType = firstHeader(value);
  return MEMBERSHIP_SCOPE_TYPES.includes(scopeType as MembershipScopeType)
    ? (scopeType as MembershipScopeType)
    : null;
}

@Injectable()
export class PolicyGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles =
      this.reflector.getAllAndOverride<readonly MembershipRole[]>(REQUIRED_ROLES_KEY, [
        context.getHandler(),
        context.getClass()
      ]) ?? [];

    if (requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<PolicyRequest>();
    const role = parseRole(request.headers["x-aiobe-role"]);

    if (!role || !requiredRoles.includes(role)) {
      throw new ForbiddenException("This action requires an authorized academic role.");
    }

    request.actor = {
      userId: firstHeader(request.headers["x-aiobe-user-id"]) ?? null,
      role,
      scopeType: parseScopeType(request.headers["x-aiobe-scope-type"]),
      scopeId: firstHeader(request.headers["x-aiobe-scope-id"]) ?? null
    };

    return true;
  }
}
