/*
 * Dev, a natural history illustrator restoring volcanic-island wildlife films:
 * olive-ochre field waistcoat over a cream collared shirt, brass magnifying
 * loupe on a teal lanyard, charcoal pencil tucked behind the ear, and a tiny
 * ash skimmer pin on the lapel. Drawn inside an 80 × 80 box; GuidePicture adds
 * the eyes at (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Shoulders, cream shirt and olive field waistcoat. */}
    <path d="M9 80q3-17 17-21h28q14 4 17 21z" fill="#6a7445" />
    <path d="M27 59l13 18l13-18z" fill="#f4ebd7" />
    <path
      d="M27 59l9 14l4-5l4 5l9-14"
      fill="none"
      stroke="#4b532f"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Waistcoat lapel button and subtle stitching. */}
    <circle
      cx="29"
      cy="72"
      r="2.2"
      fill="#c99b4a"
      stroke="#5e4317"
      strokeWidth="0.7"
    />
    <circle
      cx="51"
      cy="72"
      r="2.2"
      fill="#c99b4a"
      stroke="#5e4317"
      strokeWidth="0.7"
    />
    {/* Teal lanyard and brass specimen loupe. */}
    <path
      d="M27 60q5 12 13 16q8-4 13-16"
      fill="none"
      stroke="#236b73"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <circle
      cx="40"
      cy="75"
      r="4.8"
      fill="#d9aa52"
      stroke="#6f4e18"
      strokeWidth="0.9"
    />
    <circle cx="40" cy="75" r="3" fill="#c7e8e8" />
    <path
      d="M38.5 73.7q1-1 2.2-0.7"
      fill="none"
      stroke="#ffffff"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
    {/* Charcoal pencil tucked behind the right ear. */}
    <g transform="translate(61 36) rotate(-28)">
      <rect
        x="-2"
        y="-11"
        width="4"
        height="19"
        rx="1"
        fill="#e0a94c"
        stroke="#6e4b14"
        strokeWidth="0.7"
      />
      <polygon points="-2,8 2,8 0,13" fill="#f1d7b0" />
      <polygon points="-0.9,10.8 0.9,10.8 0,13" fill="#1e2428" />
      <rect x="-2" y="-13" width="4" height="3" rx="0.8" fill="#c96f62" />
    </g>
    {/* Neck, face and ears. */}
    <rect x="33" y="54" width="14" height="10" rx="4" fill="#8f5c3c" />
    <ellipse cx="40" cy="44" rx="22" ry="23" fill="#ad7652" />
    <ellipse cx="18" cy="45" rx="4" ry="5.5" fill="#8f5c3c" />
    <ellipse cx="62" cy="45" rx="4" ry="5.5" fill="#8f5c3c" />
    {/* Sculpted short dark hair leaving eyes at (29,40) and (51,40) clear. */}
    <path
      d="M17 42q0-23 23-24q22 1 23 24q-3-10-10-13q-6 4-13 2q-7 3-14-1q-6 3-9 12z"
      fill="#201a18"
    />
    <path
      d="M23 26q9-8 23-7q6 1 11 5q-9-2-18 1q-9-2-16 1z"
      fill="#3a302b"
      opacity="0.75"
    />
    {/* Warm cheeks. */}
    <circle cx="24" cy="49" r="3.2" fill="#d9896a" opacity="0.55" />
    <circle cx="56" cy="49" r="3.2" fill="#d9896a" opacity="0.55" />
    {/* Tiny ash skimmer brooch pinned on the left lapel (dark triangle vs pale oval wing). */}
    <g transform="translate(21 67) rotate(-12)">
      <polygon
        points="0,0 -6,-4.5 -5,3.5"
        fill="#182a31"
        stroke="#f4ebd7"
        strokeWidth="0.7"
      />
      <ellipse
        cx="3.2"
        cy="-0.4"
        rx="3.8"
        ry="2.8"
        fill="#f7efde"
        stroke="#182a31"
        strokeWidth="0.7"
      />
      <line
        x1="1"
        y1="-1"
        x2="5.4"
        y2="-1"
        stroke="#2c3e45"
        strokeWidth="0.7"
      />
      <line
        x1="1.2"
        y1="0.8"
        x2="5.2"
        y2="0.8"
        stroke="#2c3e45"
        strokeWidth="0.7"
      />
      <circle cx="0" cy="0" r="1.1" fill="#d9aa52" />
    </g>
  </g>
);
