"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/utils/trpc/api";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { Button } from "./ui/button";
import { ErrorMessage } from "./ui/feedback";

type AuthMode = "login" | "signup";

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

  const signedIn = () => {
    queryClient.clear();
    void utils.profiles.me.prefetch();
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
        if (data.session) signedIn();
        else
          setMessage(
            "Check your email for a confirmation link, then come back and log in.",
          );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        signedIn();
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
      <section className="auth-form">
        <h1>{mode === "signup" ? "Create an account" : "Log in"}</h1>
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
                />
              </label>
            )}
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
            <label>
              Password
              <input
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                placeholder="At least 8 characters"
              />
            </label>
            <ErrorMessage message={error} />
            {message && (
              <p className="success-message" role="status">
                {message}
              </p>
            )}
            <Button type="submit" variant="primary" disabled={busy}>
              {busy
                ? "Please wait…"
                : mode === "signup"
                  ? "Create account"
                  : "Log in"}
            </Button>
          </form>
        )}
        <p className="auth-switch">
          {mode === "signup" ? (
            <>
              Already have an account? <Link href="/login">Log in</Link>
            </>
          ) : (
            <>
              Need an account? <Link href="/signup">Create an account</Link>
            </>
          )}
        </p>
      </section>
    </div>
  );
}
