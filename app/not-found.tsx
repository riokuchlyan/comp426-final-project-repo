import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty-state">
      <span className="text-6xl">🦗</span>
      <h1>Page not found</h1>
      <Link href="/" className="button button-primary">
        Back to the playground
      </Link>
    </div>
  );
}
