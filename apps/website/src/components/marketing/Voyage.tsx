import { useId } from 'react';

// The four intervals share exactly the same scale as the boat's position.
export default function Voyage({ quarters = 3 }: { quarters?: number }) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 560 244"
      className="voyage"
      role="img"
      aria-label={`A sailing boat has travelled ${quarters} of four equal stretches between the harbour and a lighthouse.`}
    >
      <defs>
        <linearGradient id={uid + 'sky'} x2="0" y2="1">
          <stop stopColor="#ade6fb" />
          <stop offset="1" stopColor="#fff6df" />
        </linearGradient>
        <linearGradient id={uid + 'sea'} x2="0" y2="1">
          <stop stopColor="#70d5d4" />
          <stop offset="1" stopColor="#1787ac" />
        </linearGradient>
        <pattern id={uid + 'foam'} width="114" height="33" patternUnits="userSpaceOnUse">
          <path
            d="M3 6h24m-5 13h6m24 8h26m8-19h9"
            stroke="#ddfffa"
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".55"
          />
        </pattern>
      </defs>
      <path fill={'url(#' + uid + 'sky)'} d="M0 0h560v170H0z" />
      <circle cx="135" cy="78" r="42" fill="#fff8d0" />
      <circle cx="135" cy="78" r="34" fill="#ffca62" />
      <g fill="#fff" opacity=".95">
        <path d="M-12 70q8-19 34-17c6-32 48-31 55-4q18-7 29 10 18-1 24 11z" />
        <path d="M278 47q6-11 22-11c5-24 33-25 42-6 16-4 27 3 30 10q14-2 25 7z" />
        <path d="M166 94q9-10 19-8 15-20 32 0 20-2 23 8z" />
      </g>
      <path fill="#95c8cf" d="M0 109Q41 93 82 113t76 6q55-23 99 3t101-1q50-33 107-1l95-25v67H0Z" />
      <path fill="#518fa3" d="M0 92q48-9 109 42 39-3 75 14h125q110-29 175-8l76-32v53H0z" />
      <path fill="#396f6a" d="M0 105q51 6 85 42l-85 7z" />
      <path fill={'url(#' + uid + 'sea)'} d="M0 147h560v97H0z" />
      <path fill={'url(#' + uid + 'foam)'} d="M0 148h560v96H0z" />
      <path
        d="M0 151h151m14 0h49m238 0h82M70 163h96m11 0h30"
        fill="none"
        stroke="#fff"
        opacity=".65"
        strokeWidth="3"
      />
      <g fill="none" stroke="#12435b" strokeWidth="2.6" strokeLinecap="round">
        <path d="M201 46q9-2 13 6 3-10 15-11m-2 22q6-1 10 4 1-6 9-8m-81-31q6 0 9 5 1-7 11-8" />
      </g>
      <path fill="#124461" d="M441 160l13-11 16-3 12-20 31-5 18-19 29-5v69z" />
      <path fill="#45877a" d="M461 145q12-21 23-19 10-13 29-5 14-23 47-22v36q-47-8-99 10" />
      <g transform="translate(493 26)">
        <path d="M-19 103-11 33H9l16 70z" fill="#fff7dc" />
        <path d="M-14 58 -12 41h23l4 17zM-18 92l2-17h35l4 17z" fill="#ea573f" />
        <path d="M3 33h6l16 70H11z" fill="#01304c" opacity=".15" />
        <path d="M-15 15h28v19h-28z" fill="#12394d" />
        <path d="M-10 19H8v10h-18z" fill="#ffe78a" />
        <path d="M-21 16-2 2l21 14z" fill="#ed5037" />
        <path d="M-2 3v-7m-19 37h40" stroke="#01304c" strokeWidth="4" strokeLinecap="round" />
        <path d="M-3 64h5v8h-5zm-1 35q5-8 10 0v7H-4z" fill="#154260" />
      </g>
      <path fill="#17384c" d="M0 160h72v7H0zM10 154h7v25h-7zm45 0h7v25h-7z" />
      <path fill="#fdf0d7" d="M10 127h37v33H10z" />
      <path d="m3 128 26-19 26 19z" fill="#df583b" />
      <path d="M24 142h11v18H24z" fill="#23526b" />
      <g style={{ transform: `translateX(${48 + 116 * quarters}px)` }} className="sail">
        <path d="M-66 168q29-8 65 0t61-2q-17 14-72 9l-58-1z" fill="#fff" opacity=".87" />
        <path d="M-42 153q20 7 89-2l-14 18h-58z" fill="#073654" />
        <path d="M-34 161h73l-4 5h-63z" fill="#ff8a31" />
        <path d="M0 68v89" stroke="#01304c" strokeWidth="3" />
        <path fill="#e5482d" d="M-2 67l-24 8 24 6z" />
        <path d="M-5 83q-16 37-47 63l47 3z" fill="#fff" />
        <path d="M5 78q41 39 42 66l-42 5z" fill="#ff7c22" />
        <path d="M5 78q22 41 18 69l-18 2z" fill="#ffb84f" />
        <path d="M0 179v16" stroke="#fff" strokeWidth="3" strokeDasharray="3 3" />
      </g>
      <path d="M48 204H512" stroke="#005777" strokeWidth="9" strokeLinecap="round" />
      <path d={`M48 204h${116 * quarters}`} stroke="#ffc04a" strokeWidth="7" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((n) => (
        <circle
          key={n}
          cx={48 + n * 116}
          cy="204"
          r={n === quarters ? 9 : 6}
          fill={n <= quarters ? '#ff942f' : '#014568'}
          stroke="white"
          strokeWidth="3"
        />
      ))}
      <g fontSize="15" fontWeight="700" fill="white" textAnchor="middle">
        <text x="48" y="232">
          Start
        </text>
        <text x="512" y="232">
          Finish
        </text>
      </g>
    </svg>
  );
}
