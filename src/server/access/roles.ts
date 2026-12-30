import { AppError } from "../errors";
import { sessionUserOf, type SessionUser } from "../accounts/sessions";

export type Role = SessionUser["role"];
export type Needed = "owner" | "admin";

/** The owner can do everything an admin can; an admin cannot do the owner's work (AC50). */
export function hasRole(user: { role: Role } | null, needed: Needed): boolean {
  if (!user) return false;
  return needed === "admin" ? user.role !== "reader" : user.role === "owner";
}

export async function requireUser(request: Request, needs?: Needed): Promise<SessionUser> {
  const user = await sessionUserOf(request);
  if (!user) throw new AppError("auth_required", undefined, needs && { needs });
  return user;
}

async function require(request: Request, needed: Needed): Promise<SessionUser> {
  const user = await requireUser(request, needed);
  if (!hasRole(user, needed)) throw new AppError("forbidden", undefined, { needs: needed });
  return user;
}

export const requireOwner = (request: Request) => require(request, "owner");
export const requireAdmin = (request: Request) => require(request, "admin");
