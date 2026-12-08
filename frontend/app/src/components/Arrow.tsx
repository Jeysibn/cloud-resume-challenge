/*
 * Inline SVG arrows: Barlow has no "↗" glyph, so text arrows rendered as a
 * missing-glyph box. Each path is drawn in a 16 x 16 box with currentColor, so
 * the arrow takes the size (1em) and colour of the text around it.
 */
const paths = {
  out: "M4.5 11.5 11.5 4.5M6 4.5h5.5V10",
  down: "M8 3v10M3.75 8.75 8 13l4.25-4.25",
  right: "M3 8h10M8.75 3.75 13 8l-4.25 4.25",
  left: "M13 8H3M7.25 3.75 3 8l4.25 4.25",
} as const;

/** Decorative arrow that nudges in its own direction when its link or button is hovered or focused. */
export function Arrow({ dir }: { dir: keyof typeof paths }) {
  return (
    <span className="arrow" data-dir={dir} aria-hidden="true">
      <svg viewBox="0 0 16 16" width="1em" height="1em" focusable="false">
        <path d={paths[dir]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
