// Bip de fin et vibration. Web Audio seulement, jamais de balise <audio> : un élément média
// demande la priorité audio à Android et mettrait le podcast en pause.
let ctx: AudioContext | null = null;

/** À appeler DANS l'appui sur Lancer : c'est ce geste qui autorise le son 1 min 30 plus tard. */
export function prepareAlarm(): void {
  try {
    if (!ctx) {
      const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
      if (session) session.type = "ambient"; // Safari : se mélange aux autres applis
      ctx = new AudioContext({ latencyHint: "interactive" });
    }
    ctx.resume().catch(() => {});
  } catch {
    ctx = null; // pas de Web Audio : il reste la vibration et la couleur
  }
}

export function ringAlarm(): void {
  navigator.vibrate?.([400, 150, 400]);
  const c = ctx;
  if (!c) return;
  // resume() : le contexte a pu être interrompu entre-temps (appel, autre appli).
  c.resume()
    .then(() => beep(c, c.currentTime + 0.02))
    .catch(() => {});
}

function beep(c: AudioContext, t: number): void {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "triangle";
  osc.frequency.value = 1000;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.8, t + 0.01);
  gain.gain.setValueAtTime(0.8, t + 0.28);
  gain.gain.linearRampToValueAtTime(0, t + 0.35);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.36);
}
