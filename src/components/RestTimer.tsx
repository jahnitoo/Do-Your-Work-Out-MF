import { useEffect, useState } from "react";
import { prepareAlarm, ringAlarm } from "../lib/alarm";
import { REST_MS, formatLeft, parseEndAt, phaseAt } from "../lib/timer";

// sessionStorage : survit à un rechargement ou à un onglet déchargé par Android, pas à la séance suivante.
const KEY = "doyourworkout.rest.v1";

function loadEndAt(): number | null {
  try {
    return parseEndAt(sessionStorage.getItem(KEY), Date.now());
  } catch {
    return null;
  }
}

function saveEndAt(endAt: number | null): void {
  try {
    if (endAt === null) sessionStorage.removeItem(KEY);
    else sessionStorage.setItem(KEY, String(endAt));
  } catch {
    /* stockage interdit */
  }
}

export function RestTimer() {
  const [endAt, setEndAt] = useState(loadEndAt);
  const [now, setNow] = useState(Date.now);
  const phase = phaseAt(endAt, now);

  useEffect(() => {
    // Déjà fini au chargement : la couleur le dit, on ne sonne pas une seconde fois.
    if (endAt === null || Date.now() >= endAt) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= endAt) {
        clearInterval(id);
        ringAlarm();
      }
    }, 100);
    return () => clearInterval(id);
  }, [endAt]);

  const set = (next: number | null) => {
    setNow(Date.now());
    setEndAt(next);
    saveEndAt(next);
  };

  const start = () => {
    if (phase === "running") return; // un appui de trop ne rallonge pas le repos
    prepareAlarm();
    set(Date.now() + REST_MS);
  };

  return (
    <div className={`rest rest-${phase}`} data-testid="rest" data-phase={phase}>
      <div className="rest-inner">
        <div className="rest-time" role="timer" data-testid="time">
          {formatLeft(endAt, now)}
        </div>
        <button className="rest-btn rest-start" data-testid="start" aria-disabled={phase === "running"} onClick={start}>
          Lancer
        </button>
        <button className="rest-btn rest-reset" data-testid="reset" onClick={() => set(null)}>
          Remettre à&nbsp;zéro
        </button>
      </div>
    </div>
  );
}
