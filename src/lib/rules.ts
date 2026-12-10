import type { Violation } from "./errors";

// Authorization and business rules, decided in the app (no policy service).
// Ported 2026-12-10 from the retired dashr-nova-policies Rego bundle, with the
// same decisions and the same rule IDs: they appear in API errors, logs and
// tests. Pure functions: callers load the facts and pass them in.

export const MAX_PROJECT_MEMBERS = 50;
export const CURRENT_TERMS_VERSION = "2026-10";

export interface Subject {
  id: string;
  roles: string[];
}

/** Platform admins may do anything; researchers may read, and create projects. */
export function isAllowed(user: Subject, action: string, resource: string | { type?: string }): boolean {
  if (user.roles.includes("platform-admin")) return true;
  if (!user.roles.includes("researcher")) return false;
  if (action === "read") return true;
  return action === "create" && typeof resource === "object" && resource.type === "project";
}

export interface ProjectDraft {
  dataClassification: string;
  ethicsApprovalId: string | null;
  members: { role: string }[];
}

export interface ProjectCreateDecision {
  allow: boolean;
  authorized: boolean;
  violations: Violation[];
}

/** Every violation at once, so the form can show them together. */
export function projectCreateDecision(user: Subject, draft: ProjectDraft): ProjectCreateDecision {
  const violations: Violation[] = [];
  if (draft.dataClassification === "sensitive" && !draft.ethicsApprovalId) {
    violations.push({ code: "PRJ-ETHICS-REQUIRED", field: "ethicsApprovalId", message: "Projects with sensitive data need an ethics approval" });
  }
  if (draft.members.length > MAX_PROJECT_MEMBERS) {
    violations.push({ code: "PRJ-TOO-MANY-MEMBERS", field: "members", message: `A project can have at most ${MAX_PROJECT_MEMBERS} members` });
  }
  if (!draft.members.some((m) => m.role === "lead")) {
    violations.push({ code: "PRJ-LEAD-REQUIRED", field: "members", message: "At least one member must be a lead" });
  }
  const authorized = isAllowed(user, "create", { type: "project" });
  return { allow: authorized && violations.length === 0, authorized, violations };
}

export interface MemberFacts {
  id: string;
  accepted_terms: string[];
}

export interface EligibilityDecision {
  eligible: string[];
  blocked: Record<string, string[]>; // userId -> rule IDs
}

/** Who may be provisioned now; the rest wait (for example, to accept the terms). */
export function memberProvisionDecision(users: MemberFacts[]): EligibilityDecision {
  const blocked: Record<string, string[]> = {};
  for (const u of users) {
    if (!u.accepted_terms.includes(CURRENT_TERMS_VERSION)) blocked[u.id] = ["MBR-TERMS-NOT-ACCEPTED"];
  }
  return { eligible: users.filter((u) => !blocked[u.id]).map((u) => u.id), blocked };
}
