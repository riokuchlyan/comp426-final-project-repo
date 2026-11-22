import { LoaderCircle } from "lucide-react";

export function ErrorMessage({ message }: { message?: string | null }) {
  return message ? (
    <p className="error-message" role="alert">
      {message}
    </p>
  ) : null;
}

export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="animate-spin" size={22} />
      <span>Loading the good stuff…</span>
    </div>
  );
}

export function EmptyState({
  emoji,
  title,
  children,
}: {
  emoji: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="text-5xl" aria-hidden="true">
        {emoji}
      </span>
      <h2>{title}</h2>
      <div className="muted">{children}</div>
    </div>
  );
}
