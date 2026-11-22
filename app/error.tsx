"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="empty-state">
      <span className="text-6xl">🔌</span>
      <h1>We lost the connection.</h1>
      <p className="muted">
        Something went wrong loading this page. Give it another try.
      </p>
      <Button variant="primary" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
