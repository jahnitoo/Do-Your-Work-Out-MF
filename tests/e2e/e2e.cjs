// Parcours complet dans Chromium, gabarit Galaxy A36 (412 × 780). Lancer après `npm run build`.
// L'horloge de la page est simulée (page.clock) : 1 min 30 de repos passe en un instant.
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });
const html = fs.readFileSync(path.join(__dirname, "../../dist/index.html"));
const server = http.createServer((_, r) => r.writeHead(200, { "content-type": "text/html" }).end(html));
const step = (s) => console.log("ok", s);

(async () => {
  await new Promise((r) => server.listen(0, r));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 412, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  ctx.setDefaultTimeout(5000);
  await ctx.addInitScript(() => {
    window.__log = { vibrate: 0, beep: [], wake: 0 };
    navigator.vibrate = () => (window.__log.vibrate++, true);
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (t) {
      window.__log.beep.push(this.context.state);
      return start.call(this, t);
    };
    Object.defineProperty(navigator, "wakeLock", {
      value: { request: async () => (window.__log.wake++, { released: false, release: async () => {} }) },
    });
  });
  const page = await ctx.newPage();
  await page.clock.install();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const t = (id) => page.getByTestId(id);
  const box = (id) => page.locator(`[data-id="${id}"]`);
  const checked = () => page.locator('[role=checkbox][aria-checked="true"]').evaluateAll((els) => els.map((e) => e.dataset.id));
  const phase = () => t("rest").getAttribute("data-phase");
  const log = () => page.evaluate(() => window.__log);
  const shot = (n, o) => page.screenshot({ path: path.join(OUT, `${n}.png`), ...o });

  await page.goto(`http://localhost:${server.address().port}/`);
  const ids = await page.locator("[role=checkbox]").evaluateAll((els) => els.map((e) => e.dataset.id));
  assert.strictEqual(ids.length, 37);
  assert.strictEqual((await box("seance.tirage.1").innerText()).replace(/\u00a0/g, " ").trim(), "Série 1 : 10-12");
  const layout = () =>
    page.evaluate(() => ({
      over: document.documentElement.scrollWidth - screen.width,
      small: [...document.querySelectorAll("button")].filter((b) => b.offsetParent && (b.offsetHeight < 56 || b.offsetWidth < 56)).map((b) => b.textContent),
      bottom: document.querySelector(".rest").getBoundingClientRect().bottom,
    }));
  for (const width of [412, 360]) {
    await page.setViewportSize({ width, height: 780 });
    assert.deepStrictEqual(await layout(), { over: 0, small: [], bottom: 780 }, `largeur ${width}`);
  }
  await page.setViewportSize({ width: 412, height: 780 });
  assert.ok((await log()).wake >= 1);
  await shot("1-debut");
  step("37 cases, rien ne déborde, boutons de 56 px au moins, écran gardé allumé");

  const rects = () => page.locator("button, .rest-time").evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => [e.offsetTop, e.offsetLeft, e.offsetWidth, e.offsetHeight].join()));
  const before = await rects();
  for (const id of ids) {
    await box(id).click();
    assert.deepStrictEqual(await checked(), [id]);
    await box(id).click();
    assert.deepStrictEqual(await checked(), []);
  }
  assert.strictEqual(await phase(), "idle");
  step("chaque case se coche et se décoche seule, sans lancer le chrono");

  const some = ids.slice(0, 11);
  for (const id of some) await box(id).click();
  assert.deepStrictEqual(await rects(), before);
  await page.reload();
  assert.deepStrictEqual(await checked(), some);
  step("rien ne bouge en cochant, coches gardées au rechargement");

  await page.clock.runFor(200_000);
  assert.strictEqual(await phase(), "idle");
  await t("start").click();
  assert.strictEqual(await phase(), "running");
  await page.clock.runFor(30_000);
  assert.strictEqual(await t("time").innerText(), "1:00");
  await t("start").click({ force: true });
  await box(ids[11]).click();
  assert.strictEqual(await t("time").innerText(), "1:00");
  await box("seance.squat").evaluate((e) => window.scrollTo(0, e.offsetTop - 200));
  await shot("2-repos");
  await page.clock.runFor(59_000);
  assert.strictEqual(await phase(), "running");
  assert.deepStrictEqual(await log().then((l) => [l.vibrate, l.beep.length]), [0, 0]);
  await page.clock.runFor(1_500);
  await page.waitForFunction(() => window.__log.beep.length > 0);
  assert.deepStrictEqual(await log().then((l) => [l.vibrate, l.beep]), [1, ["running"]]);
  await page.clock.runFor(600_000);
  assert.strictEqual(await phase(), "done");
  assert.strictEqual((await log()).beep.length, 1);
  assert.deepStrictEqual(await rects(), before);
  await shot("3-fin");
  step("fin : un bip, une vibration, couleur gardée 10 min plus tard");

  await t("start").click();
  assert.deepStrictEqual([await phase(), await t("time").innerText()], ["running", "1:30"]);
  await t("reset").click();
  assert.deepStrictEqual([await phase(), await t("time").innerText()], ["idle", "1:30"]);
  await t("start").click();
  await page.clock.runFor(10_000);
  await page.reload();
  // L'horloge simulée avance de quelques secondes pendant un rechargement : on compare à l'heure de fin gardée.
  const [shown, left] = await page.evaluate(() => [document.querySelector(".rest-time").textContent, (Number(sessionStorage.getItem("doyourworkout.rest.v1")) - Date.now()) / 1000]);
  const [mn, sec] = shown.split(":").map(Number);
  assert.ok(left > 60 && left <= 80 && Math.abs(mn * 60 + sec - left) <= 1.2, `${shown} affiché, ${left} s restantes`);
  await t("reset").click();
  await page.clock.runFor(200_000);
  assert.deepStrictEqual([await phase(), (await log()).beep.length], ["idle", 0]);
  await page.reload();
  assert.strictEqual(await phase(), "idle");
  step("remise à zéro pendant le repos : pas de bip ; rechargement : chrono juste");

  await t("clear").click();
  await shot("4-confirmation");
  await t("cancel").click();
  assert.strictEqual((await checked()).length, 12);
  await t("clear").click();
  await t("confirm").click();
  assert.deepStrictEqual(await checked(), []);
  await page.reload();
  assert.deepStrictEqual(await checked(), []);
  const [c, r] = [await t("clear"), await t("rest")];
  await page.evaluate(() => { window.scrollTo(0, 1e6); });
  const cb = await c.boundingBox(), rb = await r.boundingBox();
  assert.ok(cb.y + cb.height <= rb.y, "« Tout décocher » n'est pas caché par le chrono");
  await shot("5-bas");
  step("Tout décocher : annulable, puis vide tout");

  assert.deepStrictEqual(errors, []);
  await browser.close();
  server.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
