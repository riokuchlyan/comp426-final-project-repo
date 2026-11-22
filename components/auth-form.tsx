"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/utils/trpc/api";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { Button } from "./ui/button";
import { ErrorMessage } from "./ui/feedback";

type AuthMode = "login" | "signup" | "forgot" | "reset";
const titles = {
  login: "Welcome back.",
  signup: "Join the chaos.",
  forgot: "Forgot your password?",
  reset: "A fresh start.",
};

export default function AuthForm({
  mode,
  configured,
  notice,
}: {
  mode: AuthMode;
  configured: boolean;
  notice?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const utils = api.useUtils();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const signedIn = async () => {
    queryClient.clear();
    await utils.profiles.me.fetch();
    router.replace("/boards");
    router.refresh();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const supabase = createSupabaseComponentClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        if (data.session) await signedIn();
        else
          setMessage(
            "Check your email for a confirmation link, then come back and log in.",
          );
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        await signedIn();
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
          },
        );
        if (error) throw error;
        setMessage(
          "If an account exists for that email, a password reset link is on its way.",
        );
      } else {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        await signedIn();
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-layout">
      <aside className="auth-art">
        <span className="auth-emoji" aria-hidden="true">
          🎛️
        </span>
        <h2>
          Your jokes.
          <br />
          Your buttons.
        </h2>
        <p>
          Make a board for your friends, your game night, or absolutely no
          reason.
        </p>
        <span className="eyebrow">A LITTLE LOUD. A LOT OF FUN.</span>
      </aside>
      <section className="auth-form">
        <h1>{titles[mode]}</h1>
        {!configured ? (
          <div className="form-stack">
            <p>
              Accounts aren&apos;t available on this preview yet. The playground
              is ready to try.
            </p>
            <Link className="button button-primary" href="/">
              Try the playground
            </Link>
          </div>
        ) : (
          <form className="form-stack" onSubmit={submit}>
            {notice && (
              <p className="error-message" role="alert">
                That email link expired or could not be verified. Request a new
                one or try logging in.
              </p>
            )}
            {mode === "signup" && (
              <label>
                Display name
                <input
                  autoComplete="nickname"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={40}
                  required
                  placeholder="What should we call you?"
                />
              </label>
            )}
            {mode !== "reset" && (
              <label>
                Email
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  placeholder="you@example.com"
                />
              </label>
            )}
            {mode !== "forgot" && (
              <label>
                Password
                <input
                  type="password"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  minLength={8}
                  maxLength={72}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  placeholder="At least 8 characters"
                />
              </label>
            )}
            {mode === "login" && (
              <Link href="/forgot-password" className="text-link">
                Forgot password?
              </Link>
            )}
            <ErrorMessage message={error} />
            {message && (
              <p className="success-message" role="status">
                {message}
              </p>
            )}
            <Button type="submit" variant="primary" disabled={busy}>
              {busy
                ? "One sec…"
                : mode === "signup"
                  ? "Create account"
                  : mode === "forgot"
                    ? "Send reset link"
                    : mode === "reset"
                      ? "Save password"
                      : "Log in"}
            </Button>
          </form>
        )}
        <p className="auth-switch">
          {mode === "signup" ? (
            <>
              Already here? <Link href="/login">Log in</Link>
            </>
          ) : mode === "login" ? (
            <>
              New around here? <Link href="/signup">Create an account</Link>
            </>
          ) : (
            <Link href="/login">Back to log in</Link>
          )}
        </p>
      </section>
    </div>
  );
}
