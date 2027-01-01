import { portrait as sidewaysCity } from './portraits/sideways-city';
import { portrait as couplingYard } from './portraits/coupling-yard';
import { portrait as glassDetective } from './portraits/glass-detective';
import { portrait as noonGate } from './portraits/noon-gate';
import { portrait as invisibleSeats } from './portraits/invisible-seats';
import { portrait as enthalpyHotel } from './portraits/enthalpy-hotel';
import { portrait as carbonTailor } from './portraits/carbon-tailor';
import { portrait as colourOfAsh } from './portraits/colour-of-ash';
import { portrait as midnightLeaf } from './portraits/midnight-leaf';
import { portrait as roomInWords } from './portraits/room-in-words';
import { portrait as hundredsObservatory } from './portraits/hundreds-observatory';
import { portrait as parcelPostOffice } from './portraits/parcel-post-office';
import { portrait as honeycombWorks } from './portraits/honeycomb-works';
import { portrait as expeditionSupplies } from './portraits/expedition-supplies';
import { portrait as potionMeasures } from './portraits/potion-measures';
import { portrait as festivalGrounds } from './portraits/festival-grounds';
import { portrait as angleArchitects } from './portraits/angle-architects';
import { portrait as libraryDataDesk } from './portraits/library-data-desk';
import { portrait as clueLanterns } from './portraits/clue-lanterns';
import { portrait as storyBridge } from './portraits/story-bridge';
import { portrait as wordGarden } from './portraits/word-garden';
import { portrait as sentenceForge } from './portraits/sentence-forge';
import { portrait as punctuationPost } from './portraits/punctuation-post';
import { portrait as noticeboardStudio } from './portraits/noticeboard-studio';
import { portrait as simileStudio } from './portraits/simile-studio';
import { portrait as spellingHarbour } from './portraits/spelling-harbour';
import type { ReactNode } from 'react';
import type { GameId } from '@/lib/games/ids';
import { portrait as bitwingCinema } from './portraits/bitwing-cinema';
import { portrait as rainwhaleAtlas } from './portraits/rainwhale-atlas';
import { portrait as walkingGrove } from './portraits/walking-grove';
import { portrait as paperRainmakers } from './portraits/paper-rainmakers';
import { portrait as vanishingCarriage } from './portraits/vanishing-carriage';
import { portrait as claybackParade } from './portraits/clayback-parade';
import { portrait as glassReef } from './portraits/glass-reef';

const pictures: Readonly<Record<GameId, ReactNode>> = {
  'sideways-city': sidewaysCity,
  'coupling-yard': couplingYard,
  'glass-detective': glassDetective,
  'noon-gate': noonGate,
  'invisible-seats': invisibleSeats,
  'enthalpy-hotel': enthalpyHotel,
  'carbon-tailor': carbonTailor,
  'colour-of-ash': colourOfAsh,
  'midnight-leaf': midnightLeaf,
  'room-in-words': roomInWords,
  'meridian-relay': (
    <g>
      <path
        d="M13 30L40 12 67 30V66H13Z"
        fill="#164b60"
        stroke="#d8b975"
        strokeWidth="3"
      />
      <path
        d="M13 42L67 54M28 20V66M51 20V66"
        stroke="#66929b"
        strokeWidth="1.5"
      />
      <path
        d="M17 60L63 25"
        stroke="#42d9c8"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle
        cx="29"
        cy="51"
        r="6"
        fill="#f7c966"
        stroke="#082d47"
        strokeWidth="2"
      />
      <circle
        cx="57"
        cy="30"
        r="6"
        fill="#f7c966"
        stroke="#082d47"
        strokeWidth="2"
      />
      <path d="M20 19L40 3 60 19 40 12Z" fill="#f7c966" />
    </g>
  ),
  'hundreds-observatory': hundredsObservatory,
  'parcel-post-office': parcelPostOffice,
  'honeycomb-works': honeycombWorks,
  'expedition-supplies': expeditionSupplies,
  'potion-measures': potionMeasures,
  'festival-grounds': festivalGrounds,
  'angle-architects': angleArchitects,
  'library-data-desk': libraryDataDesk,
  'clue-lanterns': clueLanterns,
  'story-bridge': storyBridge,
  'word-garden': wordGarden,
  'sentence-forge': sentenceForge,
  'punctuation-post': punctuationPost,
  'noticeboard-studio': noticeboardStudio,
  'simile-studio': simileStudio,
  'spelling-harbour': spellingHarbour,
  'plank-bridge': (
    <g>
      <circle cx="20" cy="24" r="8" fill="#7a4a2b" />
      <circle cx="60" cy="24" r="8" fill="#7a4a2b" />
      <ellipse cx="40" cy="42" rx="28" ry="27" fill="#8f5a36" />
      <ellipse cx="40" cy="52" rx="17" ry="13" fill="#f3dcc0" />
      <path d="M14 26a26 18 0 0 1 52 0z" fill="#f2a900" />
      <rect x="10" y="24" width="60" height="6" rx="3" fill="#c98500" />
    </g>
  ),
  'droplet-journey': (
    <path
      d="M40 4C54 26 66 36 66 50a26 26 0 0 1-52 0C14 36 26 26 40 4z"
      fill="#4aa8dc"
      stroke="#12628f"
      strokeWidth="2"
    />
  ),
  'beam-keeper': (
    <g>
      <path d="M62 46l16-14-4 22z" fill="#6b4a32" />
      <circle cx="38" cy="44" r="28" fill="#95694a" />
      <ellipse cx="38" cy="56" rx="17" ry="14" fill="#f2e1cd" />
      <path d="M14 24h48l-6-14H20z" fill="#01304c" />
      <rect x="10" y="22" width="56" height="6" rx="3" fill="#f2a900" />
    </g>
  ),
  'greenhouse-rescue': (
    <g>
      <path d="M40 16V6" stroke="#35506b" strokeWidth="3" />
      <path d="M40 8c8-8 14-4 14-4s-2 10-14 8z" fill="#3f9b57" />
      <rect x="12" y="16" width="56" height="52" rx="14" fill="#a9c4d6" />
      <rect x="18" y="28" width="44" height="28" rx="10" fill="#eef6fb" />
    </g>
  ),
  'sliding-lab': (
    <g>
      <circle cx="40" cy="42" r="30" fill="#20303c" />
      <ellipse cx="40" cy="44" rx="22" ry="21" fill="#fff" />
      <circle
        cx="29"
        cy="38"
        r="10"
        fill="none"
        stroke="#b54708"
        strokeWidth="3"
      />
      <circle
        cx="51"
        cy="38"
        r="10"
        fill="none"
        stroke="#b54708"
        strokeWidth="3"
      />
    </g>
  ),
  'key-keepers': (
    <g>
      <path
        d="M6 40L2 24l11 4L9 12l13 8L22 4l12 11L40 0l6 15L58 4l0 16 13-8-4 16 11-4-4 16z"
        fill="#5a4636"
      />
      <ellipse cx="40" cy="46" rx="26" ry="25" fill="#a88560" />
      <ellipse cx="40" cy="56" rx="14" ry="10" fill="#ecd9bf" />
      <ellipse cx="40" cy="48" rx="5" ry="3.5" fill="#172b3a" />
    </g>
  ),
  'bone-workshop': (
    <g>
      <path d="M40 14V4" stroke="#35506b" strokeWidth="3" />
      <circle cx="40" cy="5" r="4" fill="#c23b32" />
      <rect
        x="12"
        y="14"
        width="56"
        height="54"
        rx="12"
        fill="#c98f3c"
        stroke="#7a5716"
        strokeWidth="3"
      />
      <rect x="19" y="27" width="42" height="32" rx="8" fill="#fff6e0" />
      <circle cx="9" cy="42" r="6" fill="#7a5716" />
      <circle cx="71" cy="42" r="6" fill="#7a5716" />
    </g>
  ),
  'sunny-patch': (
    <g>
      <ellipse cx="40" cy="44" rx="30" ry="27" fill="#4a4550" />
      <ellipse cx="40" cy="54" rx="13" ry="9" fill="#e9a9a0" />
      <path
        d="M8 26q32-24 64 0l-8 4q-24-14-48 0z"
        fill="#d9b44a"
        stroke="#8a6a12"
        strokeWidth="2"
      />
      <circle cx="29" cy="40" r="7" fill="#fff" />
      <circle cx="51" cy="40" r="7" fill="#fff" />
    </g>
  ),
  'meadow-web': (
    <g>
      <path
        d="M8 52L2 38l10 0L6 22l13 5L20 10l12 9L40 4l8 15 12-9 1 17 13-5-6 16h10l-6 14z"
        fill="#6b4d33"
      />
      <ellipse cx="40" cy="48" rx="25" ry="23" fill="#d9b48c" />
      <circle cx="40" cy="47" r="4" fill="#172b3a" />
    </g>
  ),
  'weather-workshop': (
    <g>
      <path
        d="M40 2C64 2 72 22 72 36 72 52 52 64 40 64S8 52 8 36C8 22 16 2 40 2z"
        fill="#e2574c"
      />
      <path d="M40 2c-12 12-12 50 0 62 12-12 12-50 0-62z" fill="#ffd9a0" />
      <path d="M32 66h16v11H32z" fill="#a97b4b" />
    </g>
  ),
  'circuit-town': (
    <g>
      <path d="M28 14L20 2M52 14L60 2" stroke="#172b3a" strokeWidth="3" />
      <ellipse cx="14" cy="42" rx="12" ry="20" fill="#cfe6f5" />
      <ellipse cx="66" cy="42" rx="12" ry="20" fill="#cfe6f5" />
      <circle cx="40" cy="38" r="26" fill="#8a5a2b" />
      <ellipse cx="40" cy="42" rx="20" ry="18" fill="#f3dcc0" />
      <ellipse cx="40" cy="70" rx="14" ry="9" fill="#ffd84d" />
    </g>
  ),
  'sound-studio': (
    <g>
      <path d="M14 34L6 4l22 12zM66 34L74 4 52 16z" fill="#5c4668" />
      <circle cx="40" cy="44" r="29" fill="#5c4668" />
      <ellipse cx="40" cy="50" rx="19" ry="17" fill="#d8c3e0" />
    </g>
  ),
  'bloom-valley': (
    <g>
      <path d="M30 16L22 4M50 16L58 4" stroke="#172b3a" strokeWidth="3" />
      <circle cx="40" cy="44" r="30" fill="#f0b52a" />
      <path
        d="M14 30q26-22 52 0-26-8-52 0zM16 62q24 12 48 0-24-4-48 0z"
        fill="#172b3a"
      />
      <circle cx="12" cy="56" r="4" fill="#ffd84d" stroke="#8a5b00" />
      <circle cx="68" cy="58" r="4" fill="#ffd84d" stroke="#8a5b00" />
    </g>
  ),
  'life-nursery': (
    <g>
      <path d="M20 14l6-12 8 9 6-11 6 11 8-9 6 12z" fill="#d9772e" />
      <ellipse cx="40" cy="44" rx="32" ry="27" fill="#6f8f3a" />
      <ellipse cx="40" cy="58" rx="22" ry="11" fill="#e8a24a" />
      <circle cx="29" cy="40" r="7" fill="#fff" />
      <circle cx="51" cy="40" r="7" fill="#fff" />
    </g>
  ),
  'salvage-lab': (
    <g>
      <path
        d="M16 36Q0 26 4 8q6 8 14 6-2 10 2 16zM64 36Q80 26 76 8q-6 8-14 6 2 10-2 16z"
        fill="#d9523a"
      />
      <ellipse cx="40" cy="48" rx="33" ry="22" fill="#d9523a" />
      <circle cx="29" cy="40" r="7" fill="#fff" />
      <circle cx="51" cy="40" r="7" fill="#fff" />
    </g>
  ),
  'undo-machine': (
    <g>
      <path
        d="M6 44a34 34 0 0 1 68 0z"
        fill="#b08a3a"
        stroke="#6b4f12"
        strokeWidth="3"
      />
      <path
        d="M24 22l10 14M56 22L46 36M34 36h12"
        stroke="#6b4f12"
        strokeWidth="3"
      />
      <ellipse cx="40" cy="48" rx="24" ry="22" fill="#8fae6c" />
      <circle
        cx="29"
        cy="40"
        r="7"
        fill="#fff"
        stroke="#6b4f12"
        strokeWidth="2"
      />
      <circle
        cx="51"
        cy="40"
        r="7"
        fill="#fff"
        stroke="#6b4f12"
        strokeWidth="2"
      />
    </g>
  ),
  'sky-sea-rescue': (
    <g>
      <circle
        cx="40"
        cy="36"
        r="27"
        fill="#fff"
        stroke="#9fb2c0"
        strokeWidth="2"
      />
      <path d="M14 66q26-14 52 0v14H14z" fill="#e8772e" />
      <path d="M32 8q8-10 16 0" fill="none" stroke="#9fb2c0" strokeWidth="4" />
    </g>
  ),
  'orbit-station': (
    <g>
      <ellipse
        cx="40"
        cy="44"
        rx="38"
        ry="10"
        fill="none"
        stroke="#ffc933"
        strokeWidth="4"
      />
      <circle
        cx="40"
        cy="42"
        r="28"
        fill="#dfe7f2"
        stroke="#5d6a80"
        strokeWidth="3"
      />
      <rect x="19" y="28" width="42" height="28" rx="14" fill="#bfe3f7" />
    </g>
  ),
  'mixture-mission': (
    <g>
      <path
        d="M12 80q28-26 56 0z"
        fill="#ffffff"
        stroke="#8fa3b0"
        strokeWidth="2"
      />
      <circle cx="40" cy="42" r="26" fill="#c98b5e" />
      <path d="M14 34q26-26 52 0q-4-22-26-22T14 34z" fill="#2b2b2b" />
      <rect
        x="18"
        y="33"
        width="44"
        height="14"
        rx="7"
        fill="#bfe3f7"
        stroke="#01304c"
        strokeWidth="2"
        opacity="0.85"
      />
    </g>
  ),
  skykeepers: (
    <g>
      <path d="M12 80q28-26 56 0z" fill="#01304c" />
      <circle cx="40" cy="42" r="26" fill="#8d5a3b" />
      <path d="M14 40q0-30 26-30t26 30q-6-14-26-14T14 40z" fill="#1f1b2e" />
      <path d="M58 14l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#ffd166" />
    </g>
  ),
  lightkeepers: (
    <g>
      <path d="M12 80q28-26 56 0z" fill="#3a7bd5" />
      <circle cx="40" cy="42" r="26" fill="#f1c9a5" />
      <path d="M14 36q2-24 26-24t26 24q-10-10-26-10T14 36z" fill="#9aa5b1" />
      <circle
        cx="29"
        cy="40"
        r="9"
        fill="none"
        stroke="#172b3a"
        strokeWidth="2"
      />
      <circle
        cx="51"
        cy="40"
        r="9"
        fill="none"
        stroke="#172b3a"
        strokeWidth="2"
      />
      <path d="M38 40h4" stroke="#172b3a" strokeWidth="2" />
    </g>
  ),
  'garden-of-discovery': (
    <g>
      <path d="M40 4c10 6 10 14 0 16c-10-2-10-10 0-16z" fill="#3f9b57" />
      <path d="M40 20V14" stroke="#2c6e3f" strokeWidth="3" />
      <ellipse cx="40" cy="48" rx="26" ry="30" fill="#c98b5e" />
      <ellipse cx="40" cy="44" rx="18" ry="16" fill="#f2dcc0" />
    </g>
  ),
  'travelling-workshop': (
    <g>
      <rect x="14" y="20" width="52" height="50" rx="14" fill="#9aa5b1" />
      <rect x="20" y="28" width="40" height="30" rx="10" fill="#eef6fb" />
      <path d="M40 20V8" stroke="#33475a" strokeWidth="3" />
      <circle cx="40" cy="7" r="4" fill="#e8772e" />
    </g>
  ),
  'lighthouse-letter': (
    <g>
      <path d="M26 72L30 26h20l4 46z" fill="#e63946" />
      <path d="M28 48h24v8H28z" fill="#fff" />
      <rect x="22" y="22" width="36" height="34" rx="12" fill="#f2f4f7" />
      <path d="M32 22l8-14l8 14z" fill="#33475a" />
      <circle cx="40" cy="12" r="4" fill="#ffd166" />
    </g>
  ),
  'toy-parade': (
    <g>
      <path
        d="M40 10c14 10 18 24 18 34c0 18-8 28-18 28s-18-10-18-28c0-10 4-24 18-34z"
        fill="#e8772e"
      />
      <ellipse cx="40" cy="46" rx="12" ry="14" fill="#fde2c4" />
      <path d="M40 10V4" stroke="#33475a" strokeWidth="3" />
      <circle cx="40" cy="4" r="3" fill="#3a7bd5" />
    </g>
  ),
  'mosaic-ferry': (
    <g>
      {/* Pipiri: emerald Sri Lankan day gecko with golden spots and rolled paper measure */}
      <path d="M10 66q12-16 30-16t30 16v14H10z" fill="#2ea89c" />
      <ellipse
        cx="40"
        cy="42"
        rx="26"
        ry="24"
        fill="#2bb673"
        stroke="#175e3a"
        strokeWidth="2"
      />
      <circle cx="24" cy="28" r="3.5" fill="#ffd166" />
      <circle cx="56" cy="28" r="3.5" fill="#ffd166" />
      <circle cx="40" cy="22" r="3" fill="#e85d3a" />
      <rect
        x="52"
        y="54"
        width="22"
        height="9"
        rx="4"
        fill="#fff4d6"
        stroke="#8a5d32"
        strokeWidth="1.5"
      />
      <line
        x1="58"
        y1="54"
        x2="58"
        y2="59"
        stroke="#8a5d32"
        strokeWidth="1.2"
      />
      <line
        x1="64"
        y1="54"
        x2="64"
        y2="59"
        stroke="#8a5d32"
        strokeWidth="1.2"
      />
    </g>
  ),
  'moonlit-puppet-post': (
    <g>
      {/* Ruu: folded origami swift in ivory & midnight blue with crimson feather seal */}
      <polygon points="4,36 30,28 24,56" fill="#2d4375" />
      <polygon points="76,36 50,28 56,56" fill="#2d4375" />
      <polygon
        points="40,12 64,46 40,70 16,46"
        fill="#f7f2e4"
        stroke="#1e2d52"
        strokeWidth="2"
      />
      <polygon points="40,12 52,32 40,44 28,32" fill="#dce5f2" />
      <circle
        cx="62"
        cy="60"
        r="6"
        fill="#b5374a"
        stroke="#fff2b5"
        strokeWidth="1.5"
      />
    </g>
  ),
  'firefly-freight': (
    <g>
      {/* Lumi: glowing twilight firefly with pearlescent wings and striped satchel */}
      <ellipse
        cx="18"
        cy="40"
        rx="14"
        ry="8"
        transform="rotate(-24 18 40)"
        fill="#dbeafe"
        opacity="0.85"
      />
      <ellipse
        cx="62"
        cy="40"
        rx="14"
        ry="8"
        transform="rotate(24 62 40)"
        fill="#dbeafe"
        opacity="0.85"
      />
      <circle
        cx="40"
        cy="44"
        r="24"
        fill="#1e3656"
        stroke="#0f172a"
        strokeWidth="2"
      />
      <ellipse cx="40" cy="66" rx="16" ry="8" fill="#ffd166" />
      <path
        d="M32 22q-4-10-10-10M48 22q4-10 10-10"
        stroke="#ffd166"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="22" cy="12" r="3" fill="#fff7b2" />
      <circle cx="58" cy="12" r="3" fill="#fff7b2" />
    </g>
  ),
  'rainline-radio': (
    <g>
      {/* Nila: radio presenter with navy headphones and tucked yellow pencil */}
      <path d="M12 80q28-24 56 0z" fill="#3a6b60" />
      <path
        d="M14 42a26 26 0 0 1 52 0"
        fill="none"
        stroke="#1d3557"
        strokeWidth="6"
      />
      <circle cx="40" cy="44" r="24" fill="#c98b5e" />
      <path d="M16 40q2-24 24-24t24 24q-10-12-24-12T16 40z" fill="#231f20" />
      <rect x="8" y="34" width="9" height="20" rx="4" fill="#1d3557" />
      <rect x="63" y="34" width="9" height="20" rx="4" fill="#1d3557" />
      <line
        x1="65"
        y1="36"
        x2="76"
        y2="14"
        stroke="#ffd166"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <polygon points="76,14 78,10 73,12" fill="#f7c8a8" />
    </g>
  ),
  'kites-of-wind-point': (
    <g>
      <path
        d="M58 6l10 10-10 10-10-10z"
        fill="#e76f51"
        stroke="#fff"
        strokeWidth="1.5"
      />
      <path d="M58 26q-4 6 2 10" fill="none" stroke="#e76f51" strokeWidth="2" />
      <ellipse cx="40" cy="44" rx="25" ry="27" fill="#b9825a" />
      <path
        d="M15 40q2-26 25-26t25 24q-10-12-26-12q-12 0-24 14z"
        fill="#2b1d14"
      />
      <path
        d="M22 30q8 4 18-2"
        fill="none"
        stroke="#2b1d14"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  ),
  'ribbon-loom': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#a5704a" />
      <path d="M14 42q0-30 26-30t26 30q-6-18-26-18t-26 18z" fill="#3a2416" />
      <rect x="15" y="22" width="50" height="8" rx="4" fill="#3f7cc4" />
      <path
        d="M19 26h4M27 26h4M35 26h4M43 26h4M51 26h4M59 26h3"
        stroke="#e9a23b"
        strokeWidth="2.5"
      />
      <path
        d="M64 44q8 10 2 26"
        fill="none"
        stroke="#3a2416"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <rect
        x="6"
        y="56"
        width="16"
        height="5"
        rx="1.5"
        fill="#f2d79a"
        stroke="#c69c4c"
        transform="rotate(-30 14 58)"
      />
    </g>
  ),
  'shadow-archive': (
    <g>
      <ellipse cx="40" cy="45" rx="25" ry="27" fill="#8d5a3b" />
      <path
        d="M14 30q4-18 26-18q24 0 28 16q-14-6-30-4q-14 2-24 6z"
        fill="#2b2520"
      />
      <ellipse cx="44" cy="16" rx="22" ry="6" fill="#2b2520" />
      <circle
        cx="29"
        cy="40"
        r="8"
        fill="#f4efe3"
        fillOpacity="0.35"
        stroke="#2b2520"
        strokeWidth="2"
      />
      <circle
        cx="51"
        cy="40"
        r="8"
        fill="#f4efe3"
        fillOpacity="0.35"
        stroke="#2b2520"
        strokeWidth="2"
      />
      <path d="M37 40h6" stroke="#2b2520" strokeWidth="2" />
    </g>
  ),
  'lotus-bend': (
    <g>
      <ellipse cx="40" cy="45" rx="25" ry="27" fill="#c48c62" />
      {[18, 28, 40, 52, 62].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 ? 18 : 22} r="9" fill="#2b1d14" />
      ))}
      <circle cx="14" cy="32" r="7" fill="#2b1d14" />
      <circle cx="66" cy="32" r="7" fill="#2b1d14" />
      <path
        d="M62 30l14-14"
        stroke="#e0b13c"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M76 16l2-3"
        stroke="#2b1d14"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M10 64q6-10 14-4q-6 8-14 4z" fill="#2f7d5b" />
    </g>
  ),
  'glowstep-crew': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#a5704a" />
      <path d="M16 38q0-24 24-24t24 24q-4-14-24-14t-24 14z" fill="#1f1830" />
      <path
        d="M12 44a28 28 0 0 1 56 0"
        fill="none"
        stroke="#3b3f6b"
        strokeWidth="4"
      />
      <rect x="8" y="40" width="9" height="14" rx="4" fill="#5ef2d6" />
      <rect x="63" y="40" width="9" height="14" rx="4" fill="#5ef2d6" />
      <path
        d="M12 52q2 14 18 14"
        fill="none"
        stroke="#3b3f6b"
        strokeWidth="2.5"
      />
      <circle cx="31" cy="66" r="3" fill="#ffd166" />
    </g>
  ),
  'bitwing-cinema': bitwingCinema,
  'rainwhale-atlas': rainwhaleAtlas,
  'walking-grove': walkingGrove,
  'paper-rainmakers': paperRainmakers,
  'vanishing-carriage': vanishingCarriage,
  'clayback-parade': claybackParade,
  'glass-reef': glassReef,
  'lantern-arcade': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#7a4a2b" />
      <path d="M16 40q0-26 24-26t24 26q-4-16-24-16t-24 16z" fill="#241a2e" />
      <circle cx="40" cy="14" r="6" fill="#241a2e" />
      <path d="M62 30v10" stroke="#8a6a3b" strokeWidth="2.5" />
      <rect x="56" y="40" width="12" height="15" rx="5" fill="#ffb84d" />
      <rect
        x="56"
        y="40"
        width="12"
        height="15"
        rx="5"
        fill="none"
        stroke="#c46a1b"
        strokeWidth="1.5"
      />
      <circle cx="62" cy="47" r="3" fill="#fff3c4" />
      <path
        d="M20 62q20 8 40 0"
        stroke="#e4572e"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
  'hollow-sea': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="26" fill="#8a5a3b" />
      <path d="M16 40q-2-26 24-26t24 26q-12-10-24-10t-24 10z" fill="#123a4d" />
      <path
        d="M14 30q26-14 52 0"
        fill="none"
        stroke="#37c8d9"
        strokeWidth="3"
      />
      <circle cx="63" cy="18" r="5" fill="#37c8d9" />
      <path d="M63 23v10" stroke="#37c8d9" strokeWidth="2.5" />
      <path
        d="M24 68q8-6 16 0t16 0"
        fill="none"
        stroke="#37c8d9"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  ),
  'windseed-park': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#a5704a" />
      <path d="M15 38q1-24 25-24t25 24q-6-13-25-13t-25 13z" fill="#3a2416" />
      <path d="M13 30q27-12 54 0l-4 7q-23-9-46 0z" fill="#5f9e52" />
      <path d="M64 18q8-8 12-2q-4 8-12 6z" fill="#7fc46a" />
      <circle cx="18" cy="58" r="5" fill="#f2a7c3" />
      <circle cx="18" cy="58" r="2" fill="#ffd166" />
      <path
        d="M24 66q16 6 32 0"
        stroke="#3f7cc4"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
  'afterimage-harbour': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="26" fill="#c48c62" />
      <path d="M15 38q0-24 25-24t25 24l-6-4q-19-10-38 0z" fill="#1b1f3a" />
      <path
        d="M12 30q28-18 56 0"
        fill="none"
        stroke="#ffd166"
        strokeWidth="3"
        strokeDasharray="5 4"
      />
      <circle cx="68" cy="16" r="4" fill="#ffd166" />
      <rect x="56" y="56" width="16" height="11" rx="2" fill="#2b2f4a" />
      <circle cx="64" cy="61" r="3.5" fill="#9fd8e8" />
    </g>
  ),
  'foldaway-sky': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="26" fill="#a5704a" />
      <path d="M16 36q2-22 24-22t24 22q-24-12-48 0z" fill="#3a2b4d" />
      <path
        d="M10 22l22-10M70 22L48 12"
        stroke="#e0b13c"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="10" cy="22" r="3.5" fill="#ffd166" />
      <circle cx="70" cy="22" r="3.5" fill="#9fd8e8" />
      <path
        d="M28 70h24"
        stroke="#e0b13c"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  ),
  'courtyard-press': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#8d5a3b" />
      <path d="M15 36q2-22 25-22t25 22q-8-11-25-11t-25 11z" fill="#1d1d24" />
      <rect
        x="52"
        y="8"
        width="4"
        height="16"
        rx="2"
        fill="#e9a23b"
        transform="rotate(24 54 16)"
      />
      <rect
        x="6"
        y="52"
        width="20"
        height="16"
        rx="2"
        fill="#f7f2e4"
        stroke="#b8ab8d"
        strokeWidth="1.5"
        transform="rotate(-8 16 60)"
      />
      <path d="M10 57h13M10 61h13" stroke="#8a7d6b" strokeWidth="1.8" />
      <path
        d="M28 68q12 5 24 0"
        stroke="#b03a2e"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
  'robot-games': (
    <g>
      <path
        d="M40 16V7"
        stroke="#5b6b7a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="40" cy="6" r="4" fill="#e4572e" />
      <rect
        x="15"
        y="16"
        width="50"
        height="46"
        rx="13"
        fill="#c9d6e2"
        stroke="#5b6b7a"
        strokeWidth="2"
      />
      <rect x="8" y="34" width="8" height="16" rx="4" fill="#e9a23b" />
      <rect x="64" y="34" width="8" height="16" rx="4" fill="#e9a23b" />
      <rect
        x="24"
        y="30"
        width="32"
        height="20"
        rx="9"
        fill="#eaf6fb"
        stroke="#5b6b7a"
        strokeWidth="1.5"
      />
      <path
        d="M28 62h24"
        stroke="#5b6b7a"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
    </g>
  ),
  'floating-gallery': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#c48c62" />
      <path d="M15 40q0-26 25-26t25 26q-5-15-25-15t-25 15z" fill="#4a2f22" />
      <circle
        cx="66"
        cy="34"
        r="6"
        fill="#bfe3ea"
        fillOpacity="0.75"
        stroke="#5aa7b8"
        strokeWidth="1.5"
      />
      <circle
        cx="72"
        cy="24"
        r="4"
        fill="#bfe3ea"
        fillOpacity="0.75"
        stroke="#5aa7b8"
        strokeWidth="1.5"
      />
      <circle
        cx="14"
        cy="48"
        r="4"
        fill="#bfe3ea"
        fillOpacity="0.75"
        stroke="#5aa7b8"
        strokeWidth="1.5"
      />
      <path
        d="M22 68q18 6 36 0"
        stroke="#2e7d96"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
  'moon-dial': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#6b4429" />
      <path d="M14 42q-2-28 26-28t26 28q-6-17-26-17t-26 17z" fill="#141a33" />
      <path d="M58 8a9 9 0 1 0 6 15a11 11 0 1 1-6-15z" fill="#f4d35e" />
      <circle cx="20" cy="18" r="1.8" fill="#fff3c4" />
      <circle cx="30" cy="10" r="1.4" fill="#fff3c4" />
      <circle cx="70" cy="38" r="1.6" fill="#fff3c4" />
      <path
        d="M24 68q16 6 32 0"
        stroke="#8a6a3b"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
  'sugarwing-studio': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="25" fill="#d9a176" />
      <path
        d="M16 32q4-20 24-20t24 20z"
        fill="#fffaf0"
        stroke="#c79563"
        strokeWidth="2"
      />
      <rect x="18" y="29" width="44" height="7" rx="3" fill="#f7e7cc" />
      <path d="M14 58l14 14h24l14-14" fill="#ea8696" opacity="0.28" />
    </g>
  ),
  'city-in-a-drop': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#c9936d" />
      <path d="M16 39q2-24 24-24t24 24q-6-12-24-12t-24 12z" fill="#1e2d3d" />
      <circle
        cx="29"
        cy="40"
        r="8"
        fill="#7dd3fc"
        fillOpacity="0.28"
        stroke="#d4a353"
        strokeWidth="2.5"
      />
      <circle
        cx="51"
        cy="40"
        r="8"
        fill="#7dd3fc"
        fillOpacity="0.28"
        stroke="#d4a353"
        strokeWidth="2.5"
      />
      <line
        x1="37"
        y1="40"
        x2="43"
        y2="40"
        stroke="#d4a353"
        strokeWidth="2.5"
      />
    </g>
  ),
  'rain-graffiti-club': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#b87e55" />
      <path
        d="M13 38q4-26 27-26t27 26q-10-12-27-12t-27 12z"
        fill="#f4c430"
        stroke="#8a6b0d"
        strokeWidth="2"
      />
      <path d="M16 62l12 10h24l12-10" fill="#f4c430" />
      <circle cx="14" cy="42" r="4" fill="#7dd3fc" />
    </g>
  ),
  'verb-foundry': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#a87049" />
      <path d="M16 37q4-22 24-22t24 22q-4-12-24-12t-24 12z" fill="#2b1e16" />
      <rect x="20" y="21" width="40" height="8" rx="4" fill="#d4a353" />
      <circle
        cx="64"
        cy="60"
        r="5"
        fill="#f5b041"
        stroke="#472d12"
        strokeWidth="1.5"
      />
    </g>
  ),
  'tomorrow-has-two-doors': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#d49e76" />
      <path d="M14 42q0-28 26-28t26 28q-6-15-26-15t-26 15z" fill="#3a2820" />
      <circle
        cx="64"
        cy="54"
        r="6"
        fill="none"
        stroke="#f5c04e"
        strokeWidth="2.5"
      />
      <line
        x1="64"
        y1="60"
        x2="64"
        y2="70"
        stroke="#f5c04e"
        strokeWidth="2.5"
      />
    </g>
  ),
  'borrowed-minute': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="26" fill="#7a4a2b" />
      <path d="M15 40q-4-28 25-28t25 28q-6-16-25-16t-25 16z" fill="#241a12" />
      <circle
        cx="40"
        cy="14"
        r="7"
        fill="#f4efe3"
        stroke="#c0392b"
        strokeWidth="2.5"
      />
      <path
        d="M40 10v4l3 2"
        stroke="#c0392b"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M58 58l12 8"
        stroke="#f2a900"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
  ),
  'tandem-drift': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="26" fill="#8f5a36" />
      <path d="M14 34a26 20 0 0 1 52 0z" fill="#e4572e" />
      <rect x="12" y="32" width="56" height="6" rx="3" fill="#b23a17" />
      <path d="M20 26q20-10 40 0" fill="none" stroke="#fff" strokeWidth="3" />
      <circle
        cx="18"
        cy="66"
        r="7"
        fill="none"
        stroke="#172b3a"
        strokeWidth="3"
      />
      <circle
        cx="62"
        cy="66"
        r="7"
        fill="none"
        stroke="#172b3a"
        strokeWidth="3"
      />
    </g>
  ),
  'parcel-zero': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="26" fill="#c48c62" />
      <path d="M13 32h54l-6-14H19z" fill="#334155" />
      <rect x="11" y="30" width="58" height="6" rx="3" fill="#1e293b" />
      <rect x="56" y="54" width="17" height="14" rx="2" fill="#d9a441" />
      <path d="M56 61h17M64 54v14" stroke="#8a5a1d" strokeWidth="2" />
      <circle
        cx="18"
        cy="58"
        r="6"
        fill="none"
        stroke="#9fd8e8"
        strokeWidth="3"
      />
      <path
        d="M22 62l6 6"
        stroke="#9fd8e8"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  ),
  'neon-ravine': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="26" fill="#a5704a" />
      <path d="M15 38q0-24 25-24t25 24q-12-10-25-10t-25 10z" fill="#14102e" />
      <path
        d="M8 24q10-8 18 0t18 0 18 0 12-4"
        fill="none"
        stroke="#ff4fd8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M8 30q10-8 18 0t18 0 18 0 12-4"
        fill="none"
        stroke="#37c8d9"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="64" cy="62" r="4" fill="#ff4fd8" />
    </g>
  ),
  'hush-line': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="26" fill="#8a5a3b" />
      <path d="M16 36q2-22 24-22t24 22q-24-12-48 0z" fill="#20242c" />
      <path
        d="M56 52v14M56 66h12M68 66V52"
        fill="none"
        stroke="#c0392b"
        strokeWidth="6"
      />
      <path d="M56 52h6M62 52h6" stroke="#e8e8e8" strokeWidth="6" />
      <path
        d="M14 64q6-8 12 0t12 0"
        fill="none"
        stroke="#37c8d9"
        strokeWidth="2.5"
      />
    </g>
  ),
  'ten-shirt-derby': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#c0885c" />
      <path d="M16 36q4-20 24-20t24 20q-8-10-24-10t-24 10z" fill="#1e2421" />
      <path d="M16 32h48" stroke="#1f6340" strokeWidth="5" />
      <path
        d="M18 62l22 12 22-12"
        fill="#e0f2fe"
        stroke="#0c4a6e"
        strokeWidth="1.5"
      />
    </g>
  ),
  'brass-menagerie': (
    <g>
      <ellipse cx="40" cy="45" rx="24" ry="26" fill="#b37850" />
      <path d="M16 40q0-26 24-26t24 26q-4-14-24-14t-24 14z" fill="#231c18" />
      <circle
        cx="24"
        cy="24"
        r="7"
        fill="#d4a353"
        fillOpacity="0.4"
        stroke="#5b3e12"
        strokeWidth="2"
      />
      <circle
        cx="56"
        cy="24"
        r="7"
        fill="#d4a353"
        fillOpacity="0.4"
        stroke="#5b3e12"
        strokeWidth="2"
      />
    </g>
  ),
  'echo-shells': (
    <g>
      <circle
        cx="40"
        cy="21"
        r="16"
        fill="#d9c6a8"
        stroke="#1d5c63"
        strokeWidth="2.5"
      />
      <path
        d="M31 23a9 9 0 1 1 18-1a6 6 0 1 1-12-1"
        fill="none"
        stroke="#1d5c63"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M29 14l-5 14M44 10l-2 17"
        stroke="#c97e38"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <line
        x1="28"
        y1="30"
        x2="22"
        y2="18"
        stroke="#7c5d3f"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="52"
        y1="30"
        x2="58"
        y2="18"
        stroke="#7c5d3f"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="22" cy="17" r="3" fill="#1d5c63" />
      <circle cx="58" cy="17" r="3" fill="#1d5c63" />
      <ellipse
        cx="40"
        cy="48"
        rx="23"
        ry="20"
        fill="#f2e6d0"
        stroke="#7c5d3f"
        strokeWidth="2"
      />
      <path d="M18 59q22 10 44 0" fill="#e2d0b4" opacity="0.7" />
    </g>
  ),
  'last-green-roof': (
    <g>
      <ellipse cx="40" cy="46" rx="24" ry="26" fill="#7a4a2b" />
      <path d="M15 40q-4-26 25-26t25 26q-8-14-25-14t-25 14z" fill="#1d2b16" />
      <path
        d="M40 16q-2-10-12-12 0 10 12 12zM40 16q2-10 12-12 0 10-12 12z"
        fill="#3f9b57"
      />
      <circle cx="64" cy="20" r="4" fill="#ffd166" />
      <path
        d="M22 70q6-8 12 0M46 70q6-8 12 0"
        fill="none"
        stroke="#3f9b57"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  ),
  'tens-harbour': (
    <g>
      <ellipse cx="40" cy="46" rx="29" ry="27" fill="#8fa8b8" />
      <ellipse cx="40" cy="56" rx="16" ry="11" fill="#e8f1f5" />
      <path d="M14 24q26-16 52 0l-4 8H18z" fill="#01304c" />
      <rect x="14" y="29" width="52" height="5" fill="#f2a900" />
      <circle cx="12" cy="62" r="7" fill="#6f8b9c" />
      <circle cx="68" cy="62" r="7" fill="#6f8b9c" />
    </g>
  ),
  'market-change': (
    <g>
      <path d="M16 30L12 8l18 12zM64 30l4-22-18 12z" fill="#c96a2c" />
      <circle cx="40" cy="46" r="29" fill="#e08a3c" />
      <path d="M8 18h64l-6 10H14z" fill="#b91c1c" />
      <path
        d="M24 18l4 10M40 18v10M56 18l-4 10"
        stroke="#fff"
        strokeWidth="5"
      />
      <ellipse cx="40" cy="56" rx="15" ry="10" fill="#f7e3c8" />
    </g>
  ),
  'array-orchard': (
    <g>
      <circle cx="40" cy="45" r="29" fill="#8a5a3b" />
      <ellipse cx="40" cy="58" rx="19" ry="17" fill="#d94f30" />
      <path d="M40 16q2-12 14-13-1 11-14 13z" fill="#3f9b57" />
      <circle cx="66" cy="60" r="7" fill="#c1272d" />
      <path d="M66 53q1-6 7-7" stroke="#5b3a1e" strokeWidth="3" fill="none" />
    </g>
  ),
  'picnic-sharing': (
    <g>
      <circle cx="18" cy="24" r="13" fill="#9aa3ad" />
      <circle cx="62" cy="24" r="13" fill="#9aa3ad" />
      <circle cx="18" cy="24" r="7" fill="#f2b8c6" />
      <circle cx="62" cy="24" r="7" fill="#f2b8c6" />
      <ellipse cx="40" cy="48" rx="27" ry="26" fill="#b7bfc7" />
      <ellipse cx="40" cy="58" rx="14" ry="10" fill="#f4f6f8" />
      <path
        d="M8 72h64"
        stroke="#d94f30"
        strokeWidth="6"
        strokeDasharray="8 6"
      />
    </g>
  ),
  'quilt-quarters': (
    <g>
      <circle cx="40" cy="46" r="28" fill="#7fb3d5" />
      <path d="M14 30a28 28 0 0 1 52 0z" fill="#e2574c" />
      <path
        d="M27 20h13v12H27zM40 20h13v12H40z"
        fill="#f2b01e"
        opacity="0.85"
      />
      <ellipse cx="40" cy="58" rx="16" ry="13" fill="#fdf3e3" />
      <path d="M62 62l10 10M72 62L62 72" stroke="#b54708" strokeWidth="3" />
    </g>
  ),
  'workshop-measures': (
    <g>
      <circle cx="16" cy="28" r="9" fill="#6b4423" />
      <circle cx="64" cy="28" r="9" fill="#6b4423" />
      <ellipse cx="40" cy="48" rx="29" ry="27" fill="#8a5a2b" />
      <path d="M13 30a29 24 0 0 1 54 0z" fill="#f2a900" />
      <rect x="10" y="28" width="60" height="6" rx="3" fill="#c98500" />
      <ellipse cx="40" cy="58" rx="16" ry="11" fill="#e8c39a" />
      <rect x="35" y="60" width="10" height="9" fill="#fff" stroke="#b99f77" />
    </g>
  ),
  'turning-tile-yard': (
    <g>
      <ellipse cx="40" cy="50" rx="34" ry="26" fill="#4e7a3a" />
      <path d="M18 42h44M26 30v40M54 30v40" stroke="#2f4d24" strokeWidth="4" />
      <circle cx="40" cy="44" r="21" fill="#8fbf6f" />
      <path d="M40 8l5 10h-10z" fill="#e85e23" />
    </g>
  ),
  'birdwatch-chart': (
    <g>
      <path d="M15 34L8 6l22 14zM65 34l7-28-22 14z" fill="#c75b21" />
      <ellipse cx="40" cy="48" rx="29" ry="27" fill="#e8772e" />
      <path d="M18 54q22 22 44 0-6 18-22 18T18 54z" fill="#fff3e6" />
      <rect x="18" y="64" width="16" height="12" rx="4" fill="#01304c" />
      <rect x="46" y="64" width="16" height="12" rx="4" fill="#01304c" />
    </g>
  ),
  'rainbow-lunchbox': (
    <g>
      <ellipse cx="14" cy="36" rx="12" ry="18" fill="#cfe6f5" opacity="0.8" />
      <ellipse cx="66" cy="36" rx="12" ry="18" fill="#cfe6f5" opacity="0.8" />
      <ellipse cx="40" cy="48" rx="27" ry="27" fill="#f2c230" />
      <path
        d="M16 56q24 10 48 0M20 68q20 8 40 0"
        stroke="#172b3a"
        strokeWidth="7"
        fill="none"
      />
      <path
        d="M30 24q-4-12-14-14M50 24q4-12 14-14"
        stroke="#172b3a"
        strokeWidth="3"
        fill="none"
      />
      <circle cx="15" cy="9" r="4" fill="#172b3a" />
      <circle cx="65" cy="9" r="4" fill="#172b3a" />
    </g>
  ),
  'healthy-habits': (
    <g>
      <path
        d="M10 52L4 34l12 4L10 20l14 8 2-16 12 12L48 10l6 16 14-6-4 16 12 2-10 12 8 10-16 2-4 12H24l-4-12-14-2z"
        fill="#5a4636"
      />
      <ellipse cx="40" cy="50" rx="24" ry="22" fill="#d9b48c" />
      <circle cx="40" cy="48" r="4" fill="#172b3a" />
      <path d="M58 66q10 2 8 10" stroke="#3f9b57" strokeWidth="4" fill="none" />
    </g>
  ),
  'growing-up-hollow': (
    <g>
      <path d="M18 26l-6-18 20 10zM62 26l6-18-20 10z" fill="#6b4a2f" />
      <ellipse cx="40" cy="48" rx="29" ry="30" fill="#8a623d" />
      <circle cx="29" cy="40" r="11" fill="#f3e2c7" />
      <circle cx="51" cy="40" r="11" fill="#f3e2c7" />
      <ellipse cx="40" cy="64" rx="15" ry="10" fill="#e8d3ae" />
    </g>
  ),
  'slipstream-station': (
    <g>
      <rect
        x="9"
        y="13"
        width="62"
        height="54"
        rx="22"
        fill="#ed9f47"
        stroke="#163a4b"
        strokeWidth="3"
      />
      <path
        d="M10 33Q40 7 70 33L66 48Q40 58 14 48Z"
        fill="#78cbd1"
        stroke="#1b5365"
        strokeWidth="2"
      />
      <path
        d="M15 20h50M13 58h54"
        stroke="#f7d599"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  ),
  'aurora-switchworks': (
    <g>
      <rect
        x="17"
        y="12"
        width="46"
        height="55"
        rx="14"
        fill="#e99c45"
        stroke="#183847"
        strokeWidth="3"
      />
      <rect x="22" y="21" width="36" height="20" rx="9" fill="#143747" />
      <circle cx="32" cy="31" r="3" fill="#99f3d3" />
      <circle cx="48" cy="31" r="3" fill="#99f3d3" />
      <path
        d="M35 36q5 3 10 0M41 47l-10 10h9l-2 9 12-13h-10z"
        fill="#f9edcb"
        stroke="#183847"
        strokeWidth="2"
      />
    </g>
  ),
  'microbe-commons': (
    <g>
      <circle
        cx="33"
        cy="31"
        r="23"
        fill="#ddf2e6"
        stroke="#286762"
        strokeWidth="6"
      />
      <path
        d="M49 47L65 68"
        stroke="#ba803a"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="26" cy="29" r="4" fill="#173946" />
      <circle cx="39" cy="29" r="4" fill="#173946" />
      <path d="M24 41q9 8 18 0" fill="none" stroke="#286762" strokeWidth="3" />
      <path
        d="M48 52q18-14 23 3-3 13-18 6z"
        fill="#8cba67"
        stroke="#38683e"
        strokeWidth="2"
      />
    </g>
  ),
  'pulse-courier': (
    <g>
      <rect
        x="16"
        y="16"
        width="48"
        height="52"
        rx="17"
        fill="#267a78"
        stroke="#143b48"
        strokeWidth="3"
      />
      <rect x="22" y="23" width="36" height="18" rx="7" fill="#ecf7ea" />
      <circle cx="31" cy="32" r="4" fill="#143b48" />
      <circle cx="49" cy="32" r="4" fill="#143b48" />
      <path
        d="M27 55q0-13 13-6 13-7 13 6L40 63Z"
        fill="#f5a290"
        stroke="#681e2a"
        strokeWidth="2"
      />
    </g>
  ),
  'digit-lift-depot': (
    <g>
      <path
        d="M27 17h26l4 12 7 5v28l-8 8H24l-8-8V34l7-5z"
        fill="#42657a"
        stroke="#193e4c"
        strokeWidth="3"
      />
      <path
        d="M25 31h30v22H25z"
        fill="#f6cd72"
        stroke="#704a22"
        strokeWidth="3"
      />
      <path
        d="M32 40h2m11 0h2m-16 19h18"
        stroke="#193e4c"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M29 14h22" stroke="#a77738" strokeWidth="5" />
    </g>
  ),
  'twin-sample-studio': (
    <g>
      <path
        d="M25 17h30l9 16v25L52 68H28L16 58V33z"
        fill="#228182"
        stroke="#173546"
        strokeWidth="3"
      />
      <rect x="20" y="28" width="40" height="19" rx="8" fill="#e5f7ef" />
      <circle cx="30" cy="37" r="5" fill="#173546" />
      <circle cx="50" cy="37" r="5" fill="#173546" />
      <path d="M30 54q10 8 20 0" stroke="#f8c981" strokeWidth="4" fill="none" />
    </g>
  ),
  'texture-trail': (
    <g>
      <path
        d="M62 70q18-6 12-34-4-18-18-20 8 12 2 24-5 10-8 18z"
        fill="#a85f2a"
      />
      <path d="M20 28l-4-18 16 10zM56 28l6-18-16 10z" fill="#8a4b21" />
      <ellipse cx="38" cy="48" rx="27" ry="27" fill="#c47a3a" />
      <ellipse cx="38" cy="58" rx="15" ry="11" fill="#f7e3c8" />
      <circle cx="12" cy="66" r="7" fill="#7a4a21" />
    </g>
  ),
  'raincoat-workshop': (
    <g>
      <circle cx="40" cy="46" r="28" fill="#f7d154" />
      <path d="M12 32a30 26 0 0 1 56 0z" fill="#e85e23" />
      <rect x="8" y="30" width="64" height="6" rx="3" fill="#b54708" />
      <path
        d="M14 62q-6 8 0 12M66 62q6 8 0 12"
        stroke="#2f86bd"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
  'hedgerow-homes': (
    <g>
      <circle cx="18" cy="26" r="11" fill="#a8763e" />
      <circle cx="62" cy="26" r="11" fill="#a8763e" />
      <ellipse cx="40" cy="49" rx="28" ry="27" fill="#c99a5b" />
      <ellipse cx="40" cy="59" rx="15" ry="11" fill="#f3e2c7" />
      <path
        d="M6 70q10-12 20-4M54 66q10-8 20 4"
        stroke="#3f9b57"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="12" cy="60" r="5" fill="#c1272d" />
      <circle cx="68" cy="60" r="5" fill="#7a3b8f" />
    </g>
  ),
  'sprout-station': (
    <g>
      <circle cx="58" cy="52" r="19" fill="#d9772e" />
      <path
        d="M58 38a14 14 0 1 1-12 20 9 9 0 1 0 10-12"
        fill="none"
        stroke="#8a4b12"
        strokeWidth="4"
      />
      <ellipse cx="30" cy="52" rx="20" ry="22" fill="#9fbf6f" />
      <path
        d="M22 34q-6-16-16-20M38 34q4-16 14-20"
        stroke="#6f9a4a"
        strokeWidth="4"
        fill="none"
      />
      <path
        d="M30 22q-2-12-14-14 2 12 14 14zM30 22q4-12 16-12-4 12-16 12z"
        fill="#3f9b57"
      />
    </g>
  ),
  'season-wheel': (
    <g>
      <path d="M15 34L8 6l22 14zM65 34l7-28-22 14z" fill="#d8dee3" />
      <ellipse cx="40" cy="48" rx="29" ry="27" fill="#eef2f4" />
      <path d="M18 54q22 22 44 0-6 18-22 18T18 54z" fill="#c9d4da" />
      <circle cx="12" cy="64" r="6" fill="#3f9b57" />
      <circle cx="68" cy="64" r="6" fill="#e85e23" />
      <circle cx="40" cy="10" r="6" fill="#f2b01e" />
    </g>
  ),
};
/** Characters with a beak rather than a smile. */
const beaks: Partial<Record<GameId, string>> = {
  'punctuation-post': 'M34 48h12l-6 10z',
  'noticeboard-studio': 'M32 47h16l-8 12z',
  'beam-keeper': 'M34 48h12l-6 11z',
  'sliding-lab': 'M34 48h12l-6 11z',
  'sky-sea-rescue': 'M30 46h20l-6 26q-4 4-8 0z',
  'moonlit-puppet-post': 'M34 48h12l-6 10z',
  'array-orchard': 'M34 48h12l-6 10z',
  'quilt-quarters': 'M34 48h12l-6 10z',
  'growing-up-hollow': 'M34 48h12l-6 10z',
  'raincoat-workshop': 'M28 47h24q-3 10-12 10t-12-10z',
};

/** Original line-drawn characters, one for each game. */
export function GuidePicture({ game }: { game: GameId }) {
  const beak = beaks[game];
  return (
    <svg viewBox="0 0 80 80" className="ls-game-guide" aria-hidden="true">
      {pictures[game]}
      <circle cx="29" cy="40" r="3.5" fill="#172b3a" />
      <circle cx="51" cy="40" r="3.5" fill="#172b3a" />
      {beak ? (
        <path d={beak} fill="#e8772e" />
      ) : (
        <path
          d="M32 52q8 7 16 0"
          fill="none"
          stroke="#172b3a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
