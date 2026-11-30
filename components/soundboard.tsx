"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pencil, Square, Trash2, Volume2 } from "lucide-react";
import type { SoundPad } from "@/server/models/types";
import { Button } from "./ui/button";
import { ErrorMessage } from "./ui/feedback";
import PadEditor from "./pad-editor";

type SoundboardProps = {
  pads: SoundPad[];
  onUpdate?: (pad: SoundPad) => Promise<void>;
  onRemove?: (pad: SoundPad) => void;
};

export default function Soundboard({
  pads,
  onUpdate,
  onRemove,
}: SoundboardProps) {
  const players = useRef(new Map<string, HTMLAudioElement>());
  const [playing, setPlaying] = useState<string[]>([]);
  const [volume, setVolume] = useState(0.7);
  const [overlap, setOverlap] = useState(true);
  const [editing, setEditing] = useState<SoundPad | null>(null);
  const [error, setError] = useState("");

  const stopAll = useCallback(() => {
    players.current.forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
    players.current.clear();
    setPlaying([]);
  }, []);

  useEffect(() => {
    const current = players.current;
    return () => {
      current.forEach((audio) => audio.pause());
      current.clear();
    };
  }, []);

  useEffect(() => {
    players.current.forEach((audio, id) => {
      const pad = pads.find((pad) => pad.soundId === id);
      if (pad) audio.volume = volume * pad.volume;
      else {
        audio.pause();
        players.current.delete(id);
      }
    });
  }, [volume, pads]);

  const play = useCallback(
    (pad: SoundPad) => {
      if (!overlap) stopAll();
      players.current.get(pad.soundId)?.pause();
      const audio = new Audio(pad.url);
      audio.volume = volume * pad.volume;
      players.current.set(pad.soundId, audio);
      setError("");
      setPlaying((current) => [
        ...current.filter((id) => id !== pad.soundId),
        pad.soundId,
      ]);
      const finish = () => {
        if (players.current.get(pad.soundId) !== audio) return;
        players.current.delete(pad.soundId);
        setPlaying((current) => current.filter((id) => id !== pad.soundId));
      };
      audio.onended = finish;
      audio.play().catch((error: DOMException) => {
        if (
          error.name !== "AbortError" &&
          players.current.get(pad.soundId) === audio
        )
          setError(
            "That sound couldn't play. Try again or check your connection.",
          );
        finish();
      });
    },
    [overlap, stopAll, volume],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        stopAll();
        return;
      }
      const target = event.target as HTMLElement;
      if (
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        // Sliders and checkboxes keep focus after use, so only typing fields
        // should swallow shortcuts.
        target.closest(
          "input:not([type='range']):not([type='checkbox']), textarea, select, [contenteditable='true']",
        ) ||
        document.querySelector("dialog[open]")
      )
        return;
      const pad = pads.find((pad) => pad.shortcut === event.key.toLowerCase());
      if (pad) {
        event.preventDefault();
        play(pad);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pads, play, stopAll]);

  const active = pads.filter((pad) => playing.includes(pad.soundId));

  return (
    <section className="soundboard" aria-label="Soundboard player">
      <div className="player-toolbar">
        <div className="player-status" role="status">
          <span className={`status-dot ${active.length ? "is-playing" : ""}`} />
          <span>
            {active.length ? `${active.length} playing` : "Ready"}
          </span>
        </div>
        <div className="player-controls">
          <label className="volume-control">
            <Volume2 size={18} />
            <span className="sr-only">Master volume</span>
            <input
              aria-label="Master volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
            />
            <span>{Math.round(volume * 100)}%</span>
          </label>
          <Button onClick={stopAll} className="stop-button">
            <Square size={13} fill="currentColor" />
            Stop all <kbd>esc</kbd>
          </Button>
        </div>
      </div>
      <ErrorMessage message={error} />
      <div className="pad-grid">
        {pads.map((pad) => (
          <div
            key={pad.soundId}
            className={`pad-wrap ${onUpdate ? "editable" : ""}`}
          >
            <button
              type="button"
              className={`sound-pad pad-${pad.color} ${playing.includes(pad.soundId) ? "playing" : ""}`}
              onClick={() => play(pad)}
              aria-label={`Play ${pad.label}`}
            >
              <span className="pad-top">
                <span className="pad-duration">{pad.duration.toFixed(1)}s</span>
                {pad.shortcut && <kbd>{pad.shortcut.toUpperCase()}</kbd>}
              </span>
              <span className="pad-emoji" aria-hidden="true">
                {pad.emoji}
              </span>
              <span className="pad-name">{pad.label}</span>
              <span className="pad-bottom">
                {playing.includes(pad.soundId) ? "NOW PLAYING" : "PLAY"}
                <span className="mini-wave" aria-hidden="true">
                  ▂▅▃▇▂
                </span>
              </span>
            </button>
            {onUpdate && (
              <div className="pad-actions">
                <button
                  aria-label={`Edit ${pad.label}`}
                  onClick={() => setEditing(pad)}
                >
                  <Pencil size={13} />
                  Edit pad
                </button>
                {onRemove && (
                  <button
                    aria-label={`Remove ${pad.label}`}
                    onClick={() => {
                      players.current.get(pad.soundId)?.pause();
                      players.current.delete(pad.soundId);
                      setPlaying((current) =>
                        current.filter((id) => id !== pad.soundId),
                      );
                      onRemove(pad);
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="board-bottom">
        <span>
          Tap a pad to play.<span className="desktop-tip"> You can also use its keyboard shortcut.</span>
        </span>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={overlap}
            onChange={(event) => {
              setOverlap(event.target.checked);
              if (!event.target.checked) stopAll();
            }}
          />
          Overlap sounds
        </label>
      </div>
      {editing && onUpdate && (
        <PadEditor
          pad={editing}
          onSave={onUpdate}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}
