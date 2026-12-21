const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const required = [
  "server.js",
  "public/index.html",
  "public/styles.css",
  "public/app.js",
  "public/assets/piston-works-logo.png",
  "public/assets/piston-works-original.png",
  "public/assets/favicon-32.png",
  "public/fonts/bricolage.woff2",
  "public/fonts/figtree.woff2",
];

const forbidden = [
  /\bpromoter\b/i,
  /just starting/i,
  /starting out/i,
  /from the beginning/i,
  /partners with a few selected venues/i,
];

function fail(message) {
  console.error(`Build failed: ${message}`);
  process.exit(1);
}

for (const file of required) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) fail(`missing ${file}`);
}

const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "public/styles.css"), "utf8");
const js = fs.readFileSync(path.join(root, "public/app.js"), "utf8");
const copy = `${html}\n${js}`;

for (const pattern of forbidden) {
  if (pattern.test(copy)) fail(`forbidden brand language matched ${pattern}`);
}

if (!html.includes("Brisbane Hard Techno")) fail("hero headline missing");
if (!html.includes("mailto:zane@pistonworks.com.au?subject=Piston%20Works%20Crew")) {
  fail("crew mailto missing");
}
if (!html.includes("© 2026 Piston Works")) fail("footer year missing");
if (!html.includes('width="624"') || !html.includes('height="678"')) {
  fail("logo dimensions missing");
}
if (/object-fit:\s*fill/.test(css) || /transform:\s*scaleX/.test(css)) {
  fail("logo distortion risk in CSS");
}

const check = spawnSync(process.execPath, ["--check", path.join(root, "server.js")], {
  encoding: "utf8",
});
if (check.status !== 0) fail(check.stderr || "server.js syntax error");

const jsCheck = spawnSync(process.execPath, ["--check", path.join(root, "public/app.js")], {
  encoding: "utf8",
});
if (jsCheck.status !== 0) fail(jsCheck.stderr || "app.js syntax error");

console.log("Build OK");
