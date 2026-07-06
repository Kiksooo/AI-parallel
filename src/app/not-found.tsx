import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <p className="text-xs tracking-widest text-muted uppercase">
        Parallel Earth
      </p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-ink">
        World Not Found
      </h1>
      <p className="mt-4 max-w-md font-serif text-muted">
        This parallel universe may have collapsed back into the quantum foam.
        Or the URL might be wrong.
      </p>
      <Link
        href="/"
        className="mt-8 border-2 border-ink bg-ink px-6 py-2 font-serif text-sm tracking-wide text-paper uppercase hover:bg-accent hover:border-accent transition-colors"
      >
        Generate a New World
      </Link>
    </div>
  );
}
