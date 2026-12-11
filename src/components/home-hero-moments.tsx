"use client";

import { useEffect, useState } from "react";

const MOMENTS = [
  { src: "/themes/nation.webp", label: "Place de la Nation" },
  { src: "/themes/forum.webp", label: "Forum IGF" },
  { src: "/themes/harvest.webp", label: "Sahel doré" },
  { src: "/themes/orbit.webp", label: "Nuit XR" },
  { src: "/themes/hearth.webp", label: "Gala" },
  { src: "/themes/dune.webp", label: "Dunes" },
  { src: "/brand/dary-festival.jpg", label: "Festival" },
] as const;

const CYCLE_MS = 4200;

/** Soft ambient stills cycling behind the home hero copy. */
export function HomeHeroMoments() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = window.setInterval(() => setTick((value) => value + 1), CYCLE_MS);
    return () => window.clearInterval(id);
  }, []);

  const active = tick % MOMENTS.length;

  return (
    <div className="saas-moments" aria-hidden="true">
      {MOMENTS.map((moment, index) => (
        <img
          key={moment.src}
          src={moment.src}
          alt=""
          className={index === active ? "saas-moment is-on" : "saas-moment"}
        />
      ))}
      <div className="saas-moments-wash" />
      <p className="saas-moment-label">{MOMENTS[active].label}</p>
    </div>
  );
}
