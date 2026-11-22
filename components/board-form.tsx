"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { ErrorMessage } from "./ui/feedback";

type BoardValues = { name: string; description: string; isPublic: boolean };

export default function BoardForm({
  initial,
  onSave,
}: {
  initial?: BoardValues;
  onSave: (values: BoardValues) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [isPublic, setIsPublic] = useState(initial?.isPublic ?? false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        isPublic,
      });
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Couldn't save your board.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <form className="form-stack" onSubmit={save}>
      <label>
        Board name
        <input
          required
          maxLength={60}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="The group chat, but louder"
        />
      </label>
      <label>
        Description
        <textarea
          maxLength={240}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What's the occasion?"
        />
      </label>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(event) => setIsPublic(event.target.checked)}
        />
        Make this board public
      </label>
      <p className="field-help">
        Public boards appear in Explore. Anyone with the link can play their
        sounds. Private boards are only visible to you.
      </p>
      <ErrorMessage message={error} />
      <Button variant="primary" type="submit" disabled={saving || !name.trim()}>
        {saving ? "Saving…" : initial ? "Save board" : "Create board"}
      </Button>
    </form>
  );
}
