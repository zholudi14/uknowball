// Secondary button: bone background, blood text, thin sans font.
// Accepts all normal <button> props (onClick, aria-label, disabled, ...).
//
// Hover: the blood color "pixelates" in. A grid of small square pixels
// sits over the button, and each pixel flips to blood after its own
// random-looking delay. On mouse leave they flip back the same way.
// Once all pixels are in, the button's own background turns blood too,
// hiding any hairline gaps between pixels.


type SecondaryButtonProps = React.ComponentProps<"button">;


const PIXEL_SIZE = 6;       // px, size of one square pixel
const PIXEL_COUNT = 360;    // enough pixels to cover a ~200 x 60 px button
const DURATION_MS = 200;    // total time for all pixels to flip


// Same delay for each pixel on every render (server and browser),
// but spread out so the order looks random.
const PIXEL_DELAYS = Array.from({ length: PIXEL_COUNT }, (_, i) => {
  let hash = i + 1;

  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  hash = (hash ^ (hash >>> 16)) >>> 0;

  return Math.round((hash % 1000) / 1000 * DURATION_MS);
});


export function SecondaryButton({ children, className = "", ...props }: SecondaryButtonProps) {
  return (
    <button
      type="button"
      className={`
        group relative isolate overflow-visible
        bg-bone text-blood font-sans font-thin text-2xl px-5 py-3 cursor-pointer
        border border-blood hover:border-bone
        outline-0 outline-solid outline-blood
        [transition:color_150ms,outline-width_150ms,border-radius_150ms,border-color_150ms,background-color_0ms]
        hover:text-bone hover:outline-4 hover:rounded-[2px]
        hover:bg-blood hover:[transition-delay:0ms,0ms,0ms,0ms,200ms]
        disabled:pointer-events-none disabled:opacity-50
        ${className}
      `}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
      >
        {/* One pixel wider than the button, so the right edge is always covered. */}
        <span
          className="grid content-start"
          style={{
            width: `calc(100% + ${PIXEL_SIZE}px)`,
            gridTemplateColumns: `repeat(auto-fill, ${PIXEL_SIZE}px)`,
          }}
        >
          {PIXEL_DELAYS.map((delay, i) => (
            <span
              key={i}
              className="
                bg-blood opacity-0 group-hover:opacity-100
                transition-opacity duration-0
                [transition-delay:var(--delay)]
                motion-reduce:[transition-delay:0ms]
              "
              style={{
                width: PIXEL_SIZE,
                height: PIXEL_SIZE,
                ["--delay" as string]: `${delay}ms`,
              }}
            />
          ))}
        </span>
      </span>

      {children}
    </button>
  );
}
