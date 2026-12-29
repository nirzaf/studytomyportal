import type { SubjectName } from '@/content/marketing';

// The diagrams are decorative companions to the selected subject.
export default function SubjectArt({ subject }: { subject: SubjectName }) {
  return (
    <svg
      className="subject-art"
      viewBox="0 0 320 140"
      aria-hidden="true"
      fill="none"
      stroke="#01304c"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="160" cy="121" rx="112" ry="8" fill="#dfeef5" stroke="none" />
      {subject === 'Mathematics' && (
        <g>
          <circle cx="107" cy="73" r="45" fill="#e5f4fa" />
          <path d="M107 28v45h45a45 45 0 1 1-45-45Z" fill="#ff9540" />
          <path d="M62 73h45v45" />
          <path d="M118 17a45 45 0 0 1 45 45h-45Z" fill="#ffdf96" />
          <path d="M175 117V28l89 89Z" fill="#6bd2ca" />
          <path d="M191 101V68l33 33Z" fill="white" />
          <path d="M191 117v-6m14 6v-6m14 6v-6m14 6v-6" />
        </g>
      )}
      {subject === 'English' && (
        <g>
          <path d="M59 46h183v73H59Z" fill="#078a92" />
          <path d="M71 36q39-8 79 11 37-20 78-12v69q-39-6-78 14-39-19-79-11Z" fill="#fffbef" />
          <path
            d="M150 47v71m-62-63 43 5m-43 10 34 4m-34 11 41 4m40-28 39-9m-39 23 28-6m-28 20 39-8"
            stroke="#54829b"
          />
          <path d="M184 99l6-23 64-63 17 17-64 63Z" fill="#ffb640" />
          <path d="M244 24l16 16m-69 37 16 16" />
        </g>
      )}
      {subject === 'Science' && (
        <g>
          <path d="M116 30v34l-28 41q-8 12 9 12h77q17 0 9-12l-29-41V30Z" fill="#e2f5fd" />
          <path d="M110 74q20-6 50 0l22 33q6 10-9 10H98q-15 0-10-10Z" fill="#57cfc6" />
          <path d="M107 30h56" />
          <path
            d="M211 117Q193 54 245 18M210 89Q150 68 178 40q30 2 32 49M212 102q65-7 55-49-46 0-55 49"
            fill="#ffc25b"
          />
          <circle cx="132" cy="91" r="6" fill="white" />
          <circle cx="151" cy="104" r="4" fill="white" />
          <circle cx="128" cy="48" r="4" fill="#59d1cb" />
          <circle cx="145" cy="13" r="7" fill="#ff994d" />
        </g>
      )}
      {subject === 'Biology' && (
        <g>
          <circle cx="98" cy="40" r="25" fill="#ffdf96" />
          <path d="M92 112Q89 35 230 17q-4 117-138 95Z" fill="#6bd2ca" />
          <path d="M66 123Q133 97 211 36M127 95l8-33m-8 33 43 2m-6-27 5-28m-5 28 39-5" />
        </g>
      )}
      {subject === 'Physics' && (
        <g>
          <path d="M55 119h210M64 70h27M46 87h38M131 30h106l-13-13m13 13-13 13" />
          <rect x="110" y="53" width="68" height="37" rx="5" fill="#ffb640" />
          <rect x="99" y="85" width="124" height="18" rx="5" fill="#6bd2ca" />
          <circle cx="122" cy="107" r="12" fill="#fff" />
          <circle cx="201" cy="107" r="12" fill="#fff" />
        </g>
      )}
      {subject === 'Chemistry' && (
        <g>
          <circle cx="112" cy="81" r="36" fill="#ffb640" />
          <circle cx="204" cy="65" r="55" fill="#6bd2ca" />
          <path d="M101 81h22m-11-11v22m78-27h28" strokeWidth="5" />
        </g>
      )}
    </svg>
  );
}
