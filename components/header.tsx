"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AudioLines, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/utils/trpc/api";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { Button } from "./ui/button";

export default function Header({ configured }: { configured: boolean }) {
  const path = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const utils = api.useUtils();
  const [userId, setUserId] = useState<string | null | undefined>(
    configured ? undefined : null,
  );
  useEffect(() => {
    if (!configured) return;
    const { data } = createSupabaseComponentClient().auth.onAuthStateChange(
      (_event, session) => setUserId(session?.user.id ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, [configured]);
  const { data: profile } = api.profiles.me.useQuery(undefined, {
    enabled: Boolean(userId),
  });
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);

  const logOut = async () => {
    setLeaving(true);
    const { error } = await createSupabaseComponentClient().auth.signOut();
    if (error) {
      setError(error.message);
      setLeaving(false);
      return;
    }
    await queryClient.cancelQueries();
    queryClient.clear();
    utils.profiles.me.setData(undefined, null);
    router.replace("/");
    router.refresh();
    setLeaving(false);
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="wordmark" aria-label="SoundBite home">
          <span className="brand-icon">
            <AudioLines size={23} strokeWidth={2.5} />
          </span>
          soundbite<span className="brand-dot">.</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          {[
            ["/", "Playground"],
            ["/explore", "Explore"],
            ["/boards", "My boards"],
            ["/library", "My sounds"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={
                path === href ||
                (href === "/boards" && path.startsWith("/boards/"))
                  ? "active"
                  : ""
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          {userId ? (
            <>
              <Link href="/account" className="profile-link">
                {profile?.id === userId ? profile.name : "Account"}
              </Link>
              <Button
                variant="ghost"
                aria-label="Log out"
                disabled={leaving}
                onClick={logOut}
              >
                <LogOut size={18} />
              </Button>
            </>
          ) : userId === null ? (
            <>
              <Link className="login-link" href="/login">
                Log in
              </Link>
              <Link className="button button-primary" href="/signup">
                Get started <span aria-hidden="true">↗</span>
              </Link>
            </>
          ) : null}
        </div>
      </div>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </header>
  );
}
