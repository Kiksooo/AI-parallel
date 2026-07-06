"use client";

import Link from "next/link";
import type { WorldPreview } from "@/types/world";
import { Disclaimer } from "./Disclaimer";
import { CoverIllustration } from "./world/CoverIllustration";
import { SectionReveal } from "./world/SectionReveal";
import { overviewLead } from "@/lib/derive-editorial";

function SectionHeading({
  icon,
  label,
  dek,
}: {
  icon: string;
  label: string;
  dek?: string;
}) {
  return (
    <header className="section-heading mb-10 md:mb-14">
      <p className="mb-3 font-sans text-[11px] tracking-[0.4em] text-muted uppercase">
        <span className="mr-2 opacity-70">{icon}</span>
        {label}
      </p>
      {dek && (
        <p className="max-w-2xl font-body text-base leading-relaxed text-muted md:text-lg">
          {dek}
        </p>
      )}
      <div className="editorial-rule mt-6" />
    </header>
  );
}

function Prose({ children }: { children: string }) {
  return (
    <div className="editorial-columns font-body text-[1.05rem] leading-[1.85] text-ink/88 whitespace-pre-line">
      {children}
    </div>
  );
}

export function WorldDisplay({ world }: { world: WorldPreview }) {
  const leadOverview = overviewLead(world.overview);
  const culturePull = world.culture
    .split(/[.!?]/)
    .find((s) => s.trim().length > 40)
    ?.trim();

  const editionDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="world-edition min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-50 border-b border-border/80 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 md:px-8">
          <Link
            href="/"
            className="font-sans text-[10px] tracking-[0.25em] text-muted uppercase transition-colors hover:text-ink"
          >
            ← Exit
          </Link>
          <p className="hidden font-sans text-[10px] tracking-[0.3em] text-muted uppercase sm:block">
            Parallel Earth Chronicle
          </p>
          <p className="font-sans text-[10px] tracking-[0.2em] text-muted tabular-nums uppercase">
            {world.year}
          </p>
        </div>
      </header>

      <section className="hero-enter">
        <CoverIllustration title={world.title} year={world.year} />

        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="hero-copy -mt-2 border-b border-ink pb-12 pt-10 md:-mt-4 md:pb-16 md:pt-14">
            <p className="mb-4 font-sans text-[11px] tracking-[0.35em] text-accent uppercase">
              {editionDate}
            </p>
            <h1 className="font-serif text-[clamp(2.75rem,8vw,6.5rem)] font-black leading-[0.95] tracking-tight text-ink">
              {world.title}
            </h1>
            <p className="mt-5 max-w-3xl font-serif text-xl italic leading-snug text-muted md:mt-7 md:text-3xl">
              {world.tagline}
            </p>
            <p className="drop-cap mt-10 max-w-3xl font-body text-lg leading-[1.9] text-ink/80 md:text-xl">
              {leadOverview}
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 pb-24 md:px-8">
        <SectionReveal className="py-16 md:py-24">
          <SectionHeading
            icon="📰"
            label="Today's Headlines"
            dek="From the morning edition — clearly fictional, entirely elsewhere."
          />
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <article className="lg:col-span-7">
              <p className="mb-3 font-sans text-[10px] tracking-[0.3em] text-accent uppercase">
                Lead Story
              </p>
              <h3 className="font-serif text-3xl font-bold leading-tight text-ink md:text-5xl">
                {world.headlines[0]?.title}
              </h3>
              <p className="mt-5 font-body text-lg leading-relaxed text-ink/75 md:text-xl">
                {world.headlines[0]?.summary}
              </p>
            </article>
            <div className="lg:col-span-5 lg:border-l lg:border-border lg:pl-10">
              {world.headlines.slice(1).map((h, i) => (
                <article
                  key={i}
                  className="headline-row border-b border-border py-5 first:pt-0 last:border-b-0"
                >
                  <span className="font-mono text-[10px] text-muted">
                    {String(i + 2).padStart(2, "0")}
                  </span>
                  <h4 className="mt-1 font-serif text-xl font-semibold leading-snug text-ink">
                    {h.title}
                  </h4>
                  <p className="mt-2 font-body text-sm leading-relaxed text-muted">
                    {h.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading
            icon="📜"
            label="Timeline"
            dek="Pivotal moments that shaped this civilization."
          />
          <div className="space-y-0">
            {world.timeline.map((item, i) => (
              <article
                key={i}
                className="timeline-row grid gap-3 border-t border-border py-8 md:grid-cols-[140px_1fr] md:gap-10"
              >
                <p className="font-mono text-sm font-medium tracking-wider text-accent uppercase md:text-base">
                  {item.year}
                </p>
                <p className="font-body text-lg leading-relaxed text-ink/85 md:text-xl">
                  {item.event}
                </p>
              </article>
            ))}
          </div>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading icon="🏛" label="Government" />
          <Prose>{world.government}</Prose>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading icon="💰" label="Economy" />
          <Prose>{world.economy}</Prose>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading icon="🎭" label="Culture" />
          {culturePull && (
            <blockquote className="pull-quote mb-10 font-serif text-2xl leading-snug text-ink md:text-4xl">
              &ldquo;{culturePull}.&rdquo;
            </blockquote>
          )}
          <Prose>{world.culture}</Prose>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading icon="⚙️" label="Technology" />
          <Prose>{world.technology}</Prose>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading icon="🌅" label="Daily Life" />
          <Prose>{world.dailyLife}</Prose>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading
            icon="👤"
            label="Famous People"
            dek="The voices that define this parallel century."
          />
          <div className="space-y-16 md:space-y-24">
            {world.famousPeople.map((person, i) => (
              <article
                key={i}
                className={`profile-row grid gap-6 md:grid-cols-12 md:gap-10 ${
                  i % 2 === 1 ? "md:[&>div:first-child]:order-2" : ""
                }`}
              >
                <div className="md:col-span-4">
                  <div
                    className="profile-silhouette aspect-[3/4] w-full max-w-xs"
                    style={{
                      background: `linear-gradient(160deg, hsl(${(i * 67 + 200) % 360} 15% 88%) 0%, hsl(${(i * 67 + 230) % 360} 12% 75%) 100%)`,
                    }}
                  />
                </div>
                <div className="md:col-span-8 md:pt-4">
                  <p className="font-sans text-[10px] tracking-[0.35em] text-accent uppercase">
                    {person.role}
                  </p>
                  <h3 className="mt-2 font-serif text-4xl font-bold tracking-tight text-ink md:text-5xl">
                    {person.name}
                  </h3>
                  <div className="editorial-rule my-6 max-w-[4rem]" />
                  <p className="font-body text-lg leading-[1.85] text-ink/80">
                    {person.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading
            icon="📺"
            label="Movies &amp; TV"
            dek="Cinema and broadcast from this timeline."
          />
          <div className="space-y-14">
            {world.movies.map((item, i) => (
              <article
                key={i}
                className="media-row grid items-center gap-8 md:grid-cols-12 md:gap-12"
              >
                <div
                  className="media-frame aspect-video md:col-span-5"
                  style={{
                    background: `linear-gradient(135deg, hsl(${(i * 90 + 10) % 360} 20% 12%) 0%, hsl(${(i * 90 + 50) % 360} 25% 22%) 100%)`,
                  }}
                >
                  <div className="flex h-full items-center justify-center">
                    <span className="font-serif text-6xl font-black text-white/10 md:text-8xl">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                </div>
                <div className="md:col-span-7">
                  <p className="font-sans text-[10px] tracking-[0.35em] text-muted uppercase">
                    {item.format}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-bold leading-tight text-ink md:text-4xl">
                    {item.title}
                  </h3>
                  <p className="mt-4 font-body text-base leading-relaxed text-muted md:text-lg">
                    {item.synopsis}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading
            icon="📚"
            label="Books"
            dek="Essential reading from this timeline."
          />
          <div className="divide-y divide-border">
            {world.books.map((book, i) => (
              <article
                key={i}
                className="book-row grid gap-6 py-10 md:grid-cols-[6px_1fr] md:gap-10"
              >
                <div
                  className="book-spine hidden h-full min-h-[120px] md:block"
                  style={{
                    background: `hsl(${(i * 55 + 15) % 360} 35% 35%)`,
                  }}
                />
                <div>
                  <p className="font-sans text-[10px] tracking-[0.35em] text-muted uppercase">
                    {book.author}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-bold text-ink md:text-3xl">
                    {book.title}
                  </h3>
                  <p className="mt-4 max-w-2xl font-body text-base leading-[1.85] text-ink/75">
                    {book.synopsis}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading icon="🌐" label="The Internet" />
          <Prose>{world.internet}</Prose>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading
            icon="📢"
            label="Advertisements"
            dek="Notices from another economy."
          />
          <div className="classifieds-grid grid gap-8 md:grid-cols-3">
            {world.advertisements.map((ad, i) => (
              <article key={i} className="classified-item text-center">
                <p className="font-sans text-[9px] tracking-[0.4em] text-muted uppercase">
                  Fictional Ad · {i + 1}
                </p>
                <h3 className="mt-3 font-serif text-lg font-bold uppercase tracking-wide text-ink">
                  {ad.title}
                </h3>
                <p className="mt-3 font-body text-sm italic leading-relaxed text-muted">
                  {ad.copy}
                </p>
              </article>
            ))}
          </div>
        </SectionReveal>

        <SectionReveal className="py-16 md:py-24" delay={80}>
          <SectionHeading icon="💬" label="Memes" />
          <div className="space-y-12">
            {world.memes.map((meme, i) => (
              <div
                key={i}
                className="meme-stage mx-auto max-w-3xl py-10 text-center md:py-14"
              >
                <p className="font-sans text-[10px] tracking-[0.35em] text-muted uppercase">
                  {meme.title}
                </p>
                <p className="mt-4 font-serif text-xl leading-relaxed text-ink md:text-3xl">
                  {meme.description}
                </p>
              </div>
            ))}
          </div>
        </SectionReveal>
      </main>

      <footer className="border-t border-ink bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-5 py-14 text-center md:px-8">
          <Disclaimer variant="dark" className="border-white/15 bg-white/5 text-white/60" />
          <p className="mt-8 font-sans text-[10px] tracking-[0.3em] text-white/35 uppercase">
            Premise: &ldquo;{world.premise}&rdquo;
          </p>
          <Link
            href="/"
            className="mt-6 inline-block font-sans text-[11px] tracking-[0.25em] text-white/50 uppercase transition-colors hover:text-white"
          >
            Discover another world
          </Link>
        </div>
      </footer>
    </div>
  );
}
