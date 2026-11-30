"use client";

import { useState } from "react";
import { api } from "@/utils/trpc/api";
import { Button } from "@/components/ui/button";
import { ErrorMessage, Loading } from "@/components/ui/feedback";

export default function AccountPage() {
  const profile = api.profiles.me.useQuery();
  const update = api.profiles.update.useMutation();
  const utils = api.useUtils();
  const [saved, setSaved] = useState(false);
  if (profile.isLoading) return <Loading />;
  return (
    <>
      <div className="page-heading">
        <h1>Your account</h1>
      </div>
      <div className="settings-panel">
        <h2>Display name</h2>
        <p className="muted mt-2 text-sm">
          This name appears on your public boards.
        </p>
        <form
          className="form-stack"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setSaved(false);
            try {
              await update.mutateAsync({
                name: String(data.get("name")).trim(),
              });
              // Board lists and board pages show the owner name too.
              await Promise.all([
                utils.profiles.me.invalidate(),
                utils.boards.invalidate(),
              ]);
              setSaved(true);
            } catch {}
          }}
        >
          <label>
            Name
            <input
              name="name"
              defaultValue={profile.data?.name ?? ""}
              required
              maxLength={40}
            />
          </label>
          <ErrorMessage
            message={profile.error?.message || update.error?.message}
          />
          {saved && (
            <p className="success-message" role="status">
              Name saved.
            </p>
          )}
          <Button variant="primary" type="submit" disabled={update.isPending}>
            {update.isPending ? "Saving…" : "Save name"}
          </Button>
        </form>
      </div>
    </>
  );
}
