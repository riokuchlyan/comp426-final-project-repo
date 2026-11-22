import Link from "next/link";
import { ArrowUpRight, Lock, Globe2 } from "lucide-react";
import type { BoardSummary } from "@/server/models/types";

export default function BoardCard({ board }: { board: BoardSummary }) {
  return (
    <Link href={`/boards/${board.id}`} className="board-card">
      <div className="board-card-top">
        <div className="card-decoration" aria-hidden="true">
          <span className="pad-lime" />
          <span className="pad-pink" />
          <span className="pad-blue" />
        </div>
        <span className="tag flex items-center gap-1">
          {board.isPublic ? <Globe2 size={11} /> : <Lock size={11} />}
          {board.isPublic ? "PUBLIC" : "PRIVATE"}
        </span>
      </div>
      <h2>{board.name}</h2>
      <p className="muted">
        {board.description || "A collection of perfectly timed reactions."}
      </p>
      <div className="board-card-bottom">
        <span>
          {board.soundCount} {board.soundCount === 1 ? "sound" : "sounds"} · by{" "}
          {board.ownerName}
        </span>
        <ArrowUpRight size={19} />
      </div>
    </Link>
  );
}
