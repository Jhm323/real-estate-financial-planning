import { OAuth2Client } from "google-auth-library";
import { clientSecretsPath, GMAIL_SCOPES, tokenPath } from "./config";
import { deleteSavedToken, readClientSecrets, readSavedToken, writeSavedToken } from "./credentials";
import { loopbackLogin } from "./loopbackLogin";

function clientFromSavedToken(): OAuth2Client | undefined {
  const saved = readSavedToken(tokenPath());
  if (!saved) return undefined;
  const client = new OAuth2Client({ clientId: saved.client_id, clientSecret: saved.client_secret });
  client.setCredentials({ refresh_token: saved.refresh_token });
  return client;
}

/** Reuses the cached refresh token, or walks through browser sign-in once. */
export async function authorize(showUrl: (url: string) => void): Promise<OAuth2Client> {
  const cached = clientFromSavedToken();
  if (cached) return cached;

  const secrets = readClientSecrets(clientSecretsPath());
  const client = await loopbackLogin(secrets, GMAIL_SCOPES, showUrl);
  const refreshToken = client.credentials.refresh_token;
  if (!refreshToken) throw new Error("Google didn't return a refresh token. Try signing in again.");

  writeSavedToken(tokenPath(), {
    client_id: secrets.client_id,
    client_secret: secrets.client_secret,
    refresh_token: refreshToken,
  });
  return client;
}

/** Google answers "invalid_grant" when a saved login was revoked or expired. */
export const isExpiredLogin = (error: unknown) =>
  error instanceof Error && /invalid_grant/i.test(error.message);

export const forgetLogin = () => deleteSavedToken(tokenPath());
