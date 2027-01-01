/*
 * Nelu, the reef theatre's illusionist: long dark hair gathered over one
 * shoulder, a crown of branching coral with a glowing bead, and a pearl drop
 * earring. Drawn inside an 80 × 80 box; GuidePicture adds the eyes at
 * (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Hair behind the head, falling over one shoulder. */}
    <path
      d="M13 46q-3-30 27-30t27 30q1 14-4 24q-4-8-6-16H22q-4 10-2 24q-9-12-7-32z"
      fill="#1d1320"
    />
    {/* Neck, face and ears. */}
    <rect x="32" y="58" width="16" height="16" rx="4" fill="#8f5e3d" />
    <ellipse cx="40" cy="45" rx="22" ry="24" fill="#a8714b" />
    <ellipse cx="17.5" cy="46" rx="4" ry="6" fill="#8f5e3d" />
    <ellipse cx="62.5" cy="46" rx="4" ry="6" fill="#8f5e3d" />
    {/* A centre parting with soft waves to each side. */}
    <path
      d="M18 38q2-18 22-19q20 1 22 19q-6-10-14-11q-6 0-8 3q-2-3-8-3q-8 1-14 11z"
      fill="#1d1320"
    />
    {/* The coral crown: three branches with polyp tips. */}
    <g stroke="#ff7a8f" strokeWidth="3.4" strokeLinecap="round" fill="none">
      <path d="M28 21q-4-8-2-14M28 16l-6-5" />
      <path d="M40 19v-14M40 12l5-5M40 14l-5-4" />
      <path d="M52 21q4-8 2-14M52 16l6-5" />
    </g>
    {[
      [26, 7],
      [22, 11],
      [45, 7],
      [35, 10],
      [54, 7],
      [58, 11],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="#ffe3c8" />
    ))}
    {/* The glowing bead at the centre of the crown. */}
    <circle cx="40" cy="5" r="5" fill="#fff4c8" opacity="0.55" />
    <circle cx="40" cy="5" r="3" fill="#ffffff" />
    {/* A band of tiny shells across the forehead. */}
    <path
      d="M19 28q21-9 42 0"
      fill="none"
      stroke="#e9d8c2"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    {[24, 32, 40, 48, 56].map((x) => (
      <path
        key={x}
        d={`M${x - 2.6} ${x === 40 ? 24.6 : 25.6}q2.6-4 5.2 0z`}
        fill="#ffb08a"
      />
    ))}
    {/* Pearl drop earring and a soft blush. */}
    <path d="M62 52v5" stroke="#c9a35a" strokeWidth="1.4" />
    <circle
      cx="62"
      cy="59.5"
      r="3"
      fill="#fbeff5"
      stroke="#b57a98"
      strokeWidth="0.8"
    />
    <ellipse cx="24" cy="50" rx="4" ry="2.4" fill="#d9776a" opacity="0.45" />
    <ellipse cx="56" cy="50" rx="4" ry="2.4" fill="#d9776a" opacity="0.45" />
    {/* A collar of sea-green silk. */}
    <path d="M24 74q16-10 32 0v6H24z" fill="#1f8f72" />
    <path d="M30 74q10-6 20 0" fill="none" stroke="#7cf5d4" strokeWidth="1.4" />
  </g>
);
