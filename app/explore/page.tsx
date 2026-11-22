"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { api } from "@/utils/trpc/api";
import BoardCard from "@/components/board-card";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorMessage, Loading } from "@/components/ui/feedback";

export default function ExplorePage() {
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const boards = api.boards.explore.useQuery({ search, page });
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">THE INTERNET HAS A SOUNDBOARD</span>
          <h1>Explore the noise.</h1>
          <p className="muted">
            Public boards from people with impeccable comedic timing. Probably.
          </p>
        </div>
      </div>
      <form
        className="search-bar"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(draft.trim());
          setPage(0);
        }}
      >
        <input
          aria-label="Search public boards"
          placeholder="Find a board…"
          value={draft}
          maxLength={60}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button type="submit" aria-label="Search">
          <Search size={18} />
        </Button>
      </form>
      <ErrorMessage message={boards.error?.message} />
      {boards.isLoading ? (
        <Loading />
      ) : boards.data?.boards.length ? (
        <div className="board-card-grid">
          {boards.data.boards.map((board) => (
            <BoardCard key={board.id} board={board} />
          ))}
        </div>
      ) : (
        !boards.error && (
          <EmptyState
            emoji="📻"
            title={
              search
                ? "No boards on that frequency."
                : "It's a little quiet here."
            }
          >
            <p>
              {search
                ? "Try a different name or clear your search."
                : "Publish a board to get the party started. Or try the playground while you wait."}
            </p>
            <Link
              href={search ? "/boards" : "/"}
              className="button button-primary"
            >
              {search ? "Make your own board" : "Try the playground"}
            </Link>
          </EmptyState>
        )
      )}
      {(page > 0 || boards.data?.hasMore) && (
        <div className="pagination">
          <Button
            disabled={page === 0 || boards.isFetching}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span>Page {page + 1}</span>
          <Button
            disabled={!boards.data?.hasMore || boards.isFetching}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </>
  );
}
