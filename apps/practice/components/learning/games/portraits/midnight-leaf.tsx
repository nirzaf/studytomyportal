/*
 * Ari, the Midnight Leaf's projection artist: deep nocturnal-emerald studio
 * coat with a brass collar clasp, a backlit chartreuse leaf-vein lapel pin,
 * sculpted dark wavy hair with a subtle teal sheen, and a brass optical
 * visor headband resting cleanly above the brow. Drawn inside an 80 × 80 box;
 * GuidePicture adds the eyes at (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Deep botanical coat and layered collar. */}
    <path d="M9 80q3-17 17-21h28q14 4 17 21z" fill="#123c36" />
    <path d="M23 60l17 15l17-15l-4-2l-13 11l-13-11z" fill="#1f5e53" />
    <path
      d="M27 59l13 13l13-13"
      fill="none"
      stroke="#7be0b4"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Brass optical collar clasp. */}
    <circle
      cx="40"
      cy="72"
      r="3.4"
      fill="#d9a84e"
      stroke="#6d4c17"
      strokeWidth="1"
    />
    <circle cx="40" cy="72" r="1.4" fill="#a8f5e8" />
    {/* Glowing backlit leaf-vein lapel pin on right shoulder. */}
    <g transform="translate(57 67) rotate(24)">
      <path
        d="M0 7q-5-6 0-12q5 6 0 12z"
        fill="#a3e635"
        stroke="#0f3d2e"
        strokeWidth="1"
      />
      <path
        d="M0 6v-10M0 1l-2.2-2M0-1l2.2-2"
        fill="none"
        stroke="#0f3d2e"
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </g>
    {/* Subtle emerald scarf corner on left shoulder. */}
    <path d="M16 66q5-3 9 2l-4 7q-5-2-5-9z" fill="#2b8270" opacity="0.85" />
    {/* Neck, ears and face. */}
    <rect x="33" y="53" width="14" height="10" rx="4" fill="#9a6443" />
    <ellipse cx="17.5" cy="44" rx="3.8" ry="5.5" fill="#9a6443" />
    <ellipse cx="62.5" cy="44" rx="3.8" ry="5.5" fill="#9a6443" />
    {/* Tiny turquoise stud earrings. */}
    <circle cx="17" cy="47.5" r="1.5" fill="#5ce1e6" />
    <circle cx="63" cy="47.5" r="1.5" fill="#5ce1e6" />
    <ellipse cx="40" cy="43" rx="22" ry="22.5" fill="#b47852" />
    {/* Soft sculpted hair framing the forehead and temples. */}
    <path
      d="M17 41q-2-18 11-26q12-7 25-2q12 5 10 28q-3-10-10-15q-8-4-16-2q-10 3-20 17z"
      fill="#1b242a"
    />
    <path
      d="M21 25q10-8 24-7q9 1 14 7"
      fill="none"
      stroke="#366b64"
      strokeWidth="2.2"
      strokeLinecap="round"
      opacity="0.55"
    />
    {/* Brass projection-artist headband with dual glowing mini-lenses above the brow. */}
    <path
      d="M19 25q21-8 42 0"
      fill="none"
      stroke="#d4a147"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <circle
      cx="30"
      cy="22"
      r="4.6"
      fill="#0d2b2e"
      stroke="#e4bc69"
      strokeWidth="1.5"
    />
    <circle cx="30" cy="22" r="2.8" fill="#5eead4" opacity="0.72" />
    <circle cx="29" cy="21" r="0.9" fill="#ffffff" opacity="0.85" />
    <circle
      cx="50"
      cy="22"
      r="4.6"
      fill="#0d2b2e"
      stroke="#e4bc69"
      strokeWidth="1.5"
    />
    <circle cx="50" cy="22" r="2.8" fill="#a3e635" opacity="0.65" />
    <circle cx="49" cy="21" r="0.9" fill="#ffffff" opacity="0.85" />
    <path
      d="M34.8 22h10.4"
      stroke="#e4bc69"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Warm cheek tint (keeping eye region at (29,40) & (51,40) completely clear). */}
    <circle cx="24" cy="49" r="3.2" fill="#e08f70" opacity="0.45" />
    <circle cx="56" cy="49" r="3.2" fill="#e08f70" opacity="0.45" />
  </g>
);
