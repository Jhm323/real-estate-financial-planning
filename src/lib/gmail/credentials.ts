import fs from "node:fs";
import { z } from "zod";

const clientSecretsSchema = z.object({
  installed: z.object({ client_id: z.string().min(1), client_secret: z.string().min(1) }),
});

const savedTokenSchema = z.object({
  client_id: z.string().min(1),
  client_secret: z.string().min(1),
  refresh_token: z.string().min(1),
});

export type ClientSecrets = z.infer<typeof clientSecretsSchema>["installed"];
export type SavedToken = z.infer<typeof savedTokenSchema>;

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function readClientSecrets(file: string): ClientSecrets {
  if (!fs.existsSync(file)) {
    throw new Error(
      `No OAuth client at ${file}. Create a "Desktop app" OAuth client in Google Cloud Console and save its JSON there (see README).`,
    );
  }
  const parsed = clientSecretsSchema.safeParse(readJson(file));
  if (!parsed.success) throw new Error(`${file} isn't a Desktop app OAuth client file.`);
  return parsed.data.installed;
}

export function readSavedToken(file: string): SavedToken | undefined {
  if (!fs.existsSync(file)) return undefined;
  const parsed = savedTokenSchema.safeParse(readJson(file));
  if (!parsed.success) throw new Error(`${file} is invalid. Delete it and sign in again.`);
  return parsed.data;
}

export function writeSavedToken(file: string, token: SavedToken): void {
  // Owner-only: this token can read the mailbox.
  fs.writeFileSync(file, JSON.stringify(token, null, 2), { mode: 0o600 });
}

export function deleteSavedToken(file: string): void {
  if (fs.existsSync(file)) fs.unlinkSync(file);
}
