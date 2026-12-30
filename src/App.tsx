import { useCallback, useRef, useState } from "react";
import { Check } from "./components/Check";
import { RestTimer } from "./components/RestTimer";
import { loadChecks, saveChecks, toggle } from "./lib/checks";
import { useWakeLock } from "./lib/wakeLock";
import { WORKOUT, exerciseId, setId, setLabel, setNumbers } from "./lib/workout";

export function App() {
  const [checks, setChecks] = useState(loadChecks);
  const dialog = useRef<HTMLDialogElement>(null);
  useWakeLock();

  const update = useCallback((next: Set<string>) => {
    setChecks(next);
    saveChecks(next);
  }, []);
  const props = (id: string) => ({ id, checked: checks.has(id), onToggle: (i: string) => update(toggle(checks, i)) });

  return (
    <>
      <main className="app">
        <header className="hdr">
          <h1 className="brand">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" strokeLinecap="round" aria-hidden="true">
              <path d="M8 12h8" stroke="var(--muted)" strokeWidth="2.4" />
              <path d="M7 6.5v11M17 6.5v11" stroke="var(--accent)" strokeWidth="3" />
              <path d="M3 9.5v5M21 9.5v5" stroke="var(--accent)" strokeWidth="2.4" />
            </svg>
            Do your work out MF
          </h1>
          <div className="hdr-version" data-testid="version">
            v{__APP_VERSION__} · {__COMMIT__}
            <br />
            {__BUILD_DATE__}
          </div>
        </header>

        {WORKOUT.map((b) => (
          <section className="block" key={b.id}>
            <Check {...props(b.id)} kind="block" label={b.name} />
            {b.exercises.map((e) => (
              <div className="exercise" key={e.id}>
                <Check {...props(exerciseId(b, e))} kind="exercise" label={e.name} sub={e.gear} />
                {e.sets &&
                  setNumbers(e).map((n) => (
                    <Check {...props(setId(b, e, n))} key={n} kind="set" label={setLabel(n, e.sets!.target)} />
                  ))}
              </div>
            ))}
          </section>
        ))}

        <button className="clear" data-testid="clear" onClick={() => dialog.current?.showModal()}>
          Tout décocher
        </button>
      </main>

      <RestTimer />

      <dialog className="confirm" ref={dialog} aria-labelledby="confirm-title">
        <h2 id="confirm-title">Tout décocher ?</h2>
        <p>Toutes les cases de la séance seront vidées.</p>
        <button
          className="confirm-yes"
          data-testid="confirm"
          onClick={() => {
            update(new Set());
            dialog.current?.close();
          }}
        >
          Tout décocher
        </button>
        <button className="confirm-no" data-testid="cancel" autoFocus onClick={() => dialog.current?.close()}>
          Annuler
        </button>
      </dialog>
    </>
  );
}
