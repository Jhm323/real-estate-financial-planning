import { signOutAction } from "@/app/login/actions";
import { getCurrentUser } from "@/lib/auth/session";
import "./AccountMenu.css";

/** Signed-in email and a sign-out button; nothing when signed out (e.g. on /login). */
export async function AccountMenu() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <form className="account-menu" action={signOutAction}>
      <span className="account-menu__email">{user.email}</span>
      <button className="account-menu__sign-out" type="submit">
        Sign out
      </button>
    </form>
  );
}
