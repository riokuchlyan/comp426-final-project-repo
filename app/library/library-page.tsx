"use client";

import { useState } from "react";
import { Pencil, Trash2, Upload } from "lucide-react";
import { api } from "@/utils/trpc/api";
import UploadSound from "@/components/upload-sound";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { EmptyState, ErrorMessage, Loading } from "@/components/ui/feedback";

export default function LibraryPage() {
  const utils = api.useUtils();
  const sounds = api.sounds.mine.useQuery();
  const rename = api.sounds.rename.useMutation();
  const remove = api.sounds.delete.useMutation();
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<{
    id: string;
    name: string;
    action: "rename" | "delete";
  } | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const refresh = async () => {
    await Promise.all([
      utils.sounds.mine.invalidate(),
      utils.boards.invalidate(),
    ]);
  };
  const choose = (id: string, name: string, action: "rename" | "delete") => {
    setError("");
    setSelected({ id, name, action });
    setName(name);
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">SAVE IT FOR THE PERFECT MOMENT</span>
          <h1>My sounds.</h1>
          <p className="muted">
            Your personal stash of reactions. Upload once, use on any of your
            boards.
          </p>
        </div>
        <Button variant="primary" onClick={() => setUploading(true)}>
          <Upload size={17} />
          Upload sound
        </Button>
      </div>
      <ErrorMessage message={sounds.error?.message} />
      {sounds.isLoading ? (
        <Loading />
      ) : sounds.data?.length ? (
        <div className="sound-list">
          {sounds.data.map((sound) => (
            <div className="sound-row" key={sound.id}>
              <div className="sound-info">
                <strong>{sound.name}</strong>
                <p className="muted">
                  {sound.duration.toFixed(1)}s ·{" "}
                  {(sound.size / 1024).toFixed(0)} KB ·{" "}
                  {sound.contentType.split("/")[1].toUpperCase()}
                </p>
              </div>
              <audio
                controls
                preload="none"
                src={`/api/sounds/${sound.id}`}
                aria-label={`Preview ${sound.name}`}
              />
              <div className="sound-row-actions">
                <Button
                  variant="ghost"
                  aria-label={`Rename ${sound.name}`}
                  onClick={() => choose(sound.id, sound.name, "rename")}
                >
                  <Pencil size={16} />
                </Button>
                <Button
                  variant="ghost"
                  aria-label={`Delete ${sound.name}`}
                  onClick={() => choose(sound.id, sound.name, "delete")}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        !sounds.error && (
          <EmptyState emoji="📥" title="Your collection starts here.">
            <p>
              Upload a short MP3, WAV, or OGG. We&apos;ll keep it ready for your
              next board.
            </p>
            <Button variant="primary" onClick={() => setUploading(true)}>
              Upload your first sound
            </Button>
          </EmptyState>
        )
      )}
      {uploading && (
        <Modal title="Bring your own sound" onClose={() => setUploading(false)}>
          <UploadSound
            onComplete={() => {
              setUploading(false);
              void refresh();
            }}
          />
        </Modal>
      )}
      {selected?.action === "rename" && (
        <Modal title="Rename sound" onClose={() => setSelected(null)}>
          <form
            className="form-stack"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await rename.mutateAsync({
                  soundId: selected.id,
                  name: name.trim(),
                });
                await refresh();
                setSelected(null);
              } catch (error) {
                setError(
                  error instanceof Error
                    ? error.message
                    : "Couldn't rename the sound.",
                );
              }
            }}
          >
            <label>
              Sound name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={60}
              />
            </label>
            <p className="field-help">
              Custom labels on your board pads stay the same.
            </p>
            <ErrorMessage message={error} />
            <Button
              type="submit"
              variant="primary"
              disabled={rename.isPending || !name.trim()}
            >
              {rename.isPending ? "Saving…" : "Save name"}
            </Button>
          </form>
        </Modal>
      )}
      {selected?.action === "delete" && (
        <Modal title="Delete this sound?" onClose={() => setSelected(null)}>
          <p className="muted mt-4">
            “{selected.name}” will be removed from your library and every board
            that uses it. This cannot be undone.
          </p>
          <ErrorMessage message={error} />
          <div className="heading-actions mt-6">
            <Button onClick={() => setSelected(null)}>Keep it</Button>
            <Button
              variant="danger"
              disabled={remove.isPending}
              onClick={async () => {
                try {
                  await remove.mutateAsync({ soundId: selected.id });
                  await refresh();
                  setSelected(null);
                } catch (error) {
                  setError(
                    error instanceof Error
                      ? error.message
                      : "Couldn't delete the sound.",
                  );
                }
              }}
            >
              {remove.isPending ? "Deleting…" : "Delete sound"}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
