import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { readPm2Environment } from "./pm2-environment.mjs";

const [pm2Bin, appName, releaseDir] = process.argv.slice(2);
if (!pm2Bin || !appName || !releaseDir) {
  throw new Error("Usage: run-server-telegram-webhook.mjs <pm2-bin> <app-name> <release-dir>");
}

let environment;
try {
  environment = readPm2Environment(pm2Bin, appName, [
    "TELEGRAM_BOT_TOKEN",
    "TELEGRAM_WEBHOOK_SECRET",
  ], resolve(releaseDir, ".env"));
} catch (error) {
  if (
    error instanceof Error &&
    /^(TELEGRAM_BOT_TOKEN|TELEGRAM_WEBHOOK_SECRET) is missing from PM2 process environment$/.test(error.message)
  ) {
    console.warn("Skipping Telegram webhook setup because its server configuration is incomplete.");
    process.exit(0);
  }
  throw error;
}
environment.APP_BASE_URL = "https://darisav.by";
const result = spawnSync(
  process.execPath,
  [resolve(releaseDir, "scripts/set-telegram-webhook.mjs")],
  { cwd: releaseDir, env: { ...process.env, ...environment }, stdio: "inherit" },
);

if (result.error) throw result.error;
if (result.status !== 0) {
  throw new Error(`Telegram webhook setup exited with status ${result.status ?? "unknown"}`);
}
