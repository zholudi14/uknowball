"use client";

// Brand picker with room for collaborations: one dropdown per brand, and a
// "+" button that adds another (up to MAX_COLLAB_BRANDS extra brands).
// The first brand is the main one: it is the right answer in the game.
// Used on the upload page and in the admin review cards.

import type { Dictionary } from "@/lib/i18n/dictionary";
import { MAX_COLLAB_BRANDS } from "@/lib/uploads/types";


export type BrandOption = { id: number; name: string };


type BrandPickerProps = {
  t: Dictionary;
  brands: BrandOption[];

  // Brand ids as strings, main brand first. "" = not picked yet.
  value: string[];
  on_change: (value: string[]) => void;

  // id of the first dropdown, so a <label htmlFor> can point at it.
  id?: string;

  // Look of each dropdown (the upload page and admin cards differ in size).
  field_class: string;

  // Shows "Pick the brand" as the first choice (the upload page).
  with_placeholder?: boolean;
};


export function BrandPicker({ t, brands, value, on_change, id, field_class, with_placeholder }: BrandPickerProps) {
  const can_add = value.length < 1 + MAX_COLLAB_BRANDS;


  function set_at(index: number, brand_id: string) {
    on_change(value.map((current, i) => (i === index ? brand_id : current)));
  }

  function remove_at(index: number) {
    on_change(value.filter((_, i) => i !== index));
  }


  return (
    <div className="flex flex-col gap-2">
      {value.map((brand_id, index) => {
        // A brand already picked in another dropdown isn't offered again.
        const taken = new Set(value.filter((other, i) => i !== index && other));

        return (
          <div key={index} className="flex items-stretch gap-2">
            <span className="relative flex-1">
              <select
                id={index === 0 ? id : undefined}
                aria-label={index === 0 ? undefined : `${t.upload_brand} ${index + 1}`}
                value={brand_id}
                onChange={(event) => set_at(index, event.target.value)}
                className={`${field_class} w-full cursor-pointer appearance-none pr-12`}
              >
                {(with_placeholder || index > 0) && <option value="">{t.upload_brand_pick}</option>}

                {brands
                  .filter((brand) => !taken.has(String(brand.id)))
                  .map((brand) => (
                    <option key={brand.id} value={brand.id}>{brand.name}</option>
                  ))}
              </select>

              {/* Thin arrow (the native one is hidden by appearance-none). */}
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2"
              >
                <path d="M3 6l5 5 5-5" vectorEffect="non-scaling-stroke" />
              </svg>
            </span>


            {/* The main brand can be changed, not removed. */}
            {index > 0 && (
              <button
                type="button"
                aria-label={t.upload_brand_remove}
                title={t.upload_brand_remove}
                onClick={() => remove_at(index)}
                className="
                  flex w-12 shrink-0 items-center justify-center border border-blood
                  text-blood cursor-pointer hover:bg-blood hover:text-bone
                  focus-visible:outline-2 focus-visible:outline-blood
                "
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" className="size-4">
                  <path d="M3 3l10 10M13 3L3 13" vectorEffect="non-scaling-stroke" />
                </svg>
              </button>
            )}
          </div>
        );
      })}


      {value.length > 1 && <p className="text-sm font-light opacity-70">{t.upload_brand_collab_hint}</p>}


      {can_add && (
        <button
          type="button"
          onClick={() => on_change([...value, ""])}
          className="
            group flex items-center gap-3 self-start py-1 font-light text-blood cursor-pointer
            focus-visible:outline-2 focus-visible:outline-blood
          "
        >
          <span
            aria-hidden="true"
            className="
              flex size-8 items-center justify-center border border-blood
              group-hover:bg-blood group-hover:text-bone
            "
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" className="size-4">
              <path d="M8 2v12M2 8h12" vectorEffect="non-scaling-stroke" />
            </svg>
          </span>

          <span className="underline-offset-4 decoration-1 group-hover:underline">{t.upload_brand_add}</span>
        </button>
      )}
    </div>
  );
}


// The picked brands as the upload form / review_submission need them:
// the main brand, and the other non-empty picks.
export function split_brands(value: string[]): { main: string; collab: number[] } {
  const picked = value.filter(Boolean);

  return {
    main: picked[0] ?? "",
    collab: picked.slice(1).map(Number),
  };
}
