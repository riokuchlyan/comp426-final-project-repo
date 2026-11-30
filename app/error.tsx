"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="empty-state">
      <span className="text-6xl">🔌</span>
      <h1>This page couldn’t load</h1>
      <Button variant="primary" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
