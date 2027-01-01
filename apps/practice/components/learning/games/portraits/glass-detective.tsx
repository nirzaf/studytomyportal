/*
 * Uma, the optical illustrator of The Glass Detective: swept dark hair pinned
 * with a brass clasp, an indigo darkroom waistcoat over a warm ivory collar
 * with a tiny brass loupe brooch, and a brass-rimmed jeweller's lens resting
 * above her brow alongside a drafting pencil tucked behind her ear. Drawn
 * inside an 80 × 80 box; GuidePicture adds the eyes at (29, 40) and (51, 40)
 * and the smile.
 */
export const portrait = (
  <g>
    {/* Deep indigo illustrator's waistcoat and ivory collar. */}
    <path d="M9 80q2-17 17-21h28q15 4 17 21z" fill="#1e2747" />
    <path
      d="M19 62l8 18M61 62l-8 18"
      stroke="#11162c"
      strokeWidth="1.8"
      opacity="0.7"
    />
    <path d="M27 59l13 13l13-13q-6-2-13-2t-13 2z" fill="#f3ead2" />
    <path
      d="M27 59l13 13l13-13"
      fill="none"
      stroke="#c89d4c"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {/* Brass waistcoat buttons. */}
    <circle cx="31" cy="74" r="1.8" fill="#d9ad55" />
    <circle cx="49" cy="74" r="1.8" fill="#d9ad55" />
    {/* Tiny brass magnifying-loupe brooch at the collar point. */}
    <line
      x1="40"
      y1="72"
      x2="45"
      y2="78"
      stroke="#a8792e"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle
      cx="40"
      cy="71"
      r="4.2"
      fill="#8fe3ea"
      fillOpacity="0.65"
      stroke="#d9ad55"
      strokeWidth="1.6"
    />
    <path
      d="M38.2 69.4q1.5-1 3-.3"
      fill="none"
      stroke="#fff9ea"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
    {/* Back hair bun peeking behind the left side. */}
    <circle cx="59" cy="24" r="9" fill="#231917" />
    <path
      d="M52 21q7-2 13 3"
      fill="none"
      stroke="#4b352d"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    {/* Brass hairpin angled through the bun. */}
    <line
      x1="50"
      y1="26"
      x2="68"
      y2="17"
      stroke="#e2b85e"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle
      cx="68.5"
      cy="16.8"
      r="2.1"
      fill="#f5d98a"
      stroke="#8a6220"
      strokeWidth="0.7"
    />
    {/* Neck, face and ears. */}
    <rect x="33" y="53" width="14" height="11" rx="4" fill="#9a6442" />
    <ellipse cx="40" cy="43" rx="22" ry="23" fill="#b47a53" />
    <ellipse cx="18" cy="44" rx="3.8" ry="5.5" fill="#9a6442" />
    <ellipse cx="62" cy="44" rx="3.8" ry="5.5" fill="#9a6442" />
    {/* Small brass stud earrings. */}
    <circle cx="17.5" cy="47.5" r="1.4" fill="#e6be68" />
    <circle cx="62.5" cy="47.5" r="1.4" fill="#e6be68" />
    {/* Drafting pencil tucked behind her right ear (viewer left). */}
    <g transform="rotate(-24 18 39)">
      <rect x="14" y="21" width="3.2" height="19" rx="0.8" fill="#d98b34" />
      <rect x="14" y="20" width="3.2" height="3.2" rx="0.6" fill="#c9c3b8" />
      <polygon points="14,40 17.2,40 15.6,44" fill="#f2d6ab" />
      <polygon points="15,42.5 16.2,42.5 15.6,44" fill="#231917" />
    </g>
    {/* Sculpted swept dark hair framing the forehead, clear of eyes at (29,40) and (51,40). */}
    <path
      d="M17 38q-1-20 23-22q24 2 23 22q-4-11-16-14q-8 3-17-1q-9 4-13 15z"
      fill="#231917"
    />
    <path
      d="M25 22q10-4 22-1"
      fill="none"
      stroke="#4d3830"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Brass headband with resting cyan-tinted jeweller's loupe on brow. */}
    <path
      d="M18 31q22-8 44 0"
      fill="none"
      stroke="#c89a42"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <circle cx="40" cy="26.5" r="7.4" fill="#9c7026" />
    <circle
      cx="40"
      cy="26.5"
      r="6.2"
      fill="#1b2640"
      stroke="#ebd088"
      strokeWidth="1.2"
    />
    <circle cx="40" cy="26.5" r="4.8" fill="#7ad7e4" fillOpacity="0.6" />
    <path
      d="M37.2 24.4q2.2-1.8 4.6-.5"
      fill="none"
      stroke="#fff9e6"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    {/* Warm cheek tint. */}
    <circle cx="24" cy="48.5" r="3.2" fill="#d97b62" opacity="0.45" />
    <circle cx="56" cy="48.5" r="3.2" fill="#d97b62" opacity="0.45" />
  </g>
);
