/*
 * Nila, the stage engineer of the paper theatre. Drawn inside an 80 × 80 box;
 * GuidePicture adds the eyes at (29, 40) and (51, 40) and a smile.
 */
export const portrait = (
  <g>
    {/* hair at the back and a bun held with a pencil */}
    <ellipse cx="40" cy="40" rx="27" ry="26" fill="#2a1c24" />
    <circle cx="40" cy="12" r="9" fill="#2a1c24" />
    <path
      d="M27 8l26 9"
      stroke="#f2b33c"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path d="M51 16.4l4 1.4-3.2 1.6z" fill="#3b2a20" />
    <path
      d="M27 8l-2-0.8"
      stroke="#e2674f"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* face */}
    <ellipse cx="40" cy="46" rx="22" ry="24" fill="#9a6544" />
    {/* side hair */}
    <path d="M18 44q-2-22 22-24q-14 6-16 26z" fill="#2a1c24" />
    <path d="M62 44q2-22-22-24q14 6 16 26z" fill="#2a1c24" />
    {/* folded-paper headband: an accordion strip */}
    <path
      d="M17 31l6-5 6 5 6-5 5 4 5-4 6 5 6-5 6 5v5l-6-5-6 5-6-5-5 4-5-4-6 5-6-5-6 5z"
      fill="#fffaf0"
      stroke="#cdb48a"
      strokeWidth="0.8"
    />
    <path
      d="M23 26v5M35 26v5M45 26v5M57 26v5"
      stroke="#e2674f"
      strokeWidth="1.2"
    />
    {/* earrings: tiny paper rings */}
    <circle
      cx="18.5"
      cy="52"
      r="2.6"
      fill="none"
      stroke="#f2b33c"
      strokeWidth="1.4"
    />
    <circle
      cx="61.5"
      cy="52"
      r="2.6"
      fill="none"
      stroke="#f2b33c"
      strokeWidth="1.4"
    />
    {/* cheeks */}
    <circle cx="25" cy="50" r="3.4" fill="#c4705a" opacity="0.45" />
    <circle cx="55" cy="50" r="3.4" fill="#c4705a" opacity="0.45" />
    {/* overall collar with a pinned day card */}
    <path d="M22 70q18 10 36 0l2 10H20z" fill="#2c5aa6" />
    <rect
      x="47"
      y="70"
      width="8"
      height="9"
      rx="1"
      fill="#fffaf0"
      stroke="#cdb48a"
      strokeWidth="0.6"
    />
    <circle
      cx="51"
      cy="75"
      r="2"
      fill="none"
      stroke="#2b2140"
      strokeWidth="0.9"
    />
  </g>
);
