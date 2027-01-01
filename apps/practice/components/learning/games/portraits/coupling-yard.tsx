/*
 * Savi, dispatcher of The Coupling Yard: a slate-navy Victorian dispatch
 * coat with brass collar piping, a peaked railway cap with a burnished badge,
 * a brass whistle lanyard, and a double-labelled map canister tucked behind
 * one shoulder. Drawn inside an 80 × 80 box; GuidePicture adds the eyes at
 * (29, 40) and (51, 40) and the smile below.
 */
export const portrait = (
  <g>
    {/* Rolled map canister peeking behind the right shoulder. */}
    <g transform="translate(61 60) rotate(22)">
      <rect
        x="-5.5"
        y="-14"
        width="11"
        height="26"
        rx="2"
        fill="#d7c299"
        stroke="#5b4322"
        strokeWidth="1.2"
      />
      <rect x="-6.2" y="-15" width="12.4" height="5" rx="1.5" fill="#2d6e8f" />
      <rect x="-6.2" y="-10" width="12.4" height="1.8" fill="#c9963d" />
      <line
        x1="-2.5"
        y1="-8"
        x2="-2.5"
        y2="9"
        stroke="#b09260"
        strokeWidth="1"
      />
    </g>

    {/* Slate Victorian dispatch coat and shoulders. */}
    <path
      d="M8 80q3-17 18-21h28q15 4 18 21z"
      fill="#263442"
      stroke="#141d26"
      strokeWidth="1.4"
    />
    {/* Crisp shirt insert & brass collar piping. */}
    <path d="M31 59l9 12l9-12z" fill="#e8dfd0" />
    <path
      d="M27 59l13 15l13-15"
      fill="none"
      stroke="#d4a14a"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Brass dispatch buttons and epaulettes. */}
    <circle
      cx="40"
      cy="75"
      r="2.2"
      fill="#e6b95c"
      stroke="#7d561f"
      strokeWidth="0.7"
    />
    <rect
      x="13"
      y="61"
      width="9"
      height="3.2"
      rx="1.4"
      fill="#c9963d"
      transform="rotate(-14 17 62)"
    />
    <rect
      x="58"
      y="61"
      width="9"
      height="3.2"
      rx="1.4"
      fill="#c9963d"
      transform="rotate(14 63 62)"
    />
    {/* Brass whistle cord across the left lapel. */}
    <path
      d="M22 60q1 11 9 15"
      fill="none"
      stroke="#e6b95c"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle
      cx="31.5"
      cy="75"
      r="2.2"
      fill="#b87342"
      stroke="#5d3214"
      strokeWidth="0.7"
    />
    {/* Enamel railway track badge on right chest. */}
    <g transform="translate(53 69)">
      <circle r="4.2" fill="#1d4e66" stroke="#d4a14a" strokeWidth="1" />
      <line
        x1="-2.4"
        y1="-1"
        x2="2.4"
        y2="-1"
        stroke="#7ad8ef"
        strokeWidth="1"
      />
      <line
        x1="-2.4"
        y1="1.3"
        x2="2.4"
        y2="1.3"
        stroke="#e6b95c"
        strokeWidth="1"
      />
    </g>

    {/* Neck, ears and face (clear zone around eyes at (29,40) & (51,40)). */}
    <rect x="33" y="54" width="14" height="10" rx="4" fill="#9c6742" />
    <ellipse cx="17.5" cy="45" rx="3.8" ry="5.4" fill="#9c6742" />
    <ellipse cx="62.5" cy="45" rx="3.8" ry="5.4" fill="#9c6742" />
    <ellipse cx="40" cy="44" rx="22" ry="22.5" fill="#b87d53" />
    {/* Subtle brass hoop ear stud. */}
    <circle cx="17.5" cy="48.5" r="1.3" fill="#e6b95c" />

    {/* Sculpted dark hair framing temples below the cap. */}
    <path
      d="M18 39q0-14 22-16q22 2 22 16q-3-7-9-9q-6 3-13 2q-7 1-13-2q-6 2-9 9z"
      fill="#231a18"
    />
    <path d="M18 38q-1 4 1.5 7l2-7z" fill="#231a18" />
    <path d="M62 38q1 4-1.5 7l-2-7z" fill="#231a18" />

    {/* Warm cheeks. */}
    <circle cx="24" cy="49" r="3" fill="#db856a" opacity="0.48" />
    <circle cx="56" cy="49" r="3" fill="#db856a" opacity="0.48" />

    {/* Peaked Victorian railway dispatcher cap. */}
    <path
      d="M16 25q2-17 24-18q22 1 24 18z"
      fill="#2c3d4e"
      stroke="#141d26"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Cap band in muted copper-burgundy with gold piping. */}
    <path
      d="M16 23q24-4 48 0l-1 5.5q-23-4-46 0z"
      fill="#7d3a33"
      stroke="#141d26"
      strokeWidth="1.1"
    />
    <path
      d="M16.5 23.2q23.5-3.8 47 0"
      fill="none"
      stroke="#e6b95c"
      strokeWidth="1.4"
    />
    {/* Glossy dark slate visor brim. */}
    <path
      d="M15 28.2q25-5.5 50 0q-25 4.2-50 0z"
      fill="#18222c"
      stroke="#0f151c"
      strokeWidth="1"
    />
    <path
      d="M21 28q19-3.2 38 0"
      fill="none"
      stroke="#56728d"
      strokeWidth="1"
      opacity="0.7"
    />
    {/* Burnished brass winged crest badge on the crown. */}
    <g transform="translate(40 16.5)">
      <path d="M-8 0l4.5-2.2l1.5 2.2l-1.5 2.2z" fill="#d4a14a" />
      <path d="M8 0l-4.5-2.2l-1.5 2.2l1.5 2.2z" fill="#d4a14a" />
      <circle r="3.4" fill="#e6b95c" stroke="#704a16" strokeWidth="0.9" />
      <circle r="1.4" fill="#2d6e8f" />
    </g>
  </g>
);
