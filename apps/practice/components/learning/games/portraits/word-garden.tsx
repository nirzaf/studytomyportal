/** Hazel's hedgehog spines, leaf hat and watering-can blue apron. */
export const portrait = (
  <g>
    <path d="M8 80Q14 60 40 59T72 80Z" fill="#2e7d6b" />
    <path d="M28 62L40 78L52 62L40 57Z" fill="#f3e2c7" />
    {[-52, -34, -16, 0, 16, 34, 52].map((angle) => (
      <path
        key={angle}
        d="M40 12l7 16h-14z"
        fill="#6b4a2f"
        stroke="#172b3a"
        strokeWidth="1.5"
        strokeLinejoin="round"
        transform={`rotate(${angle} 40 40)`}
      />
    ))}
    <circle
      cx="15"
      cy="30"
      r="7"
      fill="#8a6844"
      stroke="#172b3a"
      strokeWidth="2"
    />
    <circle
      cx="65"
      cy="30"
      r="7"
      fill="#8a6844"
      stroke="#172b3a"
      strokeWidth="2"
    />
    <ellipse
      cx="40"
      cy="42"
      rx="24"
      ry="25"
      fill="#f3e2c7"
      stroke="#172b3a"
      strokeWidth="2"
    />
    <path
      d="M22 22q18 -14 36 0q-18 7 -36 0z"
      fill="#2e9e6b"
      stroke="#172b3a"
      strokeWidth="1.5"
    />
    <path
      d="M40 15q2 -8 10 -10q0 9 -10 10z"
      fill="#43b581"
      stroke="#172b3a"
      strokeWidth="1.5"
    />
    <ellipse cx="40" cy="55" rx="10" ry="8" fill="#ffffff" />
    <ellipse cx="40" cy="51" rx="4.5" ry="3.5" fill="#172b3a" />
    <path
      d="M32 58q8 6 16 0"
      stroke="#172b3a"
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
    />
    <circle cx="29" cy="40" r="3.2" fill="#172b3a" />
    <circle cx="51" cy="40" r="3.2" fill="#172b3a" />
    <circle cx="30" cy="39" r="1.1" fill="#ffffff" />
    <circle cx="52" cy="39" r="1.1" fill="#ffffff" />
    <circle cx="20" cy="50" r="4" fill="#f2b8c6" opacity="0.8" />
    <circle cx="60" cy="50" r="4" fill="#f2b8c6" opacity="0.8" />
    <path
      d="M40 70l-9 -6v12zM40 70l9 -6v12z"
      fill="#d94f70"
      stroke="#172b3a"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <circle
      cx="40"
      cy="70"
      r="3.5"
      fill="#f2b01e"
      stroke="#172b3a"
      strokeWidth="1.5"
    />
  </g>
);
