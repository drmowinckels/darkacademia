// Generates the base image each social share card is drawn onto: one per palette,
// 1200x630, parchment with an accent edge. Hugo has no canvas primitive, so the base
// has to exist as a file; Hugo then draws the title onto it with images.Text.
//
// Colours are read from assets/css/palettes.css so there is one source of truth, and
// written alongside to data/share_card.json for the template to pick up.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { deflateSync } from "node:zlib";

const WIDTH = 1200;
const HEIGHT = 630;
const BAR = 16;

const tokensCss = await readFile("assets/css/tokens.css", "utf8");
const palettesCss = await readFile("assets/css/palettes.css", "utf8");

const scope = (css, label) => {
  const m = css.match(
    new RegExp(`/\\* ${label} \\*/([\\s\\S]*?)/\\* end ${label} \\*/`),
  );
  if (!m) throw new Error(`token scope "${label}" not found`);
  return Object.fromEntries(
    [...m[1].matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((t) => [
      t[1],
      t[2],
    ]),
  );
};

const base = scope(tokensCss, "light");
const names = [
  ...new Set(
    [...palettesCss.matchAll(/\/\* palette:(\w+):light \*\//g)].map(
      (m) => m[1],
    ),
  ),
];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};

function card(paper, accent, rule) {
  const [pr, pg, pb] = rgb(paper);
  const [ar, ag, ab] = rgb(accent);
  const [rr, rg, rb] = rgb(rule);
  const raw = Buffer.alloc(HEIGHT * (1 + WIDTH * 3));
  let o = 0;
  for (let y = 0; y < HEIGHT; y++) {
    raw[o++] = 0; // filter: none
    for (let x = 0; x < WIDTH; x++) {
      let c;
      if (x < BAR)
        c = [ar, ag, ab]; // accent edge
      else if (x === BAR || y === 0 || y === HEIGHT - 1 || x === WIDTH - 1)
        c = [rr, rg, rb];
      else c = [pr, pg, pb];
      raw[o++] = c[0];
      raw[o++] = c[1];
      raw[o++] = c[2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(WIDTH, 0);
  ihdr.writeUInt32BE(HEIGHT, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // truecolour
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

await mkdir("assets/images/share", { recursive: true });
await mkdir("data", { recursive: true });

const meta = {};
for (const name of names) {
  const t = { ...base, ...scope(palettesCss, `palette:${name}:light`) };
  await writeFile(
    `assets/images/share/${name}.png`,
    card(t.paper, t.accent, t.rule),
  );
  meta[name] = {
    ink: t.ink,
    muted: t["ink-muted"],
    accent: t.accent,
    gilt: t.gilt,
  };
  console.log(`assets/images/share/${name}.png`);
}
await writeFile("data/share_card.json", JSON.stringify(meta, null, 2) + "\n");
console.log("data/share_card.json");
