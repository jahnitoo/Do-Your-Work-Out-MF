// Chrono de repos : seule l'heure de fin est gardée, le reste se calcule. Un onglet ralenti ou
// déchargé par Android ne fait donc jamais dériver l'affichage.
export const REST_MS = 90_000;

export type Phase = "idle" | "running" | "done";

export function phaseAt(endAt: number | null, now: number): Phase {
  if (endAt === null) return "idle";
  return now >= endAt ? "done" : "running";
}

/** Temps restant, arrondi à la seconde supérieure : « 0:00 » ne s'affiche qu'à la vraie fin. */
export function formatLeft(endAt: number | null, now: number): string {
  const ms = endAt === null ? REST_MS : Math.min(REST_MS, Math.max(0, endAt - now));
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Heure de fin relue après un rechargement ; toute valeur impossible est ignorée. */
export function parseEndAt(raw: string | null, now: number): number | null {
  const n = raw === null ? NaN : Number(raw);
  return Number.isFinite(n) && n > 0 && n <= now + REST_MS ? n : null;
}
