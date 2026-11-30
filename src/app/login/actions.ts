"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isAllowedEmail, safeNextPath } from "@/lib/auth/config";
import { createSupabaseServerClient } from "@/lib/auth/supabaseServer";

export interface LoginState {
  error?: string;
}

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  password: z.string().min(1).max(200),
});

// One message for every failure, so the form doesn't reveal which emails have accounts.
const GENERIC_ERROR = "That email and password didn't work.";

export async function signInAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = credentialsSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success || !isAllowedEmail(parsed.data.email)) return { error: GENERIC_ERROR };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: GENERIC_ERROR };

  redirect(safeNextPath(formData.get("next")));
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
