export interface RequiredSetting {
  name: string;
  description: string;
}

/** Settings the app can't run without. Optional ones (Gmail, cron) are in .env.example. */
export const REQUIRED_SETTINGS: RequiredSetting[] = [
  { name: "NEXT_PUBLIC_SUPABASE_URL", description: "Your Supabase project URL (Project Settings → API Keys)" },
  { name: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", description: "Your Supabase publishable key (same page)" },
  { name: "DATABASE_URL", description: "Postgres connection string (Connect → Transaction pooler)" },
  { name: "ALLOWED_EMAILS", description: "Comma-separated emails allowed to sign in" },
];

type Env = Record<string, string | undefined>;

/** Names only, never values, so this is safe to show on a page. */
export function missingSettings(env: Env = process.env): RequiredSetting[] {
  return REQUIRED_SETTINGS.filter((setting) => !env[setting.name]?.trim());
}
