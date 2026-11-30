"use client";

import { useState } from "react";
import type { SoundPad } from "@/server/models/types";
import { colors, PadSettings } from "@/server/models/inputs";
import { Button } from "./ui/button";
import { Modal } from "./ui/modal";
import { ErrorMessage } from "./ui/feedback";

export default function PadEditor({
  pad,
  onSave,
  onClose,
}: {
  pad: SoundPad;
  onSave: (pad: SoundPad) => Promise<void>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(pad);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = PadSettings.safeParse(draft);
    if (!result.success) {
      const field = result.error.issues[0].path[0];
      setError(
        field === "shortcut"
          ? "Use a single letter or number as the shortcut."
          : `Enter a pad ${String(field)}.`,
      );
      return;
    }
    setSaving(true);
    try {
      await onSave({ ...draft, ...result.data });
      onClose();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Couldn't save this pad.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Edit pad" onClose={onClose}>
      <form onSubmit={save} className="form-stack">
        <label>
          Pad label
          <input
            maxLength={30}
            required
            value={draft.label}
            onChange={(event) =>
              setDraft({ ...draft, label: event.target.value })
            }
          />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label>
            Emoji
            <input
              required
              maxLength={12}
              value={draft.emoji}
              onChange={(event) =>
                setDraft({ ...draft, emoji: event.target.value })
              }
            />
          </label>
          <label>
            Keyboard shortcut
            <input
              maxLength={1}
              pattern="[a-zA-Z0-9]"
              placeholder="None"
              value={draft.shortcut ?? ""}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  shortcut: event.target.value.toLowerCase() || null,
                })
              }
            />
          </label>
        </div>
        <fieldset>
          <legend>Pad color</legend>
          <div className="color-options">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                className={`color-option pad-${color}`}
                aria-label={color}
                aria-pressed={draft.color === color}
                onClick={() => setDraft({ ...draft, color })}
              >
                {draft.color === color ? "✓" : ""}
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          Pad volume · {Math.round(draft.volume * 100)}%
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={draft.volume}
            onChange={(event) =>
              setDraft({ ...draft, volume: Number(event.target.value) })
            }
          />
        </label>
        <ErrorMessage message={error} />
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </Modal>
  );
}
