/*
 * Nilu, a student set designer in the miniature conservatory theatre: warm
 * deep-burgundy blazer with gilt lapel piping, ivory collar, dark wavy hair
 * swept back with a brass hairpin, a sharpened pencil tucked behind one ear,
 * and a tiny gilt proscenium arch badge on the lapel. Drawn inside an 80 × 80
 * box; GuidePicture adds the eyes at (29, 40) and (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Shoulders and deep burgundy studio blazer */}
    <path d="M9 80q3-17 18-21h26q15 4 18 21z" fill="#5e162a" />
    <path d="M27 59l-6 21h9l10-12l10 12h9l-6-21z" fill="#7d1f38" />
    {/* Crisp ivory shirt collar */}
    <path d="M31 59l9 13l9-13z" fill="#f7efe0" />
    <path
      d="M29 59l11 15l11-15"
      fill="none"
      stroke="#d4a24a"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Lapel gilt trim */}
    <path
      d="M25 60l8 16M55 60l-8 16"
      fill="none"
      stroke="#e2b961"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.85"
    />
    {/* Tiny gilt proscenium theatre pin on left lapel */}
    <g transform="translate(23 70)">
      <rect
        x="-4.2"
        y="-3.6"
        width="8.4"
        height="7.2"
        rx="1"
        fill="#d4a24a"
        stroke="#4f3314"
        strokeWidth="0.6"
      />
      <path d="M-2.6 3V0a2.6 2.6 0 0 1 5.2 0v3z" fill="#4f1224" />
      <circle cx="0" cy="-1.8" r="0.65" fill="#fff2c2" />
    </g>
    {/* Back hair mass */}
    <path
      d="M14 44q-2-18 11-26q15-8 30 0q13 8 11 26q-2 15-8 21q-4-8-6-15h-24q-2 7-6 15q-6-6-8-21z"
      fill="#261816"
    />
    {/* Pencil tucked neatly behind the right ear */}
    <g transform="translate(61 36) rotate(-36)">
      <rect
        x="-2"
        y="-15"
        width="4"
        height="19"
        rx="0.8"
        fill="#e5b34c"
        stroke="#6a4514"
        strokeWidth="0.6"
      />
      <rect x="-2" y="-15" width="4" height="3.2" fill="#c96f7a" />
      <polygon points="-2,4 2,4 0,9" fill="#f3dfc0" />
      <polygon points="-0.7,7.2 0.7,7.2 0,9" fill="#2b2424" />
    </g>
    {/* Neck, ears and face */}
    <rect x="33" y="53" width="14" height="11" rx="4" fill="#9c6744" />
    <path d="M33 56q7 4 14 0v-3H33z" fill="#7d4f32" opacity="0.45" />
    <ellipse cx="18.5" cy="43" rx="3.8" ry="5.5" fill="#a26c48" />
    <ellipse cx="61.5" cy="43" rx="3.8" ry="5.5" fill="#a26c48" />
    <ellipse cx="40" cy="42" rx="21.5" ry="22.5" fill="#b47b54" />
    {/* Soft cheeks */}
    <ellipse
      cx="25"
      cy="47.5"
      rx="3.8"
      ry="2.6"
      fill="#d98972"
      opacity="0.45"
    />
    <ellipse
      cx="55"
      cy="47.5"
      rx="3.8"
      ry="2.6"
      fill="#d98972"
      opacity="0.45"
    />
    {/* Sculpted wavy dark hair sweeping above the brow */}
    <path
      d="M18 39q0-16 14-21q10-4 20 0q11 5 10 21q-4-11-11-14q-9-3-16 1q-8-2-17 13z"
      fill="#261816"
    />
    <path
      d="M21 31q8-11 22-11q12 0 17 10"
      fill="none"
      stroke="#4b3430"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.7"
    />
    {/* Gilt stage-designer hairpin */}
    <g transform="translate(24 23) rotate(-28)">
      <rect x="-5" y="-1" width="10" height="2" rx="1" fill="#f0c869" />
      <circle
        cx="-5.2"
        cy="0"
        r="2.2"
        fill="#e5b34c"
        stroke="#78521b"
        strokeWidth="0.6"
      />
    </g>
    {/* Tiny subtle earring glints */}
    <circle cx="17.5" cy="48.2" r="1.1" fill="#f0c869" />
    <circle cx="62.5" cy="48.2" r="1.1" fill="#f0c869" />
  </g>
);
