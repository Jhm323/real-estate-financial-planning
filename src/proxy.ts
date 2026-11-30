import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { verifiedUser } from "@/lib/auth/claims";
import { supabaseConfig } from "@/lib/auth/config";
import { missingSettings } from "@/lib/setup/requiredSettings";

// /api/cron/ checks Vercel's CRON_SECRET itself, so it bypasses the login redirect.
const PUBLIC_PATHS = ["/login", "/privacy", "/api/cron/"];

// Reachable before the app is configured.
const SETUP_PATHS = ["/setup", "/privacy"];

/** Before setup, show the setup page everywhere instead of crashing. */
function setupResponse(request: NextRequest): NextResponse {
  const path = request.nextUrl.pathname;
  if (SETUP_PATHS.some((allowed) => path.startsWith(allowed))) return NextResponse.next();
  return NextResponse.rewrite(new URL("/setup", request.url));
}

/**
 * Refreshes the Supabase session cookie on every request and sends signed-out
 * visitors to /login. This is the first line only; pages and actions also call requireUser().
 */
export async function proxy(request: NextRequest) {
  if (missingSettings().length > 0) return setupResponse(request);

  let response = NextResponse.next({ request });
  const { url, publishableKey } = supabaseConfig();

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const signedIn = (await verifiedUser(supabase)) !== null;
  const isPublic = PUBLIC_PATHS.some((path) => request.nextUrl.pathname.startsWith(path));

  if (!signedIn && !isPublic) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  // Skip static files, images and the map worker so they load without a session check.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|vendor/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
