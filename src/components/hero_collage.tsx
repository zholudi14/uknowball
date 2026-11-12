"use client";

// Home page background collage: 6-8 quiz photos laid around the edges
// of the first screen like prints on a table, leaving the middle free
// for the headline. A new layout on every visit.
//
// - Photos are shown in matte black-and-white, so the page stays in palette.
// - Each photo drifts upward at its own speed while scrolling (depth effect).
// - The whole collage fades out as you scroll (--hero-fade, scroll_fade.tsx).

import Image from "next/image";
import { useEffect, useState } from "react";


const MAX_ROTATION = 10;   // degrees, each photo is tilted between -10 and 10
const JITTER = 5;          // % a photo may move away from its slot


// Spots around the edges of the screen (center of each photo, in %).
// The middle stays clear for the headline.
const SLOTS = [
  { left: 9, top: 26 },
  { left: 28, top: 14 },
  { left: 72, top: 14 },
  { left: 91, top: 26 },
  { left: 7, top: 74 },
  { left: 27, top: 88 },
  { left: 73, top: 88 },
  { left: 93, top: 74 },
];


type Placement = {
  src: string;
  left: number;
  top: number;
  rotate: number;
  depth: number;    // how fast it drifts while scrolling
  delay: number;    // ms before it fades in
};


type HeroCollageProps = {
  images: string[];
};


function random_between(min: number, max: number) {
  return min + Math.random() * (max - min);
}


function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}


function make_layout(images: string[]): Placement[] {
  const count = Math.min(images.length, Math.floor(random_between(6, 9)));
  const slots = shuffle(SLOTS).slice(0, count);
  const picked = shuffle(images).slice(0, count);

  return picked.map((src, index) => ({
    src,
    left: slots[index].left + random_between(-JITTER, JITTER),
    top: slots[index].top + random_between(-JITTER, JITTER),
    rotate: random_between(-MAX_ROTATION, MAX_ROTATION),
    depth: random_between(0.15, 0.6),
    delay: index * 90,
  }));
}


export function HeroCollage({ images }: HeroCollageProps) {
  // Empty on the server; the random layout is made in the browser,
  // so every visit gets a different one.
  const [layout, set_layout] = useState<Placement[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      set_layout(make_layout(images));
    });

    return () => cancelAnimationFrame(frame);
  }, [images]);


  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      style={{ opacity: "var(--hero-fade, 1)" }}
    >
      {layout.map((photo) => (
        <div
          key={photo.src}
          className="absolute aspect-[3/4] w-32 sm:w-44 lg:w-56"
          style={{
            left: `${photo.left}%`,
            top: `${photo.top}%`,
            transform: `
              translate(-50%, -50%)
              translateY(calc(var(--scroll-y, 0) * ${-photo.depth}px))
              rotate(${photo.rotate}deg)
            `,
          }}
        >
          <div
            className="relative h-full w-full border-8 border-bone animate-[photo-in_700ms_ease-out_both]"
            style={{ animationDelay: `${photo.delay}ms` }}
          >
            <Image
              src={photo.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 224px, (min-width: 640px) 176px, 128px"
              className="object-cover grayscale contrast-90 brightness-95"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
