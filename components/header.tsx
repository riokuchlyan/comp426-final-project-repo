"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AudioLines, LogOut } from "lucide-react";
import { useState } from "react";
import { api } from "@/utils/trpc/api";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { Button } from "./ui/button";

export default function Header({ configured }: { configured: boolean }) {
  const path = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const utils = api.useUtils();
  const { data: profile } = api.profiles.me.useQuery(undefined, {
    enabled: configured,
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
          {profile ? (
            <>
              <Link href="/account" className="profile-link">
                {profile.name}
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
          ) : (
            <>
              <Link className="login-link" href="/login">
                Log in
              </Link>
              <Link className="button button-primary" href="/signup">
                Get started <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}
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
