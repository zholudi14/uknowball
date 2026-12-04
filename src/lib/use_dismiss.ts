"use client";

// Closes a dropdown when the player taps or clicks outside it, or presses Escape.
// Shared by the language menu and the main menu in the header.

import { RefObject, useEffect } from "react";


export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) {
      return;
    }

    // pointerdown covers mouse, touch and pen.
    function on_pointer(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) {
        close();
      }
    }

    function on_key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
      }
    }

    document.addEventListener("pointerdown", on_pointer);
    document.addEventListener("keydown", on_key);

    return () => {
      document.removeEventListener("pointerdown", on_pointer);
      document.removeEventListener("keydown", on_key);
    };
  }, [ref, open, close]);
}
