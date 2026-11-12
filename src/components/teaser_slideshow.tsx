"use client";

// Home page teaser: cycles through quiz photos behind a grey cover
// with a big question mark, so players see what's coming without
// getting a clear look.

import Image from "next/image";
import { useEffect, useState } from "react";


const SLIDE_MS = 2500;   // time each photo stays on screen
const FADE_MS = 600;     // crossfade between photos


type TeaserSlideshowProps = {
  images: string[];
};


export function TeaserSlideshow({ images }: TeaserSlideshowProps) {
  const [current, set_current] = useState(0);

  useEffect(() => {
    if (images.length < 2) {
      return;
    }

    const timer = setInterval(() => {
      set_current((index) => (index + 1) % images.length);
    }, SLIDE_MS);

    return () => clearInterval(timer);
  }, [images.length]);


  return (
    <div className="relative aspect-[3/4] w-64 sm:w-72 overflow-hidden bg-silver">
      {images.map((src, index) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="(min-width: 640px) 288px, 256px"
          preload={index === 0}
          className="object-cover transition-opacity motion-reduce:transition-none"
          style={{
            opacity: index === current ? 1 : 0,
            transitionDuration: `${FADE_MS}ms`,
          }}
        />
      ))}

      {/* Grey cover with the question mark */}
      <div className="absolute inset-0 flex items-center justify-center bg-silver/30">
        <span aria-hidden="true" className="font-sans font-semibold text-9xl text-bone select-none opacity-50">
          ?
        </span>
      </div>
    </div>
  );
}
