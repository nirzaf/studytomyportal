/*
 * Rumi, keeper of the museum’s miniature railway: a peaked railway cap with a
 * brass wheel badge, a red neckerchief and a navy jacket. Drawn inside an
 * 80 × 80 box; GuidePicture adds the eyes at (29, 40) and (51, 40) and a smile.
 */
export const portrait = (
  <g>
    {/* Jacket, collar and neckerchief. */}
    <path d="M10 80 Q12 64 40 62 Q68 64 70 80z" fill="#22405c" />
    <path d="M28 63 L40 76 L52 63 Q40 67 28 63z" fill="#c4452f" />
    <path d="M36 70 L40 80 L44 70z" fill="#a8452f" />
    <circle cx="22" cy="74" r="1.8" fill="#d4a54a" />
    <circle cx="58" cy="74" r="1.8" fill="#d4a54a" />
    {/* Ears and face. */}
    <ellipse cx="17" cy="46" rx="4.5" ry="6" fill="#a96d47" />
    <ellipse cx="63" cy="46" rx="4.5" ry="6" fill="#a96d47" />
    <ellipse cx="40" cy="45" rx="23" ry="24" fill="#b97a52" />
    {/* Hair showing below the cap. */}
    <path d="M17 36 Q17 26 24 23 L24 37 Q20 39 17 44z" fill="#2b2320" />
    <path d="M63 36 Q63 26 56 23 L56 37 Q60 39 63 44z" fill="#2b2320" />
    {/* Eyebrows and cheeks. */}
    <path
      d="M23 34.5 Q29 32 34 34.5 M46 34.5 Q51 32 57 34.5"
      fill="none"
      stroke="#2b2320"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <circle cx="23" cy="50" r="4" fill="#d9826a" opacity="0.55" />
    <circle cx="57" cy="50" r="4" fill="#d9826a" opacity="0.55" />
    {/* The railway cap: crown, red band, brim and brass wheel badge. */}
    <g transform="translate(0 -5)">
      <path d="M13 27 Q14 8 40 7 Q66 8 67 27z" fill="#22405c" />
      <path
        d="M18 14 Q40 6 62 14"
        fill="none"
        stroke="#35597a"
        strokeWidth="2"
      />
      <rect x="14" y="21" width="52" height="8" rx="2" fill="#c4452f" />
      <path d="M12 29 Q40 37 68 29 L68 32 Q40 41 12 32z" fill="#162b3f" />
      <circle
        cx="40"
        cy="17"
        r="5.5"
        fill="#e9c46a"
        stroke="#9c7428"
        strokeWidth="1.2"
      />
      <path
        d="M40 12.5 V21.5 M35.5 17 H44.5 M36.8 13.8 L43.2 20.2 M43.2 13.8 L36.8 20.2"
        stroke="#9c7428"
        strokeWidth="1"
      />
      <circle cx="40" cy="17" r="1.6" fill="#9c7428" />
    </g>
  </g>
);
