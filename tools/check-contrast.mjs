import { readFile } from "node:fs/promises";

const tokensCss = await readFile("assets/css/tokens.css", "utf8");
const palettesCss = await readFile("assets/css/palettes.css", "utf8");

function tokens(css, label) {
  const m = css.match(
    new RegExp(`/\\* ${label} \\*/([\\s\\S]*?)/\\* end ${label} \\*/`),
  );
  if (!m) throw new Error(`token scope "${label}" not found`);
  // Match ANY value, then reject what cannot be measured. Matching only 6-digit hex
  // meant an unparseable value was dropped and later backfilled from the base palette,
  // so that scheme got checked against the default's colour instead of its own.
  return Object.fromEntries(
    [...m[1].matchAll(/--color-([\w-]+):\s*([^;]+);/g)].map(([, name, raw]) => {
      const value = raw.trim();
      if (!/^#[0-9a-fA-F]{6}$/.test(value)) {
        throw new Error(
          `${label}: --color-${name} is "${value}". This checker only measures ` +
            `6-digit hex; convert it, or teach the checker that format.`,
        );
      }
      return [name, value];
    }),
  );
}

const base = {
  light: tokens(tokensCss, "light"),
  dark: tokens(tokensCss, "dark"),
};
base.dark = { ...base.light, ...base.dark };

const names = [
  ...new Set(
    [...palettesCss.matchAll(/\/\* palette:(\w+):light \*\//g)].map(
      (m) => m[1],
    ),
  ),
];

// Cross-check against the selectors themselves: a palette added without its marker
// comments was previously invisible to this whole check.
const declared = [
  ...new Set(
    [...palettesCss.matchAll(/\[data-palette="([\w-]+)"\]/g)].map((m) => m[1]),
  ),
];
const unmarked = declared.filter((n) => !names.includes(n));
if (unmarked.length) {
  throw new Error(
    `palette(s) ${unmarked.join(", ")} declared but missing ` +
      `/* palette:<name>:light|dark */ markers, so they are never contrast-checked`,
  );
}
if (names.length < 5)
  throw new Error(`expected at least 5 palettes, found ${names.length}`);

const lum = (hex) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [l, d] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l + 0.05) / (d + 0.05);
};

// [foreground, background, minimum] — 4.5 for text (WCAG AA), 1.2 for hairline rules
const pairs = [
  ["ink", "paper", 4.5],
  ["ink", "surface", 4.5],
  ["ink", "raised", 4.5],
  ["ink-muted", "paper", 4.5],
  ["ink-muted", "surface", 4.5],
  ["ink-muted", "raised", 4.5],
  ["accent", "paper", 4.5],
  ["accent", "surface", 4.5],
  ["accent", "raised", 4.5],
  ["accent-hover", "paper", 4.5],
  ["on-accent", "accent", 4.5],
  ["rule", "paper", 1.2],
  // Gilt is decorative, never body text: the 3.0 floor is the graphical-object rule.
  ["gilt", "paper", 3.0],
  ["gilt", "surface", 3.0],
];

let failed = 0;
const schemes = [
  ["default", base.light, "light"],
  ["default", base.dark, "dark"],
];
for (const name of names) {
  for (const mode of ["light", "dark"]) {
    schemes.push([
      name,
      { ...base[mode], ...tokens(palettesCss, `palette:${name}:${mode}`) },
      mode,
    ]);
  }
}

for (const [name, t, mode] of schemes) {
  for (const [fg, bg, min] of pairs) {
    if (!t[fg] || !t[bg])
      throw new Error(`${name}/${mode}: missing token ${!t[fg] ? fg : bg}`);
    const r = ratio(t[fg], t[bg]);
    if (r < min) {
      failed++;
      console.log(
        `FAIL ${name}/${mode}: ${fg} on ${bg} = ${r.toFixed(2)} (min ${min})`,
      );
    }
  }
}

if (failed) {
  console.error(`\n${failed} contrast pair(s) below minimum`);
  process.exit(1);
}
console.log(
  `all contrast pairs pass: ${schemes.length} schemes x ${pairs.length} pairs`,
);
