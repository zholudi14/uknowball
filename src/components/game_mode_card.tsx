// One game mode option: a numbered card with a photo that represents
// the style, a short description, and the mode name as a SecondaryButton.
// The photo is black-and-white and turns to color when the card is hovered.

import Image from "next/image";

import { SecondaryButton } from "@/components/secondary_button";


type GameModeCardProps = {
  number: string;
  name: string;
  description: string;
  image: string;
};


export function GameModeCard({ number, name, description, image }: GameModeCardProps) {
  return (
    <article
      className="
        group/card flex w-72 flex-col border border-blood bg-bone/60 p-4
        transition-transform duration-300 hover:-translate-y-1
        motion-reduce:transition-none motion-reduce:hover:translate-y-0
      "
    >
      <div className="flex items-baseline justify-between text-blood">
        <span className="font-display font-light text-3xl">{number}</span>
      </div>


      <div className="relative mt-3 aspect-[3/4] w-full border-8 border-bone">
        <Image
          src={image}
          alt=""
          fill
          sizes="256px"
          className="
            object-cover grayscale transition-[filter] duration-500
            group-hover/card:grayscale-0
          "
        />
      </div>


      <p className="mt-4 min-h-12 text-blood font-light leading-snug">
        {description}
      </p>


      <SecondaryButton className="mt-4 w-full">
        {name}
      </SecondaryButton>
    </article>
  );
}
