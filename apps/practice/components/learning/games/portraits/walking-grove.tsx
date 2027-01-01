/*
 * Kes, the keeper of the walking grove's seed bank: a curled leaf cap with a
 * springy stem, short dark hair, a moss-green collar fastened with a seed
 * button, and a tiny flit asleep on one shoulder. Drawn inside an 80 × 80
 * box; GuidePicture adds the eyes at (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Collar and shoulders. */}
    <path d="M10 80q2-16 16-20h28q14 4 16 20z" fill="#2f6b4f" />
    <path
      d="M30 60l10 10l10-10"
      fill="none"
      stroke="#a7d08a"
      strokeWidth="2.5"
    />
    <circle cx="40" cy="71" r="3" fill="#c9a15a" />
    {/* Neck, face and ears. */}
    <rect x="33" y="54" width="14" height="10" rx="4" fill="#8f5e3d" />
    <ellipse cx="40" cy="44" rx="22" ry="23" fill="#a5704a" />
    <ellipse cx="18" cy="45" rx="4" ry="5.5" fill="#8f5e3d" />
    <ellipse cx="62" cy="45" rx="4" ry="5.5" fill="#8f5e3d" />
    {/* Short hair under the cap. */}
    <path
      d="M19 38q1-14 21-15q20 1 21 15q-5-7-11-8q-5 3-10 1q-5 2-10-1q-6 1-11 8z"
      fill="#2b1d14"
    />
    {/* The leaf cap with its veins and curled stem. */}
    <path
      d="M14 30q8-26 30-24q20 2 24 22q-26-10-54 2z"
      fill="#7dbb6a"
      stroke="#2c6b40"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M42 8q-2 10 0 18M42 16l-10 5M42 15l11 4"
      fill="none"
      stroke="#2c6b40"
      strokeWidth="1.4"
    />
    <path
      d="M44 7q4-6 10-4q-2 5-7 5"
      fill="none"
      stroke="#2c6b40"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Cheeks. */}
    <circle cx="24" cy="49" r="3.2" fill="#d98a6a" opacity="0.6" />
    <circle cx="56" cy="49" r="3.2" fill="#d98a6a" opacity="0.6" />
    {/* A sleepy flit with a gold frill on the left shoulder. */}
    <g transform="translate(13 64)">
      {[0, 40, 80, 120, 160, 200, 240].map((a) => (
        <circle
          key={a}
          cx={Math.cos(((a - 30) * Math.PI) / 180) * 6}
          cy={-3 + Math.sin(((a - 30) * Math.PI) / 180) * 6}
          r="2.3"
          fill="#f2cf5b"
          stroke="#8a6a17"
          strokeWidth="0.7"
        />
      ))}
      <ellipse
        cx="0"
        cy="4"
        rx="7"
        ry="6"
        fill="#cf9d6b"
        stroke="#2f3b2c"
        strokeWidth="1"
      />
      <circle
        cx="0"
        cy="-3"
        r="5.4"
        fill="#cf9d6b"
        stroke="#2f3b2c"
        strokeWidth="1"
      />
      <path
        d="M-2.6 -3.4q1 1 2 0M0.8 -3.4q1 1 2 0"
        fill="none"
        stroke="#2f3b2c"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </g>
  </g>
);
