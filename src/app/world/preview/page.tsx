"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { UniverseShell } from "@/components/discovery/UniverseShell";
import { WORLD_STORAGE_KEY, type WorldPreview } from "@/types/world";

function PreviewContent() {
  const [world, setWorld] = useState<WorldPreview | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem(WORLD_STORAGE_KEY);
    if (raw) {
      try {
        setWorld(JSON.parse(raw) as WorldPreview);
      } catch {
        setWorld(null);
      }
    }
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f9f6f0]">
        <div className="h-px w-32 loading-shimmer bg-transparent" />
        <p className="mt-8 font-serif text-sm italic text-[#5c5650] animate-pulse-subtle">
          Unfolding the chronicle…
        </p>
      </div>
    );
  }

  if (!world) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
        <p className="text-xs tracking-widest text-muted uppercase">
          Parallel Earth
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink">
          No World in Memory
        </h1>
        <p className="mt-3 max-w-sm font-serif text-sm text-muted">
          This portal session has expired. Generate a new parallel Earth to
          explore.
        </p>
        <Link
          href="/"
          className="mt-8 border-2 border-ink bg-ink px-6 py-2 font-serif text-sm tracking-wide text-paper uppercase transition-colors hover:border-accent hover:bg-accent"
        >
          Open Portal
        </Link>
      </div>
    );
  }

  return <UniverseShell world={world} />;
}

export default function PreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f9f6f0]">
          <div className="h-8 w-8 animate-spin-slow rounded-full border-2 border-ink border-t-transparent" />
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}
