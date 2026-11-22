import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty-state">
      <span className="text-6xl">🦗</span>
      <h1>Nothing but crickets.</h1>
      <p className="muted">That page doesn&apos;t exist.</p>
      <Link href="/" className="button button-primary">
        Back to the playground
      </Link>
    </div>
  );
}
