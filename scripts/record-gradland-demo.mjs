#!/usr/bin/env node
/**
 * Records a smooth 36-second Computer-in-Use walkthrough video of Gradland
 * by rendering live production pages in local Google Chrome (--headless=new)
 * and encoding smooth 24fps vertical-scroll camera pans via ffmpeg.
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DOCS_MP4 = path.join(REPO_ROOT, "docs/demo/gradland-demo.mp4");
const OUT_PUBLIC_MP4 = path.join(REPO_ROOT, "public/demos/gradland-demo.mp4");
const OUT_POSTER = path.join(REPO_ROOT, "docs/demo/gradland-poster.png");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const APP_PORT = 4178;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForHttp(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      // booting
    }
    await sleep(300);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

/**
 * Tiny proxy in front of `next start` that sets the `cookies-consent=essential`
 * cookie cleanly (suppressing the first-visit banner during demo capture) and
 * supports `?_demo_theme=dark` + clean bottom caption bar for the walkthrough.
 */
function startDemoProxy(upstreamPort) {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const urlObj = new URL(req.url || "/", `http://127.0.0.1:${upstreamPort}`);
      const demoTheme = urlObj.searchParams.get("_demo_theme");
      const demoCaption = urlObj.searchParams.get("_demo_caption");
      urlObj.searchParams.delete("_demo_theme");
      urlObj.searchParams.delete("_demo_caption");

      try {
        const upstream = await fetch(urlObj.toString(), {
          method: req.method,
          headers: {
            cookie: `cookies-consent=essential${req.headers.cookie ? `; ${req.headers.cookie}` : ""}`,
            accept: req.headers.accept || "*/*",
          },
        });
        const ct = upstream.headers.get("content-type") || "";
        const headers = {};
        for (const [k, v] of upstream.headers.entries()) {
          if (!["content-encoding", "content-length", "transfer-encoding", "strict-transport-security"].includes(k.toLowerCase())) {
            headers[k] = v;
          }
        }
        headers["set-cookie"] = "cookies-consent=essential; Path=/; SameSite=Lax";

        if (ct.includes("text/html")) {
          let html = await upstream.text();
          const injectScript = `
            <script>
              document.cookie = "cookies-consent=essential; path=/; SameSite=Lax";
              ${demoTheme === "dark" ? 'localStorage.setItem("theme","dark");document.documentElement.setAttribute("data-theme","dark");' : 'localStorage.setItem("theme","light");document.documentElement.setAttribute("data-theme","light");'}
            </script>
            ${demoCaption ? `<style>[role="dialog"][aria-label="Cookie preferences"]{display:none!important;}</style>` : ""}
          `;
          html = html.replace("</head>", `${injectScript}</head>`);
          res.writeHead(upstream.status, headers);
          res.end(html);
        } else {
          const buf = Buffer.from(await upstream.arrayBuffer());
          res.writeHead(upstream.status, headers);
          res.end(buf);
        }
      } catch (err) {
        res.writeHead(502);
        res.end(String(err));
      }
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, proxyUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function captureChromePng(url, outFile, width, height) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      CHROME,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        `--window-size=${width},${height}`,
        "--virtual-time-budget=3000",
        "--hide-scrollbars",
        `--screenshot=${outFile}`,
        url,
      ],
      { stdio: ["ignore", "pipe", "pipe"] },
    );
    let stderr = "";
    child.stderr.on("data", (d) => { stderr += d.toString(); });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`Chrome screenshot timeout for ${url}`));
    }, 30_000);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0 || !fs.existsSync(outFile)) {
        reject(new Error(`Chrome screenshot failed for ${url}: ${stderr}`));
      } else {
        resolve();
      }
    });
  });
}

async function main() {
  fs.mkdirSync(path.dirname(OUT_DOCS_MP4), { recursive: true });
  fs.mkdirSync(path.dirname(OUT_PUBLIC_MP4), { recursive: true });

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "gl-demo-work-"));
  const nextServer = spawn(
    path.join(REPO_ROOT, "node_modules/.bin/next"),
    ["start", "-H", "127.0.0.1", "-p", String(APP_PORT)],
    {
      cwd: REPO_ROOT,
      env: { ...process.env, PATH: `/opt/homebrew/opt/node/bin:${process.env.PATH}` },
      stdio: "ignore",
    },
  );
  const { server: proxy, proxyUrl } = await startDemoProxy(APP_PORT);

  try {
    await waitForHttp(`http://127.0.0.1:${APP_PORT}/`);

    // Capture crisp poster (exact 1280x800 above-the-fold view)
    await captureChromePng(`${proxyUrl}/?_demo_theme=light&_demo_caption=1`, OUT_POSTER, 1280, 800);
    console.log("Captured poster:", OUT_POSTER);

    const scenes = [
      { id: "s1_home_light", path: "/?_demo_theme=light&_demo_caption=1", height: 1550, secs: 8 },
      { id: "s2_home_dark",  path: "/?_demo_theme=dark&_demo_caption=1",  height: 1350, secs: 6 },
      { id: "s3_salary",     path: "/au-insights/salary-checker?_demo_theme=light&_demo_caption=1", height: 1500, secs: 8 },
      { id: "s4_insights",   path: "/au-insights?_demo_theme=light&_demo_caption=1", height: 1500, secs: 7 },
      { id: "s5_interview",  path: "/interview-prep?_demo_theme=light&_demo_caption=1", height: 1500, secs: 7 },
    ];

    const clipPaths = [];
    for (const sc of scenes) {
      const png = path.join(workDir, `${sc.id}.png`);
      const mp4 = path.join(workDir, `${sc.id}.mp4`);
      console.log(`Capturing ${sc.id} (${sc.path})...`);
      await captureChromePng(`${proxyUrl}${sc.path}`, png, 1280, sc.height);

      const panDist = Math.max(0, sc.height - 800);
      // Smooth ease-in-out scroll pan from top (y=0) down to (y=panDist) across scene duration
      const filter = `scale=1280:${sc.height},crop=1280:800:0:'round(${panDist}*clip((t-0.9)/${(sc.secs - 1.8).toFixed(2)},0,1))',fade=t=in:st=0:d=0.35,fade=t=out:st=${(sc.secs - 0.35).toFixed(2)}:d=0.35`;
      const ff = spawnSync(
        "ffmpeg",
        [
          "-y",
          "-loop", "1",
          "-framerate", "24",
          "-t", String(sc.secs),
          "-i", png,
          "-vf", filter,
          "-c:v", "libx264",
          "-preset", "medium",
          "-crf", "23",
          "-pix_fmt", "yuv420p",
          mp4,
        ],
        { stdio: "pipe", encoding: "utf-8" },
      );
      if (ff.status !== 0) {
        throw new Error(`ffmpeg scene ${sc.id} failed: ${ff.stderr}`);
      }
      clipPaths.push(mp4);
    }

    const concatFile = path.join(workDir, "concat.txt");
    fs.writeFileSync(concatFile, clipPaths.map((p) => `file '${p}'`).join("\n"));

    const merge = spawnSync(
      "ffmpeg",
      [
        "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", concatFile,
        "-c", "copy",
        "-movflags", "+faststart",
        OUT_DOCS_MP4,
      ],
      { stdio: "pipe", encoding: "utf-8" },
    );
    if (merge.status !== 0) {
      throw new Error(`ffmpeg concat failed: ${merge.stderr}`);
    }

    fs.copyFileSync(OUT_DOCS_MP4, OUT_PUBLIC_MP4);
    const kb = Math.round(fs.statSync(OUT_DOCS_MP4).size / 1024);
    console.log(`Saved Gradland demo MP4 (${kb} KB, 36s, 24fps): ${OUT_DOCS_MP4}`);
    console.log(`Copied to public/: ${OUT_PUBLIC_MP4}`);
  } finally {
    proxy.close();
    nextServer.kill("SIGKILL");
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
