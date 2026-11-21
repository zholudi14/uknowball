"use client";

// Sticker editor on the upload page: the player covers tags and logos with
// uknowball patches (bone or blood) or blur boxes before sending.
//
// - Drag a sticker to move it. Corner square: resize. Square above: rotate.
// - Keyboard: Tab to a sticker, arrows move, + / - resize, [ / ] rotate,
//   Delete removes. Shift makes steps bigger.
// - Limits from stickers.ts keep the piece visible (max count, max area).
//
// This is only a preview: the browser sends the positions and the server
// draws the same stickers into the photo (process_photo.ts).

/* eslint-disable @next/next/no-img-element -- the photo is a local blob URL. */

import { useEffect, useRef, useState } from "react";

import type { Dictionary } from "@/lib/i18n/dictionary";
import {
  BLUR_STRENGTH,
  covered_area,
  MAX_COVERED,
  MAX_STICKER_AREA,
  MAX_STICKERS,
  MIN_STICKER_SIDE,
  PATCH_RATIO,
  STICKER_FILES,
  type Sticker,
  type StickerKind,
} from "@/lib/uploads/stickers";


type Props = {
  t: Dictionary;
  src: string;
  width: number;    // photo size in px (sets the aspect ratio)
  height: number;
  stickers: Sticker[];
  on_change: (stickers: Sticker[]) => void;
};


type Drag = {
  mode: "move" | "resize" | "rotate";
  id: string;
  start_x: number;
  start_y: number;
  start: Sticker;
};


export function StickerEditor({ t, src, width, height, stickers, on_change }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);

  const [selected, set_selected] = useState<string | null>(null);
  const [box_width, set_box_width] = useState(0);

  const aspect = width / height;
  const covered = covered_area(stickers);


  // Blur previews scale with the photo's on-screen width.
  useEffect(() => {
    const element = box.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => set_box_width(entry.contentRect.width));

    observer.observe(element);

    return () => observer.disconnect();
  }, []);


  // ---- Changing stickers --------------------------------------------------

  function update(id: string, change: Partial<Sticker>) {
    on_change(stickers.map((sticker) => (sticker.id === id ? fit({ ...sticker, ...change }, id) : sticker)));
  }


  // Keeps a sticker inside the limits: centre on the photo, size between
  // the minimum and whatever area is still allowed.
  function fit(sticker: Sticker, id: string | null): Sticker {
    const others = covered_area(stickers.filter((other) => other.id !== id));
    const allowed = Math.min(MAX_STICKER_AREA, MAX_COVERED - others);

    let { w, h } = sticker;

    // Patches keep their 2:1 shape (in pixels).
    if (sticker.kind !== "blur") {
      h = (w * aspect) / PATCH_RATIO;
    }

    const area = w * h;

    if (area > allowed) {
      const scale = Math.sqrt(Math.max(allowed, 0) / area);

      w *= scale;
      h *= scale;
    }

    const grow = Math.max(MIN_STICKER_SIDE / w, MIN_STICKER_SIDE / h, 1);

    w = Math.min(1, w * grow);
    h = Math.min(1, h * grow);


    return {
      ...sticker,
      w,
      h,
      x: clamp(sticker.x, 0, 1),
      y: clamp(sticker.y, 0, 1),
      rotation: normalize_angle(sticker.rotation),
    };
  }


  function add(kind: StickerKind) {
    // New stickers land in the middle, nudged so they don't stack exactly.
    const nudge = (stickers.length % 4) * 0.04;

    const w = kind === "blur" ? 0.3 : 0.35;
    const h = kind === "blur" ? (0.3 * aspect) / 2 : (w * aspect) / PATCH_RATIO;

    const sticker = fit({ id: crypto.randomUUID(), kind, x: 0.5 + nudge, y: 0.5 + nudge, w, h, rotation: 0 }, null);

    on_change([...stickers, sticker]);
    set_selected(sticker.id);
  }


  function remove(id: string) {
    on_change(stickers.filter((sticker) => sticker.id !== id));
    set_selected(null);
  }


  const room_left = MAX_COVERED - covered >= MIN_STICKER_SIDE * MIN_STICKER_SIDE * 4;
  const can_add = stickers.length < MAX_STICKERS && room_left;


  // ---- Pointer: move, resize, rotate --------------------------------------

  function start_drag(event: React.PointerEvent, mode: Drag["mode"], sticker: Sticker) {
    event.preventDefault();
    event.stopPropagation();

    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);

    drag.current = { mode, id: sticker.id, start_x: event.clientX, start_y: event.clientY, start: sticker };
    set_selected(sticker.id);
  }


  function on_drag(event: React.PointerEvent) {
    const current = drag.current;
    const rect = box.current?.getBoundingClientRect();

    if (!current || !rect) {
      return;
    }

    const { start } = current;


    if (current.mode === "move") {
      update(current.id, {
        x: start.x + (event.clientX - current.start_x) / rect.width,
        y: start.y + (event.clientY - current.start_y) / rect.height,
      });

      return;
    }


    // Pointer position relative to the sticker's centre, in px.
    const dx = event.clientX - (rect.left + start.x * rect.width);
    const dy = event.clientY - (rect.top + start.y * rect.height);


    if (current.mode === "rotate") {
      // The handle sits above the sticker, so "straight up" means 0 degrees.
      let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

      // Snap to every 45 degrees when close.
      const snapped = Math.round(angle / 45) * 45;

      if (Math.abs(angle - snapped) < 4) {
        angle = snapped;
      }

      update(current.id, { rotation: angle });

      return;
    }


    // Resize: turn the pointer into the sticker's own (unrotated) frame;
    // the corner handle then sits at (half width, half height).
    const radians = (-start.rotation * Math.PI) / 180;
    const local_x = dx * Math.cos(radians) - dy * Math.sin(radians);
    const local_y = dx * Math.sin(radians) + dy * Math.cos(radians);

    let w = (2 * Math.abs(local_x)) / rect.width;
    let h = (2 * Math.abs(local_y)) / rect.height;

    // Patches: follow whichever side the pointer pulls further.
    if (start.kind !== "blur") {
      w = Math.max(w, (h * PATCH_RATIO) / aspect);
      h = (w * aspect) / PATCH_RATIO;
    }

    update(current.id, { w, h });
  }


  function end_drag() {
    drag.current = null;
  }


  // ---- Keyboard ------------------------------------------------------------

  function on_key(event: React.KeyboardEvent, sticker: Sticker) {
    const step = event.shiftKey ? 0.05 : 0.01;
    const turn = event.shiftKey ? 15 : 5;
    const grow = event.shiftKey ? 1.15 : 1.05;

    const changes: Record<string, Partial<Sticker>> = {
      ArrowLeft: { x: sticker.x - step },
      ArrowRight: { x: sticker.x + step },
      ArrowUp: { y: sticker.y - step },
      ArrowDown: { y: sticker.y + step },
      "+": { w: sticker.w * grow, h: sticker.h * grow },
      "=": { w: sticker.w * grow, h: sticker.h * grow },
      "-": { w: sticker.w / grow, h: sticker.h / grow },
      "[": { rotation: sticker.rotation - turn },
      "]": { rotation: sticker.rotation + turn },
    };

    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      remove(sticker.id);
      return;
    }

    if (changes[event.key]) {
      event.preventDefault();
      update(sticker.id, changes[event.key]);
    }
  }


  // ---- Drawing ---------------------------------------------------------------

  const tools: { kind: StickerKind; label: string }[] = [
    { kind: "bone", label: t.sticker_bone },
    { kind: "blood", label: t.sticker_blood },
    { kind: "blur", label: t.sticker_blur },
  ];

  const kind_name: Record<StickerKind, string> = {
    bone: t.sticker_bone,
    blood: t.sticker_blood,
    blur: t.sticker_blur,
  };


  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {tools.map((tool) => (
          <button
            key={tool.kind}
            type="button"
            disabled={!can_add}
            onClick={() => add(tool.kind)}
            className="
              flex cursor-pointer items-center gap-2 border border-blood px-3 py-2 text-sm font-light
              transition-colors duration-150 hover:bg-blood hover:text-bone
              disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-blood
            "
          >
            <ToolSwatch kind={tool.kind} />
            + {tool.label}
          </button>
        ))}

        <button
          type="button"
          disabled={!selected}
          onClick={() => selected && remove(selected)}
          className="
            ml-auto cursor-pointer px-1 py-2 text-sm font-light underline underline-offset-4 decoration-1
            hover:decoration-2 disabled:cursor-not-allowed disabled:no-underline disabled:opacity-40
          "
        >
          {t.sticker_remove}
        </button>
      </div>


      {/* Photo with the stickers on top */}
      <div
        ref={box}
        onPointerDown={() => set_selected(null)}
        className="relative mx-auto touch-none select-none border border-blood"
        style={{ width: `min(100%, calc(70vh * ${aspect}))`, aspectRatio: `${width} / ${height}` }}
      >
        {/* Layer 1: photo and sticker art, cut off at the photo's edge like the server does. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img src={src} alt="" draggable={false} className="absolute inset-0 size-full" />

          {stickers.map((sticker) => (
            <div key={sticker.id} className="absolute" style={place(sticker)}>
              {sticker.kind === "blur" ? (
                <div
                  className="size-full"
                  style={{ backdropFilter: `blur(${BLUR_STRENGTH * box_width}px)` }}
                />
              ) : (
                <img src={STICKER_FILES[sticker.kind]} alt="" draggable={false} className="size-full" />
              )}
            </div>
          ))}
        </div>


        {/* Layer 2: invisible boxes you grab, with handles that may stick out past the edge. */}
        {stickers.map((sticker, i) => {
          const active = sticker.id === selected;

          return (
            <div
              key={sticker.id}
              role="button"
              tabIndex={0}
              aria-label={`${kind_name[sticker.kind]} ${i + 1}`}
              aria-pressed={active}
              onPointerDown={(event) => start_drag(event, "move", sticker)}
              onPointerMove={on_drag}
              onPointerUp={end_drag}
              onPointerCancel={end_drag}
              onFocus={() => set_selected(sticker.id)}
              onKeyDown={(event) => on_key(event, sticker)}
              className={`
                absolute cursor-move outline-none
                ${active ? "z-10" : ""}
              `}
              style={place(sticker)}
            >
              {active && (
                <>
                  {/* Selection frame: bone line with a blood edge, visible on any photo. */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-px border border-dashed border-bone shadow-[0_0_0_1px_var(--color-blood)]"
                  />

                  {/* Rotate: line up to a square above the sticker. */}
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-full left-1/2 h-6 w-px -translate-x-1/2 bg-bone" />

                  <Handle
                    label={t.sticker_rotate}
                    className="bottom-full left-1/2 mb-6 -translate-x-1/2 translate-y-1/2 cursor-grab"
                    on_down={(event) => start_drag(event, "rotate", sticker)}
                    on_move={on_drag}
                    on_up={end_drag}
                  />

                  <Handle
                    label={t.sticker_resize}
                    className="right-0 bottom-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize"
                    on_down={(event) => start_drag(event, "resize", sticker)}
                    on_move={on_drag}
                    on_up={end_drag}
                  />
                </>
              )}
            </div>
          );
        })}
      </div>


      {/* How much is covered, against the limit */}
      <div className="flex flex-col gap-2 text-sm font-light">
        <div aria-hidden="true" className="h-px w-full bg-blood/20">
          <div className="h-px bg-blood" style={{ width: `${Math.min(1, covered / MAX_COVERED) * 100}%` }} />
        </div>

        <p>
          {t.sticker_covered}: {Math.round(covered * 100)}% / {Math.round(MAX_COVERED * 100)}%
          {" · "}
          {stickers.length} / {MAX_STICKERS}
        </p>
      </div>
    </div>
  );
}


function Handle({ label, className, on_down, on_move, on_up }: {
  label: string;
  className: string;
  on_down: (event: React.PointerEvent) => void;
  on_move: (event: React.PointerEvent) => void;
  on_up: () => void;
}) {
  return (
    <span
      aria-label={label}
      title={label}
      onPointerDown={on_down}
      onPointerMove={on_move}
      onPointerUp={on_up}
      onPointerCancel={on_up}
      className={`
        absolute size-4 border border-blood bg-bone
        pointer-coarse:size-6
        ${className}
      `}
    />
  );
}


// Small sample of each sticker in the toolbar buttons.
function ToolSwatch({ kind }: { kind: StickerKind }) {
  const colors: Record<StickerKind, string> = {
    bone: "bg-bone border-blood",
    blood: "bg-blood border-blood",
    blur: "bg-blood/30 border-blood border-dashed",
  };

  return <span aria-hidden="true" className={`inline-block h-3 w-6 border ${colors[kind]}`} />;
}


// Centre, size and rotation of a sticker as CSS.
function place(sticker: Sticker): React.CSSProperties {
  return {
    left: `${sticker.x * 100}%`,
    top: `${sticker.y * 100}%`,
    width: `${sticker.w * 100}%`,
    height: `${sticker.h * 100}%`,
    transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
  };
}


function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}


// Keeps angles in -180..180, the range the server accepts.
function normalize_angle(angle: number): number {
  const wrapped = ((angle + 180) % 360 + 360) % 360 - 180;

  return Math.round(wrapped * 10) / 10;
}
