/*
 * Suren, the city surveyor of The Sideways City: an ivory linen drafting coat
 * with a terracotta shoulder sash, a brass compass clasp, dark swept hair
 * beneath a sunlit pith surveyor's cap, and a corner of a transparent grid map
 * tucked beside the collar. Drawn inside an 80 × 80 box; GuidePicture adds the
 * eyes at (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Shoulders and ivory surveyor's coat with terracotta sash. */}
    <path
      d="M10 80q3-17 17-20h26q14 3 17 20z"
      fill="#efe6d3"
      stroke="#6e563f"
      strokeWidth="1.2"
    />
    <path d="M18 63l22 17h14l-26-20z" fill="#b8573b" opacity="0.92" />
    <path
      d="M28 60l12 11l12-11"
      fill="none"
      stroke="#8d4630"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Brass compass clasp on the collar. */}
    <circle
      cx="40"
      cy="71"
      r="4.2"
      fill="#d8a84e"
      stroke="#6f4d18"
      strokeWidth="1.1"
    />
    <path d="M40 68l1.3 3l-1.3 3l-1.3-3z" fill="#175c63" />

    {/* Tiny rolled transparent grid map tucked on the right shoulder. */}
    <g transform="translate(59 61) rotate(14)">
      <rect
        x="-4"
        y="-7"
        width="10"
        height="17"
        rx="2"
        fill="#d9efe9"
        stroke="#175c63"
        strokeWidth="1"
      />
      <path
        d="M-2 -3h6M-2 1h6M-2 5h6M1 -6v14"
        stroke="#175c63"
        strokeWidth="0.6"
        opacity="0.7"
      />
      <circle
        cx="1"
        cy="-7"
        r="2.2"
        fill="#efe6d3"
        stroke="#175c63"
        strokeWidth="0.8"
      />
    </g>

    {/* Neck, face and ears. */}
    <rect x="33" y="53" width="14" height="10" rx="4" fill="#9a643d" />
    <ellipse cx="18" cy="45" rx="4" ry="5.5" fill="#9a643d" />
    <ellipse cx="62" cy="45" rx="4" ry="5.5" fill="#9a643d" />
    <ellipse cx="40" cy="43" rx="22" ry="23" fill="#b4794d" />

    {/* Subtle warm blush cheeks. */}
    <circle cx="24" cy="49" r="3" fill="#d97b62" opacity="0.5" />
    <circle cx="56" cy="49" r="3" fill="#d97b62" opacity="0.5" />

    {/* Dark sculpted hair around temples beneath the cap. */}
    <path
      d="M18 39q0-15 22-16q22 1 22 16q-5-8-10-9q-6 2-12 0q-6 2-12 0q-5 1-10 9z"
      fill="#261c17"
    />
    <path d="M18 38q-1 5 2 8l2-5zM62 38q1 5-2 8l-2-5z" fill="#261c17" />

    {/* Sunlit surveyor's cap with terracotta band and brass origin pin. */}
    <path
      d="M14 28q4-19 26-20q22 1 26 20q-26-5-52 0z"
      fill="#f3e9d2"
      stroke="#6e563f"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M15 26q25-5 50 0l-1 4q-24-5-48 0z"
      fill="#b8573b"
      stroke="#6e3222"
      strokeWidth="0.9"
    />
    {/* Cap brim casting a crisp shadow edge above the brow. */}
    <path
      d="M11 30q29-8 58 0q-2 4-7 4q-22-5-44 0q-5 0-7-4z"
      fill="#d8c5a0"
      stroke="#6e563f"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Tiny brass north-arrow badge on front of cap band. */}
    <circle
      cx="40"
      cy="21"
      r="4"
      fill="#e3b659"
      stroke="#6f4d18"
      strokeWidth="1"
    />
    <path d="M40 18l1.6 3.6l-1.6-0.8l-1.6 0.8z" fill="#175c63" />

    {/* Drafting brass pencil tucked behind the right ear. */}
    <g transform="translate(63 39) rotate(-32)">
      <rect
        x="-1.4"
        y="-9"
        width="2.8"
        height="14"
        rx="0.6"
        fill="#d8a84e"
        stroke="#6f4d18"
        strokeWidth="0.6"
      />
      <path d="M-1.4 5h2.8l-1.4 3z" fill="#f3e9d2" />
    </g>
  </g>
);
