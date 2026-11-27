import { existsSync } from "node:fs";
import { join } from "node:path";
import { cacheDir, legacyCacheDir } from "./cache";

// Use the pinned shell when it was installed for Chat Polish or Mineral Light.
const VERSION = "156.0.8078.47";
const PLATFORM = (
  { "darwin-arm64": "mac-arm64", "darwin-x64": "mac-x64", "linux-arm64": "linux-arm64", "linux-x64": "linux64", "win32-ia32": "win32", "win32-x64": "win64" } as Record<string, string>
)[`${process.platform}-${process.arch}`];

export function headlessShell() {
  if (!PLATFORM) return undefined;
  const binary = `chrome-headless-shell${process.platform === "win32" ? ".exe" : ""}`;
  return [cacheDir(), legacyCacheDir()]
    .map((dir) => join(dir, "chrome-headless-shell", VERSION, `chrome-headless-shell-${PLATFORM}`, binary))
    .find((path) => existsSync(path));
}
