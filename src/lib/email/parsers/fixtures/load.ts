import fs from "node:fs";
import path from "node:path";

export const loadFixture = (name: string) =>
  fs.readFileSync(path.join(import.meta.dirname, name), "utf8");
