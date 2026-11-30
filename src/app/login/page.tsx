import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm/LoginForm";
import { safeNextPath } from "@/lib/auth/config";
import "./login-page.css";

export const metadata: Metadata = { title: "Sign in · House Planning" };

async function LoginContent({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={safeNextPath(Array.isArray(next) ? next[0] : next)} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="login-page">
      <h1 className="login-page__title">Sign in</h1>
      <p className="login-page__intro">This site is private. Sign in with an invited account.</p>
      <Suspense fallback={null}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
