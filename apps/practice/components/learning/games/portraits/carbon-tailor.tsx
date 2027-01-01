/*
 * Devi, the kinetic fabric designer of Carbon Tailor: sculpted dark hair in
 * a studio bun fastened with a brass basting pin, an indigo linen smock with
 * cream sashiko running stitches, a draped saffron measuring tape around her
 * shoulders, and a brass snap-fastener clasp. Drawn inside an 80 × 80 box;
 * GuidePicture adds the eyes at (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Indigo linen atelier smock and collar. */}
    <path d="M8 80q3-17 18-21h28q15 4 18 21z" fill="#1e355c" />
    {/* Subtle sashiko running stitches along the shoulders. */}
    <path
      d="M14 73h10M56 73h10M18 68l7 2M62 68l-7 2"
      fill="none"
      stroke="#f2e7d0"
      strokeWidth="1.2"
      strokeDasharray="2.5 2.5"
      strokeLinecap="round"
      opacity="0.7"
    />
    {/* Crisp cream V-collar and brass snap fastener. */}
    <path
      d="M28 59l12 13l12-13"
      fill="#264373"
      stroke="#f4ebd8"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <circle
      cx="40"
      cy="74"
      r="3.4"
      fill="#d9a441"
      stroke="#7d561c"
      strokeWidth="0.9"
    />
    <circle cx="40" cy="74" r="1.2" fill="#f8e3a8" />

    {/* Draped saffron tailor's measuring tape around the neck. */}
    <path
      d="M26 59c-2 7-2 15-1 21h6c-1-6-1-13 0-19"
      fill="#e5a93c"
      stroke="#8d5b14"
      strokeWidth="0.9"
    />
    <path
      d="M54 59c2 7 2 15 1 21h-6c1-6 1-13 0-19"
      fill="#e5a93c"
      stroke="#8d5b14"
      strokeWidth="0.9"
    />
    <path
      d="M25.5 64h2.8M25 69h2.8M24.8 74h2.8M51.7 64h2.8M52.2 69h2.8M52.4 74h2.8"
      stroke="#5f3b0a"
      strokeWidth="0.9"
    />

    {/* Hair bun behind the head and brass basting pin. */}
    <circle cx="40" cy="14" r="9.5" fill="#1d1820" />
    <path
      d="M22 21L57 8"
      stroke="#d9a441"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle
      cx="58"
      cy="7.6"
      r="3.2"
      fill="#325891"
      stroke="#182a49"
      strokeWidth="0.8"
    />
    <circle cx="57" cy="6.6" r="1" fill="#b4cef2" opacity="0.85" />

    {/* Neck, ears and small brass stud earrings. */}
    <rect x="33" y="53" width="14" height="11" rx="4" fill="#9c643e" />
    <ellipse cx="18" cy="44" rx="4" ry="5.5" fill="#9c643e" />
    <ellipse cx="62" cy="44" rx="4" ry="5.5" fill="#9c643e" />
    <circle cx="18" cy="49" r="1.6" fill="#e6b95c" />
    <circle cx="62" cy="49" r="1.6" fill="#e6b95c" />

    {/* Face. */}
    <ellipse cx="40" cy="43" rx="22" ry="22.5" fill="#b87c52" />

    {/* Sculpted hair framing the brow cleanly above the eyes at y=40. */}
    <path
      d="M18 40c0-17 10-24 22-24s22 7 22 24c-2-9-9-15-22-16c-6 3-13 5-22 16z"
      fill="#1d1820"
    />
    <path
      d="M23 30c5-7 13-10 21-8"
      fill="none"
      stroke="#3f364a"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.7"
    />

    {/* Tiny traditional bindhi dot and rosy cheeks. */}
    <circle cx="40" cy="32.5" r="1.4" fill="#b83b2a" />
    <circle cx="23.5" cy="48.5" r="3.2" fill="#dc8668" opacity="0.52" />
    <circle cx="56.5" cy="48.5" r="3.2" fill="#dc8668" opacity="0.52" />
  </g>
);
