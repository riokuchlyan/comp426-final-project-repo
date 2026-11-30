"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, Plus, Settings2, Trash2, Upload } from "lucide-react";
import { api } from "@/utils/trpc/api";
import Soundboard from "@/components/soundboard";
import BoardForm from "@/components/board-form";
import UploadSound from "@/components/upload-sound";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { EmptyState, ErrorMessage, Loading } from "@/components/ui/feedback";

export default function BoardPage({ boardId }: { boardId: string }) {
  const router = useRouter();
  const utils = api.useUtils();
  const board = api.boards.get.useQuery({ boardId }, { retry: false });
  const [panel, setPanel] = useState<
    "add" | "upload" | "settings" | "delete" | null
  >(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const library = api.sounds.mine.useQuery(undefined, {
    enabled: panel === "add" && Boolean(board.data?.canEdit),
  });
  const add = api.boards.addSound.useMutation();
  const update = api.boards.update.useMutation();
  const updatePad = api.boards.updatePad.useMutation();
  const remove = api.boards.removeSound.useMutation();
  const deleteBoard = api.boards.delete.useMutation();

  const refresh = async () => {
    await Promise.all([
      utils.boards.get.invalidate({ boardId }),
      utils.boards.mine.invalidate(),
      utils.boards.explore.invalidate(),
    ]);
  };
  const open = (next: typeof panel) => {
    setError("");
    setPanel(next);
  };
  const addSound = async (soundId: string) => {
    setError("");
    try {
      await add.mutateAsync({ boardId, soundId });
      await refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Couldn't add that sound.",
      );
    }
  };

  if (board.isLoading) return <Loading />;
  if (!board.data)
    return (
      <EmptyState emoji="🤫" title="Board unavailable">
        <p>{board.error?.message || "The board could not be loaded."}</p>
        <Link className="button button-primary" href="/explore">
          Explore public boards
        </Link>
        <p className="mt-4 text-sm">
          <Link href="/login" className="underline">
            Log in
          </Link>{" "}
          to open your private boards.
        </p>
      </EmptyState>
    );
  const data = board.data;

  return (
    <>
      <Link
        href={data.canEdit ? "/boards" : "/explore"}
        className="text-link mt-7"
      >
        <ArrowLeft size={15} />
        {data.canEdit ? "My boards" : "Explore"}
      </Link>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            {data.isPublic ? "PUBLIC SOUNDBOARD" : "YOUR PRIVATE SOUNDBOARD"}
          </span>
          <h1 className="break-words">{data.name}</h1>
          {data.description && (
            <p className="muted break-words">{data.description}</p>
          )}
          <div className="board-meta">
            <span>By {data.ownerName}</span>
            <span>·</span>
            <span>{data.pads.length} sounds</span>
          </div>
        </div>
        <div className="heading-actions">
          {data.canEdit && (
            <>
              <Button
                aria-label="Board settings"
                onClick={() => open("settings")}
              >
                <Settings2 size={17} />
              </Button>
              <Button
                variant="primary"
                disabled={data.pads.length >= 32}
                onClick={() => open("add")}
              >
                <Plus size={17} />
                Add sounds
              </Button>
            </>
          )}
          {data.isPublic && (
            <Button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.href);
                  setCopied(true);
                } catch {
                  setError(
                    "Copy the URL from your browser's address bar to share this board.",
                  );
                }
              }}
            >
              <Copy size={16} />
              {copied ? "Copied!" : "Share"}
            </Button>
          )}
        </div>
      </div>
      {!panel && <ErrorMessage message={error} />}
      {data.pads.length ? (
        <Soundboard
          pads={data.pads}
          onUpdate={
            data.canEdit
              ? async (pad) => {
                  await updatePad.mutateAsync({
                    boardId,
                    soundId: pad.soundId,
                    label: pad.label,
                    emoji: pad.emoji,
                    color: pad.color,
                    shortcut: pad.shortcut,
                    volume: pad.volume,
                  });
                  await refresh();
                }
              : undefined
          }
          onRemove={
            data.canEdit
              ? async (pad) => {
                  try {
                    await remove.mutateAsync({ boardId, soundId: pad.soundId });
                    await refresh();
                  } catch (error) {
                    setError(
                      error instanceof Error
                        ? error.message
                        : "Couldn't remove the pad.",
                    );
                  }
                }
              : undefined
          }
        />
      ) : (
        <EmptyState emoji="🔈" title="No sounds on this board">
          <p>
            {data.canEdit
              ? "Add a sound from your library or upload something new."
              : "The creator hasn't added any sounds yet."}
          </p>
          {data.canEdit && (
            <Button variant="primary" onClick={() => open("add")}>
              Add your first sound
            </Button>
          )}
        </EmptyState>
      )}
      {data.canEdit && (
        <p className="share-note">
          {data.isPublic
            ? "Anyone can open this link and play your board. You can make it private in settings."
            : "Only you can see this board. Publish it in settings when you're ready to share."}
        </p>
      )}
      {panel === "add" && (
        <Modal title="Add sounds" onClose={() => open(null)}>
          <div className="flex items-center justify-between mt-4 gap-3">
            <p className="muted text-sm">Add sounds from your library.</p>
            <Button onClick={() => open("upload")}>
              <Upload size={15} />
              Upload
            </Button>
          </div>
          <ErrorMessage message={error || library.error?.message} />
          {library.isLoading ? (
            <Loading />
          ) : library.data?.length ? (
            <div className="library-picker">
              {library.data.map((sound) => {
                const added = data.pads.some((pad) => pad.soundId === sound.id);
                return (
                  <Button
                    key={sound.id}
                    disabled={added || add.isPending || data.pads.length >= 32}
                    onClick={() => addSound(sound.id)}
                  >
                    <span>{sound.name}</span>
                    <span className="muted text-xs">
                      {added ? "Added ✓" : "+ Add"}
                    </span>
                  </Button>
                );
              })}
            </div>
          ) : (
            !library.error && (
              <EmptyState emoji="📥" title="Your library is empty">
                <p>Upload a short clip to start your collection.</p>
              </EmptyState>
            )
          )}
          <div className="mt-5">
            <Button variant="primary" onClick={() => open(null)}>
              Done
            </Button>
          </div>
        </Modal>
      )}
      {panel === "upload" && (
        <Modal title="Add to your sound library" onClose={() => open(null)}>
          <UploadSound
            onComplete={() => {
              void utils.sounds.mine.invalidate();
              open("add");
            }}
          />
        </Modal>
      )}
      {panel === "settings" && (
        <Modal title="Board settings" onClose={() => open(null)}>
          <BoardForm
            initial={data}
            onSave={async (values) => {
              await update.mutateAsync({ boardId, ...values });
              await refresh();
              open(null);
            }}
          />
          <div className="mt-6 border-t border-stone-300 pt-5">
            <Button variant="danger" onClick={() => open("delete")}>
              <Trash2 size={15} />
              Delete board
            </Button>
          </div>
        </Modal>
      )}
      {panel === "delete" && (
        <Modal title="Delete this board?" onClose={() => open(null)}>
          <p className="muted mt-4">
            The layout for “{data.name}” will be deleted. Your sounds will stay
            in your library.
          </p>
          <ErrorMessage message={error} />
          <div className="heading-actions mt-6">
            <Button onClick={() => open(null)}>Keep it</Button>
            <Button
              variant="danger"
              disabled={deleteBoard.isPending}
              onClick={async () => {
                try {
                  await deleteBoard.mutateAsync({ boardId });
                  await Promise.all([
                    utils.boards.mine.invalidate(),
                    utils.boards.explore.invalidate(),
                  ]);
                  router.push("/boards");
                } catch (error) {
                  setError(
                    error instanceof Error
                      ? error.message
                      : "Couldn't delete this board.",
                  );
                }
              }}
            >
              {deleteBoard.isPending ? "Deleting…" : "Delete board"}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
