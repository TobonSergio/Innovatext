/**
 * Renders the example screens in scripts/assets/*.html to WebP images in
 * src/assets/img/galeria/. Uses the locally installed Google Chrome through
 * playwright-core (no browser download).
 *
 *   npm run assets            render every template
 *   npm run assets -- web     only templates whose name contains "web"
 *
 * Each template is an 800x500 canvas. All brands, people and figures in them
 * are fictional; the landing page labels these images as examples.
 */
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const here = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(here, "assets");
const OUTPUT = path.join(here, "..", "src", "assets", "img", "galeria");
const SIZE = { width: 800, height: 500 };
const SCALE = 1.5; // 1200x750: sharp at 2x for the sizes the page uses
const QUALITY = 0.86;

const filter = process.argv[2] ?? "";
const templates = (await readdir(SOURCE)).filter((f) => f.endsWith(".html") && f.includes(filter));
if (!templates.length) throw new Error(`No templates match "${filter}" in ${SOURCE}`);
await mkdir(OUTPUT, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: SIZE, deviceScaleFactor: SCALE });
  const encoder = await browser.newPage();

  for (const file of templates) {
    await page.setViewportSize(SIZE);
    await page.goto(pathToFileURL(path.join(SOURCE, file)).href, { waitUntil: "networkidle" });

    // A template can declare its own canvas and destination:
    // <meta name="canvas" content="1200x630" data-out="../../public/og.jpg">
    const custom = await page.evaluate(() => {
      const meta = document.querySelector('meta[name="canvas"]');
      if (!meta) return null;
      const [width, height] = meta.content.split("x").map(Number);
      return { width, height, out: meta.dataset.out };
    });
    if (custom) await page.setViewportSize({ width: custom.width, height: custom.height });

    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode()));
    });
    const png = await page.screenshot({ type: "png" });

    const target = custom?.out
      ? path.resolve(SOURCE, custom.out)
      : path.join(OUTPUT, file.replace(/\.html$/, ".webp"));
    const type = target.endsWith(".jpg") ? "image/jpeg" : "image/webp";

    // Chrome encodes WebP and JPEG natively, so no image library is needed.
    const encoded = await encoder.evaluate(
      async ({ data, quality, type }) => {
        const img = new Image();
        img.src = `data:image/png;base64,${data}`;
        await img.decode();
        const canvas = new OffscreenCanvas(img.width, img.height);
        canvas.getContext("2d").drawImage(img, 0, 0);
        const blob = await canvas.convertToBlob({ type, quality });
        const bytes = new Uint8Array(await blob.arrayBuffer());
        let binary = "";
        for (const b of bytes) binary += String.fromCharCode(b);
        return btoa(binary);
      },
      { data: png.toString("base64"), quality: QUALITY, type }
    );

    const buffer = Buffer.from(encoded, "base64");
    await writeFile(target, buffer);
    const { width, height } = custom ?? SIZE;
    console.log(`${path.basename(target)}  ${width * SCALE}x${height * SCALE}  ${(buffer.length / 1024).toFixed(0)} KB`);
  }
} finally {
  await browser.close();
}
