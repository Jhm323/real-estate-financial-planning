"use client";

import { useActionState } from "react";
import { signInAction, type LoginState } from "@/app/login/actions";
import "./LoginForm.css";

const INITIAL_STATE: LoginState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signInAction, INITIAL_STATE);

  return (
    <form className="login-form" action={formAction}>
      <input type="hidden" name="next" defaultValue={next} />
      <label className="login-form__field">
        <span className="login-form__label">Email</span>
        <input className="login-form__input" type="email" name="email" autoComplete="email" required />
      </label>
      <label className="login-form__field">
        <span className="login-form__label">Password</span>
        <input className="login-form__input" type="password" name="password" autoComplete="current-password" required />
      </label>
      {state.error && (
        <p className="login-form__error" role="alert">
          {state.error}
        </p>
      )}
      <button className="login-form__submit" type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
