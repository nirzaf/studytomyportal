/**
 * One line drawing for each condition in Tomorrow Has Two Doors, on a 48 by 48
 * square. A solid door shows it framed, as something the guest can see; a chalk
 * door shows it as a sketch of something imagined.
 */
export const DOOR_SKETCHES: Readonly<Record<string, string>> = {
  'pull the cord':
    'M10 4h28M24 4v24M24 28q-8 6-5 14h10q3-8-5-14zM21 42v4M27 42v4',
  'turn the knob':
    'M16 4h16v40H16zM24 13a7 7 0 1 0 .1 0zM24 29v7M22 29a2 2 0 1 1 4 0',
  'have wings':
    'M24 14q-10-12-20-6 1 12 6 14-2 1-3 2 5 8 13 6l4-8zM24 14q10-12 20-6-1 12-6 14 2 1 3 2-5 8-13 6l-4-8z',
  'cross the bridge':
    'M2 24h44M4 24v16M44 24v16M4 40q4-12 10-12t10 12q4-12 10-12t10 12M2 24V16M13 24v-8M24 24v-8M35 24v-8M46 24v-8M2 16h44',
  'take the boat': 'M4 32h40l-7 11H11zM23 32V4l15 22H23M19 10v16H9z',
  'climb the stairs': 'M4 44h40M4 44v-8h10v-8h10v-8h10v-8h10v32M4 26L36 2',
  'shrink to the size of a bead':
    'M24 19a5 5 0 1 0 .1 0zM4 4l12 12M16 8v8H8M44 4L32 16M32 8v8h8M4 44l12-12M8 32h8v8M44 44L32 32M40 32h-8v8',
  'follow the aisle':
    'M20 6h8l12 38H8zM17 16H4v8h10M31 16h13v8H34M13 30H2v8h8M35 30h11v8H38',
  'use the ticket':
    'M3 14h42v7a4 4 0 0 0 0 8v7H3v-7a4 4 0 0 0 0-8zM32 14v5M32 23v5M32 32v4M9 21h16M9 28h12',
  'have the key':
    'M13 15a9 9 0 1 0 .1 0zM13 21a3 3 0 1 0 .1 0zM22 24h23M37 24v8M43 24v6',
  'press the lever': 'M6 44h36M14 44v-8h20v8M24 36L36 12M38 4a5 5 0 1 0 .1 0z',
  'draw the curtain':
    'M2 5h44M5 5q4 18-1 39h9q9-20 6-39M43 5q-4 18 1 39h-9q-9-20-6-39M11 5q1 20-3 39M37 5q-1 20 3 39',
  'know the alphabet':
    'M4 40L12 12l8 28M7 30h10M26 12v28M26 12q12 0 10 7t-10 6q13 0 12 8t-12 7',
  'follow the carpet':
    'M4 18q10-8 20 0t20 0v18q-10 8-20 0t-20 0zM9 21q8-4 15 1t15 1v9q-8 4-15-1t-15-1zM4 18H1M4 24H1M4 30H1M44 18h3M44 24h3M44 30h3',
  'take the upper stair':
    'M4 44h40M4 44v-7h10v-7h10v-7h10v-7h10v28M8 26V6M2 12l6-7 6 7',
  'take the lower stair':
    'M4 6h40M44 44V37H34v-7H24v-7H14v-7H4v28h40M38 8v18M32 20l6 7 6-7',
  'lift the handle':
    'M6 20h36v22H6zM6 28h36M16 20v-4a8 8 0 0 1 16 0v4M24 28v14',
  'ring the bell':
    'M8 38h32q-5-5-5-14a11 11 0 0 0-22 0q0 9-5 14zM20 38a4 5 0 0 0 8 0M24 13V6M4 14q-2 6 0 12M44 14q2 6 0 12',
  'speak cat language':
    'M8 42V12l9 8h14l9-8v30zM17 27v3M31 27v3M24 33l-3 2h6zM24 35q-3 4-6 2M24 35q3 4 6 2M2 30l10 2M2 38l10-2M46 30l-10 2M46 38l-10-2',
  'consult the map':
    'M3 10l14-5 14 5 14-5v33l-14 5-14-5-14 5zM17 5v33M31 10v33M7 32q8-10 14-6t18-10M36 13l6 6M42 13l-6 6',
  'ride the flying chair':
    'M16 6v38M16 24h18v20M16 34h18M16 6q4-3 8 0v18M14 18Q6 8 1 14q2 8 13 9M36 20q8-10 11-4-1 8-13 9',
  'sit on the bench':
    'M4 8h40v6H4zM4 18h40M3 26h42v5H3zM9 31v13M39 31v13M9 14v12M39 14v12',
  'follow the corridor':
    'M2 2h44v44H2zM17 15h14v18H17zM2 2l15 13M46 2L31 15M2 46l15-13M46 46L31 33M24 15v6',
  'walk through solid stone':
    'M3 6h42v36H3zM3 18h42M3 30h42M17 6v12M33 6v12M10 18v12M25 18v12M39 18v12M17 30v12M33 30v12',
};
