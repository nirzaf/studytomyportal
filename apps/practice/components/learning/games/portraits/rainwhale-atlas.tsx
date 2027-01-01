/* The guide's portrait, drawn inside an 80 × 80 box (eyes and mouth are added by GuidePicture). */
export const portrait = (
  <g>
    {/* The survey kite on its string. */}
    <path
      d="M66 4l7 9-7 12-7-12z"
      fill="#e76f51"
      stroke="#fff"
      strokeWidth="1.2"
    />
    <path d="M66 4v21M59 13h14" stroke="#7a4b2a" strokeWidth="0.8" />
    <path
      d="M66 25q-3 5 1 9q3 4-1 8"
      fill="none"
      stroke="#f3ead8"
      strokeWidth="1"
    />
    {/* Mustard raincoat collar. */}
    <path d="M14 80q2-14 26-14t26 14z" fill="#e3b341" />
    <path d="M30 68l10 8 10-8" fill="none" stroke="#b38420" strokeWidth="2" />
    <ellipse cx="40" cy="44" rx="23" ry="25" fill="#a5704a" />
    {/* Hair swept back into a high bun. */}
    <path
      d="M16 42q-2-26 24-26t24 26q-6-14-24-15q-18 1-24 15z"
      fill="#24170f"
    />
    <circle cx="46" cy="14" r="9" fill="#24170f" />
    <path
      d="M17 40q-3 10 2 18"
      fill="none"
      stroke="#24170f"
      strokeWidth="4"
      strokeLinecap="round"
    />
    {/* A folded-paper hair clip with its crease. */}
    <path
      d="M50 6l12 4-6 10z"
      fill="#fbf7ee"
      stroke="#5b4b8a"
      strokeWidth="1"
    />
    <path
      d="M50 6l6 14"
      stroke="#5b4b8a"
      strokeWidth="0.9"
      strokeDasharray="2 1.5"
    />
    {/* A brass pencil tucked behind the ear. */}
    <path
      d="M62 34l8-12"
      stroke="#e3b341"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M70 22l1.5-2.5"
      stroke="#24170f"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </g>
);
