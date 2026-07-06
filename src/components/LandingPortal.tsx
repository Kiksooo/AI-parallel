"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Disclaimer } from "./Disclaimer";
import { WORLD_STORAGE_KEY } from "@/types/world";

const EXAMPLE =
  "World where the Roman Empire never collapsed";

const LOADING_PHASES = [
  "Calibrating dimensional coordinates…",
  "Scanning alternate timelines…",
  "Composing the morning edition…",
  "Indexing notable figures…",
  "Finalizing the dossier…",
];

function Stars() {
  const stars = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: `${(i * 37 + 13) % 100}%`,
    top: `${(i * 53 + 7) % 100}%`,
    size: i % 3 === 0 ? 2 : 1,
    delay: `${(i % 5) * 0.8}s`,
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {stars.map((s) => (
        <div
          key={s.id}
          className="star absolute rounded-full bg-white"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}

export function LandingPortal() {
  const [premise, setPremise] = useState("");
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setPhase(0);

    const phaseInterval = setInterval(() => {
      setPhase((p) => (p < LOADING_PHASES.length - 1 ? p + 1 : p));
    }, 2800);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ premise }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Portal failed to open");

      clearInterval(phaseInterval);
      sessionStorage.setItem(
        WORLD_STORAGE_KEY,
        JSON.stringify({ premise: data.premise, ...data.world })
      );
      router.push("/world/preview");
    } catch (err) {
      clearInterval(phaseInterval);
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="landing-bg relative flex min-h-screen flex-col items-center justify-center px-4">
        <Stars />
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="portal-ring relative mb-10 flex h-32 w-32 items-center justify-center rounded-full border border-portal/40">
            <div className="animate-spin-slow h-24 w-24 rounded-full border-2 border-portal/30 border-t-portal" />
            <div className="animate-portal-pulse absolute inset-4 rounded-full bg-portal/10" />
          </div>
          <p className="animate-pulse-subtle font-serif text-xl italic text-portal/90 md:text-2xl">
            {LOADING_PHASES[phase]}
          </p>
          <div className="loading-shimmer mt-8 h-px w-48 md:w-64" />
          <p className="mt-6 max-w-sm text-xs tracking-widest text-white/30 uppercase">
            Opening portal to parallel Earth
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-bg relative flex min-h-screen flex-col">
      <Stars />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-16">
        <div className="animate-fade-up mb-4 text-center">
          <p className="text-xs tracking-[0.4em] text-portal/70 uppercase">
            Dimensional Archive No. ∞
          </p>
        </div>

        <h1
          className="animate-fade-up text-center font-serif text-5xl font-black tracking-tight text-white md:text-8xl"
          style={{ animationDelay: "0.1s" }}
        >
          Parallel Earth
        </h1>

        <p
          className="animate-fade-up mt-4 max-w-lg text-center font-serif text-lg italic text-white/50 md:text-xl"
          style={{ animationDelay: "0.2s" }}
        >
          Every divergence has a world. Step through the portal and read its
          morning edition.
        </p>

        <form
          onSubmit={handleSubmit}
          className="animate-fade-up mt-14 w-full max-w-xl"
          style={{ animationDelay: "0.35s" }}
        >
          <label
            htmlFor="premise"
            className="mb-3 block text-center text-xs tracking-[0.3em] text-white/40 uppercase"
          >
            State your divergence
          </label>
          <textarea
            id="premise"
            value={premise}
            onChange={(e) => setPremise(e.target.value)}
            placeholder={EXAMPLE}
            rows={2}
            maxLength={500}
            className="w-full resize-none border border-white/10 bg-white/5 px-5 py-4 text-center font-serif text-lg text-white placeholder:text-white/25 backdrop-blur-sm focus:border-portal/50 focus:outline-none focus:ring-1 focus:ring-portal/30"
          />

          <div className="mt-8 flex justify-center">
            <button
              type="submit"
              disabled={premise.trim().length < 10}
              className="portal-ring group relative overflow-hidden border border-portal/60 bg-portal/10 px-10 py-3.5 font-serif text-sm font-semibold tracking-[0.25em] text-portal uppercase transition-all hover:bg-portal/20 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <span className="relative z-10">Open Portal</span>
            </button>
          </div>

          {error && (
            <p className="mt-4 text-center text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => setPremise(EXAMPLE)}
            className="mt-6 block w-full text-center text-xs text-white/30 transition-colors hover:text-portal/70"
          >
            Try: &ldquo;{EXAMPLE}&rdquo;
          </button>
        </form>
      </div>

      <footer className="relative z-10 pb-8">
        <Disclaimer variant="dark" />
      </footer>
    </div>
  );
}
