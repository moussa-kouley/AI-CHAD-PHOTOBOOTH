"use client";

import { useEffect, useState } from "react";
import { EVENT_TEMPLATES } from "@/lib/dary-agenda";

const CYCLE_MS = 4800;

/** Compact rotating region preview — used only if a page embeds it. */
export function HomeLiveStill() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((value) => value + 1), CYCLE_MS);
    return () => window.clearInterval(id);
  }, []);

  const featured = EVENT_TEMPLATES[tick % EVENT_TEMPLATES.length];

  return (
    <figure className="home-live-still dary-live-still" suppressHydrationWarning>
      {EVENT_TEMPLATES.map((item, index) => (
        <img
          key={item.slug}
          src={item.cover}
          alt=""
          className={index === tick % EVENT_TEMPLATES.length ? "dary-live-img is-on" : "dary-live-img"}
          style={{ objectPosition: item.portrait }}
        />
      ))}
      <figcaption className="home-caption">
        <b>{featured.title}</b>
        <span>{featured.topic}</span>
      </figcaption>
    </figure>
  );
}
