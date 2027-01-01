/*
 * Mahi, exhibition curator of the kinetic brooch showcase: a tailored
 * velvet-navy atelier jacket with champagne piping, a cream silk collar
 * pinned with a sapphire-and-brass starburst brooch, dark swept hair with
 * a tilted jeweller's loupe resting above the brow, and tiny gold ear studs.
 * Drawn inside an 80 × 80 box; GuidePicture adds the eyes at (29, 40) and
 * (51, 40) and the smile.
 */
export const portrait = (
  <g>
    {/* Tailored velvet-navy atelier jacket and shoulders. */}
    <path d="M9 80q2-17 17-21h28q15 4 17 21z" fill="#1b2745" />
    {/* Soft velvet shoulder sheen. */}
    <path d="M12 78q4-13 14-17h6l-14 17z" fill="#2a3a66" opacity="0.55" />
    {/* Cream silk inner shirt V and lapels. */}
    <path d="M31 59l9 14l9-14z" fill="#f7eed8" />
    <path
      d="M27 59l13 16l13-16"
      fill="none"
      stroke="#e6c88a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M26 59l8 16M54 59l-8 16"
      fill="none"
      stroke="#111930"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Tiny kinetic sapphire starburst brooch on the right lapel. */}
    <g transform="translate(51 67)">
      <circle
        cx="0"
        cy="0"
        r="4.6"
        fill="none"
        stroke="#e6c88a"
        strokeWidth="1"
      />
      <path
        d="M0-5.4L1.4-1.4L5.4 0L1.4 1.4L0 5.4L-1.4 1.4L-5.4 0L-1.4-1.4z"
        fill="#d4af64"
      />
      <circle cx="0" cy="0" r="2.2" fill="#2d7dd2" />
      <circle cx="-0.7" cy="-0.7" r="0.8" fill="#bfe4ff" />
    </g>
    {/* Tiny champagne collar clasp button. */}
    <circle cx="40" cy="75" r="2" fill="#d4af64" />
    {/* Hair back volume. */}
    <path
      d="M15 40q-2-22 25-24q27 2 25 24q-2 15-8 20h-34q-6-5-8-20z"
      fill="#231820"
    />
    {/* Neck, ears and face. */}
    <rect x="33" y="54" width="14" height="10" rx="4" fill="#9a6541" />
    <ellipse cx="40" cy="43" rx="21.5" ry="22.5" fill="#b77e55" />
    <ellipse cx="18.5" cy="44" rx="3.8" ry="5.4" fill="#9a6541" />
    <ellipse cx="61.5" cy="44" rx="3.8" ry="5.4" fill="#9a6541" />
    {/* Gold pearl ear studs. */}
    <circle
      cx="18.5"
      cy="48.5"
      r="1.9"
      fill="#f7eed8"
      stroke="#b98e40"
      strokeWidth="0.7"
    />
    <circle
      cx="61.5"
      cy="48.5"
      r="1.9"
      fill="#f7eed8"
      stroke="#b98e40"
      strokeWidth="0.7"
    />
    {/* Sculpted dark hair swept cleanly above the brow. */}
    <path
      d="M18 39q0-17 22-18q22 1 22 18q-5-9-14-12q-9-2-18 2q-7 3-12 10z"
      fill="#231820"
    />
    <path
      d="M27 25q12-6 26-2"
      fill="none"
      stroke="#4b3545"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Champagne headband carrying a tilted jeweller's loupe on the temple. */}
    <path
      d="M19 30q21-10 42 0"
      fill="none"
      stroke="#e6c88a"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <g transform="translate(55 24) rotate(22)">
      <ellipse
        cx="0"
        cy="0"
        rx="6.4"
        ry="5.2"
        fill="#8b6526"
        stroke="#f0d79c"
        strokeWidth="1.2"
      />
      <ellipse cx="0" cy="0" rx="4.4" ry="3.5" fill="#1e3c6b" />
      <ellipse cx="0" cy="0" rx="3.6" ry="2.7" fill="#63b3ed" opacity="0.55" />
      <path
        d="M-2.2 -1.2q1.8 -1.2 3.5 0"
        fill="none"
        stroke="#e9f7ff"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
    {/* Subtle warm blush cheeks. */}
    <circle cx="24" cy="48.5" r="3.2" fill="#d9896c" opacity="0.52" />
    <circle cx="56" cy="48.5" r="3.2" fill="#d9896c" opacity="0.52" />
  </g>
);
