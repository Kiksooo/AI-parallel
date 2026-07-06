"use client";

import { useMemo, type ComponentType } from "react";
import type { Evidence } from "@/lib/universe/evidence/types";
import type { ArtifactMedium } from "@/lib/universe/artifacts/types";
import { linesToFields } from "@/lib/universe/artifacts/fields";
import { segmentText } from "@/lib/universe/text/segment";
import type { ObjectPhrase } from "@/lib/universe/text/object-index";

interface PhysicalObjectProps {
  evidence: Evidence;
  seam?: Evidence;
  visible: boolean;
  index: ObjectPhrase[];
  onOpen: (artifactId: string) => void;
}

function asIndex(index: ObjectPhrase[]) {
  return index.map((p) => ({ phrase: p.phrase, entityId: p.artifactId }));
}

function Linked({
  text,
  index,
  onOpen,
}: {
  text: string;
  index: ObjectPhrase[];
  onOpen: (id: string) => void;
}) {
  const segments = useMemo(
    () => segmentText(text, asIndex(index)),
    [text, index]
  );
  return (
    <>
      {segments.map((seg, i) =>
        seg.entityId ? (
          <span
            key={`${seg.entityId}-${i}`}
            className="semantic-door"
            onClick={() => onOpen(seg.entityId!)}
          >
            {seg.text}
          </span>
        ) : (
          <span key={`t-${i}`}>{seg.text}</span>
        )
      )}
    </>
  );
}

function F({
  name,
  value,
  index,
  onOpen,
}: {
  name: string;
  value?: string;
  index: ObjectPhrase[];
  onOpen: (id: string) => void;
}) {
  if (!value) return null;
  return (
    <div className={`obj-field obj-field--${name}`}>
      <Linked text={value} index={index} onOpen={onOpen} />
    </div>
  );
}

function fieldsOf(evidence: Evidence) {
  if (evidence.fields && Object.keys(evidence.fields).length > 0) {
    return evidence.fields;
  }
  return linesToFields(evidence.medium, evidence.lines);
}

function Ticket({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-ticket">
      <F name="header" value={f.header} index={index} onOpen={onOpen} />
      <F name="event" value={f.event} index={index} onOpen={onOpen} />
      <F name="venue" value={f.venue} index={index} onOpen={onOpen} />
      <F name="datetime" value={f.datetime} index={index} onOpen={onOpen} />
    </article>
  );
}

function Passport({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-passport">
      <div className="obj-passport-photo" aria-hidden />
      <div className="obj-passport-body">
        <F name="nation" value={f.nation} index={index} onOpen={onOpen} />
        <F name="name" value={f.name} index={index} onOpen={onOpen} />
        <F name="number" value={f.number} index={index} onOpen={onOpen} />
        <F name="issued" value={f.issued} index={index} onOpen={onOpen} />
      </div>
    </article>
  );
}

function Newspaper({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-newspaper">
      <header className="obj-newspaper-mast">
        <F name="masthead" value={f.masthead} index={index} onOpen={onOpen} />
        <F name="date" value={f.date} index={index} onOpen={onOpen} />
      </header>
      <h1 className="obj-newspaper-head">
        <F name="headline" value={f.headline} index={index} onOpen={onOpen} />
      </h1>
      <div className="obj-newspaper-col">
        <F name="column" value={f.column} index={index} onOpen={onOpen} />
      </div>
    </article>
  );
}

function Receipt({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-receipt">
      <F name="vendor" value={f.vendor} index={index} onOpen={onOpen} />
      <div className="obj-receipt-rule" aria-hidden />
      <F name="item" value={f.item} index={index} onOpen={onOpen} />
      <F name="total" value={f.total} index={index} onOpen={onOpen} />
    </article>
  );
}

function MuseumLabel({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-museum">
      <F name="object" value={f.object} index={index} onOpen={onOpen} />
      <F name="period" value={f.period} index={index} onOpen={onOpen} />
      <F name="material" value={f.material} index={index} onOpen={onOpen} />
      <F name="inventory" value={f.inventory} index={index} onOpen={onOpen} />
    </article>
  );
}

function MapObj({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-map">
      {evidence.image && (
        <div className="obj-map-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={evidence.image} alt="" />
        </div>
      )}
      <footer className="obj-map-footer">
        <F name="title" value={f.title} index={index} onOpen={onOpen} />
        <F name="region" value={f.region} index={index} onOpen={onOpen} />
        <F name="scale" value={f.scale} index={index} onOpen={onOpen} />
        <F name="year" value={f.year} index={index} onOpen={onOpen} />
      </footer>
    </article>
  );
}

function Weather({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-weather">
      <F name="station" value={f.station} index={index} onOpen={onOpen} />
      <div className="obj-weather-reading">
        <F name="reading" value={f.reading} index={index} onOpen={onOpen} />
      </div>
      <F name="note" value={f.note} index={index} onOpen={onOpen} />
    </article>
  );
}

function Menu({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-menu">
      <F name="establishment" value={f.establishment} index={index} onOpen={onOpen} />
      <F name="course" value={f.course} index={index} onOpen={onOpen} />
      <F name="dish" value={f.dish} index={index} onOpen={onOpen} />
      <F name="price" value={f.price} index={index} onOpen={onOpen} />
    </article>
  );
}

function Photo({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-photo">
      {evidence.image && (
        <div className="obj-photo-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={evidence.image} alt="" />
        </div>
      )}
      <figcaption className="obj-photo-cap">
        <F name="subject" value={f.subject} index={index} onOpen={onOpen} />
        <F name="location" value={f.location} index={index} onOpen={onOpen} />
        <F name="negative" value={f.negative} index={index} onOpen={onOpen} />
        <F name="note" value={f.note} index={index} onOpen={onOpen} />
      </figcaption>
    </article>
  );
}

function Poster({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-poster">
      {evidence.image && (
        <div className="obj-poster-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={evidence.image} alt="" />
        </div>
      )}
      <F name="title" value={f.title} index={index} onOpen={onOpen} />
      <F name="subtitle" value={f.subtitle} index={index} onOpen={onOpen} />
      <F name="tag" value={f.tag} index={index} onOpen={onOpen} />
      <F name="year" value={f.year} index={index} onOpen={onOpen} />
    </article>
  );
}

function Letter({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-letter">
      <F name="from" value={f.from} index={index} onOpen={onOpen} />
      <F name="to" value={f.to} index={index} onOpen={onOpen} />
      <F name="date" value={f.date} index={index} onOpen={onOpen} />
      <F name="mark" value={f.mark} index={index} onOpen={onOpen} />
    </article>
  );
}

function Postcard({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-postcard">
      <div className="obj-postcard-front">
        {evidence.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={evidence.image} alt="" />
        ) : (
          <F name="place" value={f.place} index={index} onOpen={onOpen} />
        )}
      </div>
      <div className="obj-postcard-back">
        <F name="message" value={f.message} index={index} onOpen={onOpen} />
        <F name="stamp" value={f.stamp} index={index} onOpen={onOpen} />
        <F name="posted" value={f.posted} index={index} onOpen={onOpen} />
      </div>
    </article>
  );
}

function Manifest({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-manifest">
      <F name="vessel" value={f.vessel} index={index} onOpen={onOpen} />
      <F name="origin" value={f.origin} index={index} onOpen={onOpen} />
      <F name="cargo" value={f.cargo} index={index} onOpen={onOpen} />
      <F name="date" value={f.date} index={index} onOpen={onOpen} />
    </article>
  );
}

function Coin({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-coin">
      <div className="obj-coin-face" aria-hidden />
      <F name="denomination" value={f.denomination} index={index} onOpen={onOpen} />
      <F name="mint" value={f.mint} index={index} onOpen={onOpen} />
      <F name="year" value={f.year} index={index} onOpen={onOpen} />
      <F name="metal" value={f.metal} index={index} onOpen={onOpen} />
    </article>
  );
}

function Gravestone({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className="obj obj-gravestone">
      <F name="name" value={f.name} index={index} onOpen={onOpen} />
      <F name="years" value={f.years} index={index} onOpen={onOpen} />
      <F name="epitaph" value={f.epitaph} index={index} onOpen={onOpen} />
    </article>
  );
}

function Generic({ evidence, index, onOpen }: Omit<PhysicalObjectProps, "visible" | "seam">) {
  const f = fieldsOf(evidence);
  return (
    <article className={`obj obj-generic obj-generic--${evidence.medium}`}>
      {evidence.image && (
        <div className="obj-generic-visual">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={evidence.image} alt="" />
        </div>
      )}
      {Object.entries(f).map(([k, v]) => (
        <F key={k} name={k} value={v} index={index} onOpen={onOpen} />
      ))}
    </article>
  );
}

const LAYOUTS: Partial<
  Record<
    ArtifactMedium,
    ComponentType<Omit<PhysicalObjectProps, "visible" | "seam">>
  >
> = {
  ticket: Ticket,
  passport: Passport,
  identity_card: Passport,
  newspaper: Newspaper,
  receipt: Receipt,
  invoice: Receipt,
  menu: Menu,
  museum_label: MuseumLabel,
  catalog_card: MuseumLabel,
  map: MapObj,
  weather: Weather,
  photo: Photo,
  film_still: Photo,
  satellite: Photo,
  poster: Poster,
  advertisement: Poster,
  missing_poster: Poster,
  magazine: Poster,
  cassette: Poster,
  letter: Letter,
  postcard: Postcard,
  shipping_manifest: Manifest,
  coin: Coin,
  currency: Coin,
  gravestone: Gravestone,
  monument: Gravestone,
};

function ObjectShell({
  evidence,
  index,
  onOpen,
  seam,
}: Omit<PhysicalObjectProps, "visible">) {
  const Layout = LAYOUTS[evidence.medium] ?? Generic;
  return (
    <>
      <Layout evidence={evidence} index={index} onOpen={onOpen} />
      {seam && (
        <div className="obj-seam">
          <Layout evidence={seam} index={index} onOpen={onOpen} />
        </div>
      )}
    </>
  );
}

export function PhysicalObject({
  evidence,
  seam,
  visible,
  index,
  onOpen,
}: PhysicalObjectProps) {
  return (
    <div className={`surviving-view ${visible ? "surviving-view--visible" : ""}`}>
      <ObjectShell
        evidence={evidence}
        seam={seam}
        index={index}
        onOpen={onOpen}
      />
    </div>
  );
}
