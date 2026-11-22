"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { api } from "@/utils/trpc/api";
import BoardCard from "@/components/board-card";
import BoardForm from "@/components/board-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { EmptyState, ErrorMessage, Loading } from "@/components/ui/feedback";

export default function BoardsPage() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const boards = api.boards.mine.useQuery();
  const create = api.boards.create.useMutation();
  const utils = api.useUtils();

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR PERSONAL NOISE COLLECTION</span>
          <h1>My boards.</h1>
          <p className="muted">
            A board for every occasion. Especially the inappropriate ones.
          </p>
        </div>
        <Button variant="primary" onClick={() => setCreating(true)}>
          <Plus size={18} />
          New board
        </Button>
      </div>
      <ErrorMessage message={boards.error?.message} />
      {boards.isLoading ? (
        <Loading />
      ) : boards.data?.length ? (
        <div className="board-card-grid">
          {boards.data.map((board) => (
            <BoardCard key={board.id} board={board} />
          ))}
        </div>
      ) : (
        !boards.error && (
          <EmptyState emoji="🎛️" title="Your first board is waiting.">
            <p>
              Give it a name, add sounds from your library, and make some noise.
            </p>
            <Button variant="primary" onClick={() => setCreating(true)}>
              Create your first board
            </Button>
          </EmptyState>
        )
      )}
      {creating && (
        <Modal title="Start a new board" onClose={() => setCreating(false)}>
          <BoardForm
            onSave={async (values) => {
              const board = await create.mutateAsync(values);
              await utils.boards.mine.invalidate();
              router.push(`/boards/${board.id}`);
            }}
          />
        </Modal>
      )}
    </>
  );
}
