import { cp, mkdir, readdir } from "node:fs/promises";

// Only the latin woff2 files are copied: a variable weight axis for the text face, and
// the two static weights Courier Prime needs for labels and code.
const families = {
  "eb-garamond": {
    pkg: "@fontsource-variable/eb-garamond",
    match: (f) => /-latin-wght-(normal|italic)\.woff2$/.test(f),
  },
  "courier-prime": {
    pkg: "@fontsource/courier-prime",
    match: (f) => /-latin-(400|700)-(normal|italic)\.woff2$/.test(f),
  },
};

for (const [name, { pkg, match }] of Object.entries(families)) {
  const src = `node_modules/${pkg}/files`;
  const dest = `static/webfonts/${name}`;
  await mkdir(dest, { recursive: true });
  const files = (await readdir(src)).filter(match);
  if (!files.length) throw new Error(`no latin woff2 found for ${pkg}`);
  for (const f of files) await cp(`${src}/${f}`, `${dest}/${f}`);

  // The OFL requires its text to travel with the font files it covers.
  await cp(`node_modules/${pkg}/LICENSE`, `${dest}/LICENSE.txt`);
  console.log(`${name}: ${files.join(", ")} (+ LICENSE.txt)`);
}
