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
    for (const key of [
      "caption",
      "focus",
      "ink",
      "note",
      "board-fill",
      "board-ink",
      "board-free",
      "navy",
      "gold",
      "coral",
      "text-muted",
      "border-control",
    ]) {
      expect([color("action-primary"), color("action-hover")], key).not.toContain(color(key));
    }
    check("action-on-solid", "action-hover");
    check("action-hover", "paper", 3);
    check("action-hover", "surface", 3);
    check("ink", "note");
    check("navy", "board-free");
    check("board-ink", "board-fill");
    check("navy", "gold");
    check("navy", "mint");
    check("action-on-solid", "action-primary");
  });
}

it("reserves the hero fill for the host journey", () => {
  const hero = css.match(/\.hero-jump\s*\{([^}]+)\}/)?.[1];
  expect(hero).toContain("border: 0.125rem solid currentColor");
  expect(hero).not.toContain("var(--bingo-action-primary)");
  const host = css.match(/\.hero-jump\[data-tone="primary"\]\s*\{([^}]+)\}/)?.[1];
  expect(host).toContain("background: var(--bingo-action-primary)");
});
