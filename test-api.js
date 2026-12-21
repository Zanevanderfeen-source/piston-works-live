const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dataFile = path.join(root, "data", "submissions.json");
const port = 3456;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  if (fs.existsSync(dataFile)) fs.unlinkSync(dataFile);

  const child = spawn(process.execPath, ["server.js"], {
    cwd: root,
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let ready = false;
  child.stdout.on("data", (chunk) => {
    if (String(chunk).includes("Piston Works running")) ready = true;
  });

  for (let i = 0; i < 40 && !ready; i += 1) await wait(50);
  if (!ready) {
    child.kill();
    throw new Error("server did not start");
  }

  const bad = await fetch(`http://127.0.0.1:${port}/api/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "A", email: "nope" }),
  });
  if (bad.status !== 400) throw new Error("expected validation failure");

  const good = await fetch(`http://127.0.0.1:${port}/api/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Fan",
      email: "fan@example.com",
      contact: "@pistonfan",
    }),
  });
  if (!good.ok) throw new Error("expected successful signup");

  const stored = JSON.parse(fs.readFileSync(dataFile, "utf8"));
  if (stored.length !== 1 || stored[0].email !== "fan@example.com") {
    throw new Error("submission was not stored");
  }

  const home = await fetch(`http://127.0.0.1:${port}/`);
  const html = await home.text();
  if (!html.includes("Piston Works")) throw new Error("homepage missing brand");

  child.kill();
  fs.unlinkSync(dataFile);
  console.log("API tests OK");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
