import { describe, expect, it } from "vitest";
import { parseChecks, toggle } from "../src/lib/checks";
import { REST_MS, formatLeft, parseEndAt, phaseAt } from "../src/lib/timer";
import { ALL_IDS, WORKOUT, setLabel } from "../src/lib/workout";

describe("séance", () => {
  it("contient le compte exact de cases, toutes différentes", () => {
    const ex = WORKOUT.map((b) => b.exercises.length);
    const sets = WORKOUT.map((b) => b.exercises.reduce((s, e) => s + (e.sets?.count ?? 0), 0));
    expect(ex).toEqual([4, 6, 2]);
    expect(sets).toEqual([0, 18, 4]);
    expect(new Set(ALL_IDS).size).toBe(3 + 12 + 22);
    expect(ALL_IDS.length).toBe(37);
    expect(setLabel(1, "10-12").replace("\u00a0", " ")).toBe("Série 1 : 10-12");
  });
});

describe("coches", () => {
  it("chaque case ne change qu'elle-même, dans les deux sens", () => {
    for (const start of [new Set<string>(), new Set(ALL_IDS)])
      for (const id of ALL_IDS) {
        const next = toggle(start, id);
        expect(ALL_IDS.filter((i) => next.has(i) !== start.has(i))).toEqual([id]);
        expect(toggle(next, id)).toEqual(start);
      }
  });
  it("ignore un contenu illisible ou inconnu", () => {
    for (const raw of [null, "", "{", "null", "3", '{"a":1}', '["inconnu",4]']) expect(parseChecks(raw).size).toBe(0);
    expect([...parseChecks('["seance.squat.2","inconnu"]')]).toEqual(["seance.squat.2"]);
  });
});

describe("chrono", () => {
  it("affiche 1:30 au départ et 0:00 seulement à la fin", () => {
    const end = 1_000_000 + REST_MS;
    expect(formatLeft(null, 0)).toBe("1:30");
    expect(formatLeft(end, 1_000_000)).toBe("1:30");
    expect(formatLeft(end, end - 60_000)).toBe("1:00");
    expect(formatLeft(end, end - 1)).toBe("0:01");
    expect(formatLeft(end, end + 5000)).toBe("0:00");
    expect([phaseAt(null, 0), phaseAt(end, end - 1), phaseAt(end, end)]).toEqual(["idle", "running", "done"]);
  });
  it("refuse une heure de fin impossible", () => {
    for (const raw of [null, "", "abc", "-5", String(REST_MS + 101)]) expect(parseEndAt(raw, 100)).toBe(null);
    expect(parseEndAt("90", 100)).toBe(90);
  });
});
