// Dev helper: full-page screenshots in light and dark, at desktop and phone widths.
//
//   node tools/screenshot.mjs http://localhost:1515/ out-dir [name]
//
// Drives headless Chrome over CDP directly: Chrome's --blink-settings colour-scheme
// flag is unreliable, and Emulation.setEmulatedMedia is not.
import { spawn } from "node:child_process";
import { mkdir, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";

const [url = "http://localhost:1515/", outDir = "screens", name = "page"] =
  process.argv.slice(2);

const CHROME =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PROFILE = join(outDir, ".chrome-profile");

const viewports = [
  { label: "desktop", width: 1280, height: 900 },
  { label: "phone", width: 390, height: 844 },
];
const schemes = ["light", "dark"];

await mkdir(outDir, { recursive: true });

// Port 0 lets Chrome pick a free port; the endpoint is read back from its stderr so we
// can never attach to somebody else's already-running browser.
const chrome = spawn(CHROME, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--remote-debugging-port=0",
  `--user-data-dir=${PROFILE}`,
  "about:blank",
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const port = await new Promise((resolve, reject) => {
  let buffer = "";
  const timer = setTimeout(
    () => reject(new Error("Chrome did not report a devtools port")),
    15000,
  );
  chrome.stderr.on("data", (chunk) => {
    buffer += chunk;
    const match = buffer.match(
      /DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//,
    );
    if (match) {
      clearTimeout(timer);
      resolve(match[1]);
    }
  });
});

async function target() {
  for (let i = 0; i < 50; i++) {
    const list = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) =>
      r.json(),
    );
    const page = list.find((t) => t.type === "page");
    if (page) return page.webSocketDebuggerUrl;
    await sleep(200);
  }
  throw new Error("headless Chrome did not expose a page target");
}

const ws = new WebSocket(await target());
await new Promise((resolve) =>
  ws.addEventListener("open", resolve, { once: true }),
);

let nextId = 0;
const pending = new Map();
ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  const entry = pending.get(msg.id);
  if (!entry) return;
  pending.delete(msg.id);
  msg.error
    ? entry.reject(new Error(msg.error.message))
    : entry.resolve(msg.result);
});

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

await send("Page.enable");

for (const scheme of schemes) {
  for (const view of viewports) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: view.width,
      height: view.height,
      deviceScaleFactor: 1,
      mobile: view.label === "phone",
    });
    await send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-color-scheme", value: scheme }],
    });
    await send("Page.navigate", { url });
    await sleep(1200);
    // SCROLL_Y lets a capture show scroll-dependent chrome, such as the running head.
    if (process.env.SCROLL_Y) {
      await send("Runtime.evaluate", {
        expression: `window.scrollTo(0, ${Number(process.env.SCROLL_Y)})`,
      });
      await sleep(600);
    }
    const { data } = await send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: !process.env.SCROLL_Y,
    });
    const file = join(outDir, `${name}-${scheme}-${view.label}.png`);
    await writeFile(file, Buffer.from(data, "base64"));
    console.log(file);
  }
}

ws.close();
chrome.kill();
await sleep(500);
// Chrome may still be flushing its profile; a leftover temp dir is not worth failing on.
await rm(PROFILE, { recursive: true, force: true }).catch(() => {});
