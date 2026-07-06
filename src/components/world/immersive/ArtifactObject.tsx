"use client";

import { useMemo } from "react";
import type { Evidence } from "@/lib/universe/evidence/types";
import type { ArtifactMedium } from "@/lib/universe/artifacts/types";
import { linesToFields } from "@/lib/universe/artifacts/fields";
import type { ParallaxState } from "./useParallax";

export interface ArtifactPlacement {
  x: number;
  y: number;
  z: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  scale: number;
}

interface ArtifactObjectProps {
  evidence: Evidence;
  placement: ArtifactPlacement;
  parallax: ParallaxState;
  role: "focus" | "related" | "ambient";
  onSelect: (id: string) => void;
}

function fieldsOf(evidence: Evidence) {
  if (evidence.fields && Object.keys(evidence.fields).length > 0) {
    return evidence.fields;
  }
  return linesToFields(evidence.medium, evidence.lines);
}

function labelFor(evidence: Evidence): string {
  const f = fieldsOf(evidence);
  const first =
    f.headline ??
    f.title ??
    f.subject ??
    f.name ??
    f.event ??
    f.object ??
    Object.values(f)[0];
  return (first ?? evidence.medium).slice(0, 42);
}

function mediumClass(medium: ArtifactMedium): string {
  return `artifact-shell--${medium.replace(/_/g, "-")}`;
}

export function ArtifactObject({
  evidence,
  placement,
  parallax,
  role,
  onSelect,
}: ArtifactObjectProps) {
  const f = useMemo(() => fieldsOf(evidence), [evidence]);
  const label = labelFor(evidence);
  const depthFactor = role === "focus" ? 0 : role === "related" ? 0.35 : 0.55;

  const transform = `
    translate3d(${placement.x + parallax.tiltY * depthFactor * 0.4}px, ${placement.y + parallax.tiltX * depthFactor * 0.35}px, ${placement.z}px)
    rotateX(${placement.rotateX + parallax.tiltX * (role === "focus" ? 0.15 : 0.4)}deg)
    rotateY(${placement.rotateY + parallax.tiltY * (role === "focus" ? 0.15 : 0.5)}deg)
    rotateZ(${placement.rotateZ}deg)
    scale(${placement.scale})
  `;

  return (
    <button
      type="button"
      className={`artifact-node artifact-node--${role}`}
      style={{ transform }}
      onClick={() => onSelect(evidence.id)}
      aria-label={label}
    >
      <div className={`artifact-shell ${mediumClass(evidence.medium)}`}>
        <ArtifactSurface evidence={evidence} fields={f} />
        <div className="artifact-shell-edge" aria-hidden />
      </div>
      <div className="artifact-meta">
        <span className="artifact-meta-medium">{evidence.medium.replace(/_/g, " ")}</span>
        <span className="artifact-meta-label">{label}</span>
      </div>
    </button>
  );
}

function ArtifactSurface({
  evidence,
  fields,
}: {
  evidence: Evidence;
  fields: Record<string, string>;
}) {
  const m = evidence.medium;

  if (evidence.image) {
    return (
      <div className="artifact-surface artifact-surface--image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={evidence.image} alt="" draggable={false} />
      </div>
    );
  }

  if (m === "coin" || m === "currency") {
    return (
      <div className="artifact-surface artifact-surface--coin">
        <span>{fields.denomination ?? fields.year ?? "·"}</span>
      </div>
    );
  }

  if (m === "gravestone" || m === "monument") {
    return (
      <div className="artifact-surface artifact-surface--stone">
        <span className="artifact-stone-name">{fields.name ?? fields.title}</span>
        <span className="artifact-stone-years">{fields.years ?? fields.year}</span>
      </div>
    );
  }

  if (m === "map") {
    return (
      <div className="artifact-surface artifact-surface--map">
        <div className="artifact-map-grid" aria-hidden />
        <span>{fields.region ?? fields.title ?? "—"}</span>
      </div>
    );
  }

  if (m === "ticket") {
    return (
      <div className="artifact-surface artifact-surface--ticket">
        <span className="artifact-ticket-event">{fields.event ?? fields.header}</span>
        <span className="artifact-ticket-date">{fields.datetime ?? fields.venue}</span>
      </div>
    );
  }

  if (m === "receipt" || m === "invoice") {
    return (
      <div className="artifact-surface artifact-surface--receipt">
        <span>{fields.vendor ?? fields.item}</span>
        <span className="artifact-receipt-total">{fields.total}</span>
      </div>
    );
  }

  if (m === "cassette") {
    return <div className="artifact-surface artifact-surface--cassette" aria-hidden />;
  }

  return (
    <div className="artifact-surface artifact-surface--card">
      <span className="artifact-card-line">{fields.headline ?? fields.title ?? fields.subject}</span>
      <span className="artifact-card-sub">{fields.date ?? fields.year ?? fields.note}</span>
    </div>
  );
}
