// Renders public/scroll/dumbbell/{540,960}/NN.webp, the frames the home page's scroll section
// flips through. Run from the repo root: node scripts/scroll-frames/render-dumbbell.cjs
// Needs Playwright (preinstalled Chromium) and python3 with Pillow for the webp encode.
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = process.cwd();
const FRAMES = 40;
const SIZES = [540, 960];
const TYPES = { ".html": "text/html", ".js": "text/javascript" };

const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "frames-"));
  for (const size of SIZES) {
    const page = await browser.newPage({ viewport: { width: size * 2, height: size * 2 } });
    await page.goto(`http://localhost:${port}/scripts/scroll-frames/dumbbell.html?size=${size}`);
    await page.waitForFunction(() => window.ready === true);
    const outDir = path.join(ROOT, "public/scroll/dumbbell", String(size));
    fs.mkdirSync(outDir, { recursive: true });
    for (let i = 0; i < FRAMES; i++) {
      const url = await page.evaluate((p) => window.renderAt(p), i / (FRAMES - 1));
      const png = path.join(tmp, `${size}-${i}.png`);
      fs.writeFileSync(png, Buffer.from(url.split(",")[1], "base64"));
    }
    execFileSync("python3", ["-c", `
import sys, glob
from PIL import Image
tmp, size, out, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
for i in range(n):
    Image.open(f"{tmp}/{size}-{i}.png").resize((int(size), int(size)), Image.LANCZOS).save(f"{out}/{i:02d}.webp", "WEBP", quality=60, method=6)
`, tmp, String(size), outDir, String(FRAMES)]);
    await page.close();
    console.log(size, "done");
  }
  await browser.close();
  server.close();
})();
