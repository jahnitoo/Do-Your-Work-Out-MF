// Coches : un ensemble d'identifiants. Chaque case est indépendante, aucune n'en déduit une autre.
import { ALL_IDS } from "./workout";

export const CHECKS_KEY = "doyourworkout.checks.v1";

export function toggle(checks: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(checks);
  if (!next.delete(id)) next.add(id);
  return next;
}

export function parseChecks(raw: string | null): Set<string> {
  try {
    const r: unknown = JSON.parse(raw ?? "[]");
    return new Set(Array.isArray(r) ? ALL_IDS.filter((id) => r.includes(id)) : []);
  } catch {
    return new Set();
  }
}

export function loadChecks(): Set<string> {
  try {
    return parseChecks(localStorage.getItem(CHECKS_KEY));
  } catch {
    return new Set();
  }
}

export function saveChecks(checks: ReadonlySet<string>): void {
  try {
    localStorage.setItem(CHECKS_KEY, JSON.stringify([...checks]));
  } catch {
    /* stockage plein ou interdit */
  }
}
