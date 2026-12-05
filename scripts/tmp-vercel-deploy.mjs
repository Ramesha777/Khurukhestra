import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const pairs = [];
for (const line of raw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const idx = trimmed.indexOf("=");
  if (idx < 1) continue;
  const key = trimmed.slice(0, idx).trim();
  let value = trimmed.slice(idx + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  if (!key || !value || key === "APP_BASE_URL") continue;
  if (/[&|<>^%\r\n"]/.test(value)) {
    process.stderr.write(`Skipped deploy because ${key} contains a character the shell would treat specially.\n`);
    process.exit(1);
  }
  pairs.push([key, value]);
}

const secrets = pairs.map(([, value]) => value).filter((value) => value.length >= 4).sort((a, b) => b.length - a.length);
function redact(text) {
  let out = String(text);
  for (const secret of secrets) out = out.split(secret).join("[redacted]");
  return out.replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[redacted]");
}

const args = ["--yes", "vercel", "deploy", "--temporary", "--yes", "--prod", "--force", "--logs"];
for (const [key, value] of pairs) args.push("--env", `${key}=${value}`);

const child = spawn("npx.cmd", args, {
  cwd: fileURLToPath(new URL("..", import.meta.url)),
  shell: true,
  windowsHide: true,
});

child.stdout.on("data", (chunk) => process.stdout.write(redact(chunk)));
child.stderr.on("data", (chunk) => process.stderr.write(redact(chunk)));
child.on("error", (error) => {
  process.stderr.write(redact(error.message));
  process.exit(1);
});
child.on("exit", (code) => process.exit(code ?? 1));
