import { readFileSync } from "node:fs";

import { contrastRatio } from "@crsiebler/design-tokens";
import { expect, it } from "vitest";

const css = readFileSync(new URL("./globals.css", import.meta.url), "utf8");

function readPalette(selector: string) {
  const block = css.split(selector + " {")[1]?.split("}")[0];
  if (!block) throw new Error("Missing palette " + selector);
  return new Map(
    Array.from(
      block.matchAll(/--bingo-([a-z-]+): (#[0-9a-f]{6});/gi),
      ([, key, color]) => [key, color] as const,
    ),
  );
}

for (const mode of ["light", "dark"]) {
  it("keeps Bingo " + mode + " text and controls readable", () => {
    const palette = readPalette(":root");
    if (mode === "dark") {
      for (const [key, value] of readPalette(
        'html[data-dls-theme="dark"] :is(.appearance-bar, .landing-page, .private-state-card)',
      )) {
        palette.set(key, value);
      }
    }
    function color(key: string) {
      const value = palette.get(key);
      if (!value) throw new Error("Missing color " + key);
      return value;
    }
    function check(a: string, b: string, minimum = 4.5) {
      expect(contrastRatio(color(a), color(b)), a + " on " + b).toBeGreaterThanOrEqual(minimum);
    }
    for (const surface of ["paper", "surface"]) {
      for (const label of ["ink", "caption", "text-muted", "text-danger"]) check(label, surface);
      for (const control of ["border-control", "border-danger", "focus", "action-primary"])
        check(control, surface, 3);
    }
    check("ink", "note");
    check("navy", "gold");
    check("navy", "mint");
    check("action-on-solid", "action-primary");
  });
}
