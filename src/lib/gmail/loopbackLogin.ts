import { randomBytes } from "node:crypto";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { OAuth2Client } from "google-auth-library";
import type { ClientSecrets } from "./credentials";

const LOGIN_TIMEOUT_MS = 5 * 60 * 1000;

function listen(server: http.Server): Promise<number> {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port));
  });
}

/** Waits for Google to redirect back with ?code=…, checking state to block forged callbacks. */
function waitForCode(server: http.Server, state: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out waiting for Google sign-in.")), LOGIN_TIMEOUT_MS);

    server.on("request", (req, res) => {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      const code = url.searchParams.get("code");
      const error = url.searchParams.get("error");
      if (!code && !error) return void res.writeHead(404).end();

      const ok = Boolean(code) && url.searchParams.get("state") === state;
      res.writeHead(ok ? 200 : 400, { "Content-Type": "text/plain" });
      res.end(ok ? "Got it. You can close this tab and go back to the terminal." : "Sign-in failed. Check the terminal.");
      clearTimeout(timer);

      if (ok && code) resolve(code);
      else reject(new Error(error ? `Google sign-in error: ${error}` : "Sign-in state mismatch."));
    });
  });
}

/**
 * Desktop OAuth: opens a one-shot server on 127.0.0.1, sends the user to Google,
 * and exchanges the returned code for tokens.
 */
export async function loopbackLogin(
  secrets: ClientSecrets,
  scopes: string[],
  showUrl: (url: string) => void,
): Promise<OAuth2Client> {
  const server = http.createServer();
  try {
    const port = await listen(server);
    const client = new OAuth2Client({
      clientId: secrets.client_id,
      clientSecret: secrets.client_secret,
      redirectUri: `http://127.0.0.1:${port}`,
    });
    const state = randomBytes(16).toString("hex");

    showUrl(client.generateAuthUrl({ access_type: "offline", prompt: "consent", scope: scopes, state }));
    const { tokens } = await client.getToken(await waitForCode(server, state));
    client.setCredentials(tokens);
    return client;
  } finally {
    server.close();
  }
}
