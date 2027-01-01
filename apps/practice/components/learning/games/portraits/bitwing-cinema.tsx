/*
 * Suli, the travelling cinema's projectionist: dark hair tied up in a bun, a
 * translucent green eyeshade for the bright lamp, and a tiny film-reel
 * earring. Drawn inside an 80 × 80 box; GuidePicture adds the eyes at
 * (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Hair bun and the back of the hair. */}
    <circle cx="40" cy="12" r="8" fill="#241726" />
    <path
      d="M14 46q-2-30 26-30t26 30q-4 12-6 18H20q-2-6-6-18z"
      fill="#241726"
    />
    {/* Neck, face and ears. */}
    <rect x="31" y="58" width="18" height="16" rx="4" fill="#9c6a45" />
    <ellipse cx="40" cy="45" rx="22" ry="24" fill="#b07a52" />
    <ellipse cx="17" cy="46" rx="4" ry="6" fill="#9c6a45" />
    <ellipse cx="63" cy="46" rx="4" ry="6" fill="#9c6a45" />
    {/* A fringe swept to one side. */}
    <path
      d="M18 36q4-16 24-16q14 0 20 12q-14-6-26 0q-8 4-18 4z"
      fill="#241726"
    />
    {/* The projectionist's eyeshade: a band and a translucent green visor. */}
    <path
      d="M15 30q25-10 50 0"
      fill="none"
      stroke="#1f6b5a"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M18 30q22-8 44 0l4 7q-26-8-52 0z"
      fill="#3fb59a"
      fillOpacity="0.75"
    />
    <path
      d="M20 31q20-6 40 0"
      fill="none"
      stroke="#bff3e3"
      strokeWidth="1"
      opacity="0.8"
    />
    {/* Cheeks. */}
    <circle cx="25" cy="50" r="3.5" fill="#d9866b" opacity="0.45" />
    <circle cx="55" cy="50" r="3.5" fill="#d9866b" opacity="0.45" />
    {/* A tiny film-reel earring. */}
    <circle
      cx="63"
      cy="56"
      r="4"
      fill="#d4a24a"
      stroke="#7d5622"
      strokeWidth="1"
    />
    <circle cx="63" cy="56" r="1.1" fill="#7d5622" />
    {[0, 120, 240].map((a) => (
      <circle
        key={a}
        cx={63 + Math.cos((a * Math.PI) / 180) * 2.4}
        cy={56 + Math.sin((a * Math.PI) / 180) * 2.4}
        r="0.8"
        fill="#7d5622"
      />
    ))}
    {/* A collar with a brass pin. */}
    <path d="M20 80q2-10 12-12q8 6 16 0q10 2 12 12z" fill="#8e2440" />
    <circle cx="47" cy="73" r="2" fill="#f6dc93" />
  </g>
);
