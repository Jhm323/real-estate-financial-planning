import fs from "node:fs";

/** Next.js loads .env.local for the app; scripts need to do it themselves. */
export function loadEnv(file = ".env.local"): void {
  if (fs.existsSync(file)) process.loadEnvFile(file);
}
