/*
 * Ravi, the architectural model maker of the Noon Gate: warm sunlit linen
 * apron over a deep teal-slate shirt, brass vernier caliper tucked in the
 * breast pocket, sculpted dark hair with a bronze pencil behind the ear, and
 * a small carved sandstone collar clasp. Drawn inside an 80 × 80 box;
 * GuidePicture adds the eyes at (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Shoulders: deep verdigris-slate work shirt under a warm linen apron. */}
    <path d="M8 80q3-17 18-21h28q15 4 18 21z" fill="#235c5a" />
    {/* Linen apron straps and bib. */}
    <path
      d="M25 60h30l4 20H21z"
      fill="#e8dcc4"
      stroke="#b5a382"
      strokeWidth="1.2"
    />
    <path
      d="M26 59l-3 10M54 59l3 10"
      stroke="#c9b48f"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Apron pocket holding a brass vernier ruler. */}
    <rect
      x="42"
      y="67"
      width="13"
      height="10"
      rx="1.5"
      fill="#d9c9ab"
      stroke="#9e8a68"
      strokeWidth="0.9"
    />
    <rect
      x="46"
      y="60.5"
      width="3.8"
      height="11"
      rx="0.8"
      fill="#d9a441"
      stroke="#7d561c"
      strokeWidth="0.8"
    />
    <path d="M46 63h2.2M46 65.5h1.5" stroke="#5c3d10" strokeWidth="0.7" />
    <circle cx="49" cy="61.5" r="1.4" fill="#f6dc93" />
    {/* Shirt collar V and small bronze heron pin. */}
    <path
      d="M31 59l9 8l9-8"
      fill="none"
      stroke="#18403f"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <circle
      cx="31"
      cy="70"
      r="2.8"
      fill="#c98e3a"
      stroke="#6d4716"
      strokeWidth="0.8"
    />
    <path
      d="M29.8 71q1.2-2.2 2.4-1.8"
      fill="none"
      stroke="#fff3cf"
      strokeWidth="0.8"
      strokeLinecap="round"
    />
    {/* Pencil tucked behind Ravi's right ear. */}
    <g transform="translate(62 34) rotate(26)">
      <rect
        x="-1.6"
        y="-12"
        width="3.2"
        height="17"
        rx="0.7"
        fill="#d49a2a"
        stroke="#734d14"
        strokeWidth="0.7"
      />
      <path d="M-1.6 5l1.6 4l1.6-4z" fill="#e8cfa0" />
      <path d="M-0.6 7.5l0.6 1.5l0.6-1.5z" fill="#2f241c" />
    </g>
    {/* Neck, ears and warm sandstone-lit face. */}
    <rect x="33" y="53" width="14" height="10" rx="4" fill="#8c5a3c" />
    <ellipse cx="18" cy="44" rx="4" ry="5.5" fill="#9a6443" />
    <ellipse cx="62" cy="44" rx="4" ry="5.5" fill="#9a6443" />
    <ellipse cx="40" cy="43" rx="22" ry="23" fill="#b47b56" />
    {/* Soft sunlight rim along left cheek and brow. */}
    <path
      d="M20 40q1-14 14-18q-10 7-11 20q0 8 5 14q-8-5-8-16z"
      fill="#cb936a"
      opacity="0.45"
    />
    {/* Sculpted dark hair with architectural wave. */}
    <path
      d="M17 38q-1-16 14-21q10-3 21 0q12 4 11 21q-4-8-10-10q-7 3-13 1q-7 3-13 0q-6 1-10 9z"
      fill="#231a16"
    />
    <path
      d="M24 22q11-5 24-2q7 2 10 8q-8-4-17-4q-8 0-17 3z"
      fill="#3d2f28"
      opacity="0.7"
    />
    {/* Soft blush cheeks beneath the eye area. */}
    <circle cx="24" cy="49" r="3" fill="#d9896c" opacity="0.52" />
    <circle cx="56" cy="49" r="3" fill="#d9896c" opacity="0.52" />
  </g>
);
