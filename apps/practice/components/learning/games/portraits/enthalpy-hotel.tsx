/*
 * Vimo, the night porter of The Enthalpy Hotel: a tailored emerald-and-brass
 * Art Deco bellhop jacket with burgundy lapels, gold epaulettes, a tilted
 * crimson pillbox cap with a brass band and chinstrap, and crossed brass roof
 * keys pinned to the lapel. Drawn inside an 80 × 80 box; GuidePicture adds
 * the eyes at (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Tailored emerald Art Deco porter shoulders and jacket. */}
    <path d="M8 80q2-18 18-22h28q16 4 18 22z" fill="#0f4c42" />
    {/* Gold epaulettes. */}
    <path
      d="M14 62q7-4 13-1l-1 4q-6-2-12 0z"
      fill="#d9a648"
      stroke="#7a5318"
      strokeWidth="0.9"
    />
    <path
      d="M66 62q-7-4-13-1l1 4q6-2 12 0z"
      fill="#d9a648"
      stroke="#7a5318"
      strokeWidth="0.9"
    />
    {/* Burgundy velvet lapels and crisp ivory shirtfront. */}
    <path d="M30 58l10 18l10-18z" fill="#f7f0de" />
    <path
      d="M27 58l13 18l-8 4l-9-18z"
      fill="#7a1e33"
      stroke="#4d1020"
      strokeWidth="0.8"
    />
    <path
      d="M53 58l-13 18l8 4l9-18z"
      fill="#7a1e33"
      stroke="#4d1020"
      strokeWidth="0.8"
    />
    {/* Double-breasted brass buttons. */}
    <circle
      cx="31"
      cy="70"
      r="1.8"
      fill="#f5d57d"
      stroke="#7a5318"
      strokeWidth="0.6"
    />
    <circle
      cx="49"
      cy="70"
      r="1.8"
      fill="#f5d57d"
      stroke="#7a5318"
      strokeWidth="0.6"
    />
    <circle
      cx="31"
      cy="76"
      r="1.8"
      fill="#f5d57d"
      stroke="#7a5318"
      strokeWidth="0.6"
    />
    <circle
      cx="49"
      cy="76"
      r="1.8"
      fill="#f5d57d"
      stroke="#7a5318"
      strokeWidth="0.6"
    />
    {/* Mandarin brass collar band. */}
    <rect
      x="31"
      y="56"
      width="18"
      height="5"
      rx="2"
      fill="#7a1e33"
      stroke="#d9a648"
      strokeWidth="1"
    />
    {/* Tiny crossed brass roof-garden key pin on the left lapel. */}
    <g transform="translate(26 67)">
      <path
        d="M-3 3L3 -3M-3 -3L3 3"
        stroke="#f6d884"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle
        cx="-3.3"
        cy="3.3"
        r="1.3"
        fill="none"
        stroke="#f6d884"
        strokeWidth="0.9"
      />
      <circle
        cx="3.3"
        cy="3.3"
        r="1.3"
        fill="none"
        stroke="#f6d884"
        strokeWidth="0.9"
      />
    </g>
    {/* Neck, ears and warm face (clean space left at (29,40) and (51,40)). */}
    <rect x="33" y="51" width="14" height="9" rx="4" fill="#9a6842" />
    <ellipse cx="18" cy="43" rx="4" ry="5.5" fill="#9a6842" />
    <ellipse cx="62" cy="43" rx="4" ry="5.5" fill="#9a6842" />
    <ellipse cx="40" cy="42" rx="21.5" ry="22" fill="#b37b50" />
    {/* Sculpted dark hair peeking beneath the pillbox cap. */}
    <path
      d="M19 36q0-14 21-15q21 1 21 15q-4-8-10-9q-5 3-11 1q-6 2-11-1q-6 1-10 9z"
      fill="#231914"
    />
    {/* Soft cheek warmth. */}
    <circle cx="24" cy="47" r="3" fill="#dc8f72" opacity="0.52" />
    <circle cx="56" cy="47" r="3" fill="#dc8f72" opacity="0.52" />
    {/* Tilted crimson velvet Art Deco pillbox cap with gold band. */}
    <g transform="translate(41 18) rotate(-8)">
      <path
        d="M-19 10L-17 -5Q0 -10 17 -5L19 10Z"
        fill="#8b2038"
        stroke="#4d1020"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Top satin bevel highlight. */}
      <ellipse cx="0" cy="-5" rx="16.5" ry="4.2" fill="#a82d49" />
      <ellipse
        cx="-4"
        cy="-5.8"
        rx="9"
        ry="1.8"
        fill="#c94b68"
        opacity="0.55"
      />
      {/* Gleaming brass cap band and central hotel crest diamond. */}
      <path
        d="M-18.8 5Q0 9 18.8 5L19 10Q0 14 -19 10Z"
        fill="#d9a648"
        stroke="#7a5318"
        strokeWidth="0.9"
      />
      <path
        d="M0 3.2L4.2 7.5L0 11.8L-4.2 7.5Z"
        fill="#fff0be"
        stroke="#7a5318"
        strokeWidth="0.9"
      />
      <circle cx="0" cy="7.5" r="1.4" fill="#0f4c42" />
      {/* Delicate gold chinstrap curve across the temple edge. */}
      <path
        d="M-18 11q-1 10 3 16"
        fill="none"
        stroke="#f5d57d"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </g>
    {/* Tiny brass porter bell silhouette perched on right shoulder. */}
    <g transform="translate(65 69)">
      <path d="M-5.5 3h11v2h-11z" fill="#7a5318" />
      <path
        d="M-4.5 3a4.5 4.2 0 0 1 9 0z"
        fill="#f5d57d"
        stroke="#7a5318"
        strokeWidth="0.8"
      />
      <circle
        cx="0"
        cy="-1.6"
        r="1.2"
        fill="#fff4c8"
        stroke="#7a5318"
        strokeWidth="0.6"
      />
    </g>
  </g>
);
