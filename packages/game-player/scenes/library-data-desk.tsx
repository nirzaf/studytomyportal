import type { Model3D } from '../three-d/model';
import { DAYS, KINDS } from '@studytomy/game-engine/library-data-desk';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';
import { bertie, place } from './cast-3d';
import { bench } from './physics-kit';
import { bookshelf, posts, room } from './set-3d';
import type { Level, Setup } from '@studytomy/game-engine/types';

const clamp = (value: unknown, min: number, max: number) =>
  Math.max(min, Math.min(max, Number(value) || 0));

const ROW_COLOURS = ['#c0392b', '#2e7d6b', '#7b5ea7'];

/** Bertie the badger librarian with glasses and a bow tie. */
function Bertie({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cx="0"
        cy="30"
        rx="20"
        ry="26"
        fill="#3a3f4a"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="38" rx="12" ry="17" fill="#e8e4da" />
      <circle
        cx="0"
        cy="-2"
        r="19"
        fill="#e8e4da"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-17 -12q7 -9 12 2l-4 24q-8 -8 -8 -26zM17 -12q-7 -9 -12 2l4 24q8 -8 8 -26z"
        fill="#3a3f4a"
      />
      <circle
        cx="-16"
        cy="-18"
        r="6"
        fill="#3a3f4a"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="16"
        cy="-18"
        r="6"
        fill="#3a3f4a"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="-7"
        cy="-4"
        r="7"
        fill="none"
        stroke="#b8860b"
        strokeWidth="2.5"
      />
      <circle
        cx="7"
        cy="-4"
        r="7"
        fill="none"
        stroke="#b8860b"
        strokeWidth="2.5"
      />
      <line x1="0" y1="-5" x2="0" y2="-5" stroke="#b8860b" strokeWidth="2.5" />
      <circle cx="-7" cy="-4" r="2.2" fill={ink} />
      <circle cx="7" cy="-4" r="2.2" fill={ink} />
      <ellipse cx="0" cy="8" rx="5" ry="4" fill={ink} />
      <path
        d="M0 18l-13 -6v12zM0 18l13 -6v12z"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="1.5"
      />
      <Label x={0} y={74} size={15}>
        Bertie
      </Label>
    </g>
  );
}

/** A little book picture for pictogram rows. A gap keeps each one countable. */
function BookIcon({ x, y, colour }: { x: number; y: number; colour: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(.6)`}>
      <path
        d="M0 -13q-9 -5 -17 -2v26q8 -3 17 2q9 -5 17 -2v-26q-8 -3 -17 2z"
        fill={colour}
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line x1="0" y1="-13" x2="0" y2="13" stroke={ink} strokeWidth="2" />
    </g>
  );
}

function Shelves() {
  return (
    <>
      <Room look="library" floor={228} />
      {list(3).map((shelf) => (
        <g key={shelf}>
          <rect
            x="14"
            y={44 + shelf * 60}
            width="58"
            height="6"
            fill="#7b5233"
          />
          {list(6).map((i) => (
            <rect
              key={i}
              x={17 + i * 9}
              y={20 + shelf * 60 + (i % 3) * 3}
              width="7"
              height={24 - (i % 3) * 3}
              fill={ROW_COLOURS[(i + shelf) % 3]}
              stroke={ink}
              strokeWidth="0.8"
            />
          ))}
        </g>
      ))}
      <Bertie x={436} y={146} />
    </>
  );
}

/** The lending table's rows, for the flat picture and the 3D board. */
function tableRows(level: Level, setup: Setup): [string, string][] {
  if (level.mode === 'finale-table')
    return [
      ['Monday', `${setup.monday} books`],
      ['Tuesday', `${setup.tuesday} books`],
      ['Wednesday', `${setup.wednesday} books`],
    ];
  if ('missing' in setup)
    return [
      ['Monday', 'on the slips'],
      ['Tuesday (missing)', `${setup.missing} books`],
      ['Two days together', `${setup.subtotal} books`],
    ];
  return [
    ['Monday', `${setup.monday} books`],
    ['Tuesday', `${setup.tuesday} books`],
    ['Total', `${setup.total} books`],
  ];
}

export function Scene({ level, setup, onSet }: SceneProps) {
  const g = level.goal;

  if (level.mode === 'chart' || level.mode === 'design-chart') {
    const rows: { label: string; pics: number; key: string }[] = [
      {
        label: String(g.labelA ?? 'Story books'),
        pics: clamp(setup.picsA, 0, 8),
        key: 'picsA',
      },
      {
        label: String(g.labelB ?? 'Comics'),
        pics: clamp(setup.picsB, 0, 8),
        key: 'picsB',
      },
    ];
    if ('picsC' in setup)
      rows.push({
        label: String(g.labelC ?? 'Wednesday'),
        pics: clamp(setup.picsC, 0, 8),
        key: 'picsC',
      });
    const isBar = g.kind === 'bar';
    return (
      <>
        <Shelves />
        <rect
          x="84"
          y="22"
          width="300"
          height="196"
          rx="10"
          fill="#fff8ec"
          stroke="#7b5233"
          strokeWidth="3"
        />
        <Label x={234} y={50} size={17}>
          {isBar ? 'Bar chart — books lent' : 'Pictogram — books lent'}
        </Label>
        {/* The numbers count squares. The key says how many books they mean. */}
        {isBar && (
          <Label x={374} y={70} size={13} anchor="end">
            Squares
          </Label>
        )}
        {rows.map((row, index) => {
          const y = 92 + index * 52;
          return (
            <g key={row.key}>
              <Label x={178} y={y + 6} size={14} anchor="end">
                {row.label}
              </Label>
              {isBar ? (
                <>
                  {list(8).map((i) => (
                    <rect
                      key={i}
                      x={184 + i * 22}
                      y={y - 15}
                      width="20"
                      height="30"
                      fill={i < row.pics ? ROW_COLOURS[index] : '#efe3cb'}
                      stroke={ink}
                      strokeWidth="1.5"
                    />
                  ))}
                  <Label x={374} y={y + 6} size={15} anchor="end">
                    {`${row.pics}`}
                  </Label>
                </>
              ) : (
                <g data-count="book">
                  {list(row.pics).map((i) => (
                    <BookIcon
                      key={i}
                      x={198 + i * 23}
                      y={y}
                      colour={ROW_COLOURS[index]}
                    />
                  ))}
                </g>
              )}
              <rect
                className="ls-game-touch"
                x="180"
                y={y - 20}
                width="196"
                height="42"
                fill="transparent"
                onClick={() => onSet(row.key, row.pics >= 8 ? 0 : row.pics + 1)}
              />
            </g>
          );
        })}
        <Label x={234} y={248} size={16}>
          {`Key: 1 ${isBar ? 'square' : 'picture'} = ${setup.scale} books`}
        </Label>
      </>
    );
  }

  if (level.mode === 'table' || level.mode === 'finale-table') {
    const finale = level.mode === 'finale-table';
    const rows = tableRows(level, setup);
    const values = finale
      ? [
          clamp(setup.monday, 0, 40),
          clamp(setup.tuesday, 0, 40),
          clamp(setup.wednesday, 0, 40),
        ]
      : null;
    return (
      <>
        <Shelves />
        <rect
          x="92"
          y="26"
          width="284"
          height="188"
          rx="10"
          fill="#fff8ec"
          stroke="#7b5233"
          strokeWidth="3"
        />
        <Label x={234} y={56} size={17}>
          Lending table
        </Label>
        {rows.map(([label, value], index) => (
          <g key={label}>
            <rect
              x="112"
              y={72 + index * 44}
              width="244"
              height="38"
              fill={index % 2 ? '#f7ecd4' : '#fff8ec'}
              stroke="#b08954"
              strokeWidth="2"
            />
            <Label x={124} y={97 + index * 44} size={15} anchor="start">
              {label}
            </Label>
            <Label x={344} y={97 + index * 44} size={16} anchor="end">
              {value}
            </Label>
            {values && (
              <rect
                x="217"
                y={87 + index * 44}
                // Forty books must still end before the words "40 books".
                width={values[index] * 1.25}
                height="8"
                fill={ROW_COLOURS[index]}
              />
            )}
          </g>
        ))}
        <Label x={234} y={248} size={16}>
          {'most' in setup
            ? `Busiest day: ${DAYS[String(setup.most)] ?? setup.most}`
            : 'Add the rows for the total'}
        </Label>
      </>
    );
  }

  const scale = Number(g.scale) || 10;
  const data: [string, number][] = [
    [String(g.labelA), Number(g.booksA) || 0],
    [String(g.labelB), Number(g.booksB) || 0],
    [String(g.labelC), Number(g.booksC) || 0],
  ];
  const max = Math.max(...data.map(([, value]) => value), 1);
  return (
    <>
      <Shelves />
      <rect
        x="84"
        y="22"
        width="300"
        height="196"
        rx="10"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Label x={234} y={50} size={17}>
        {g.kind === 'bar'
          ? 'Bar chart — books lent'
          : `Pictogram · 1 picture = ${scale} books`}
      </Label>
      {data.map(([label, value], index) => {
        const y = 92 + index * 52;
        return (
          <g key={label}>
            <Label x={178} y={y + 6} size={14} anchor="end">
              {label}
            </Label>
            {g.kind === 'bar' ? (
              <>
                <rect
                  x="184"
                  y={y - 15}
                  width={(value / max) * 150}
                  height="30"
                  fill={ROW_COLOURS[index]}
                  stroke={ink}
                  strokeWidth="2"
                />
                <Label x={360} y={y + 6} size={15} anchor="end">
                  {`${value}`}
                </Label>
              </>
            ) : (
              <g data-count="book">
                {list(Math.round(value / scale)).map((i) => (
                  <BookIcon
                    key={i}
                    x={198 + i * 23}
                    y={y}
                    colour={ROW_COLOURS[index]}
                  />
                ))}
              </g>
            )}
          </g>
        );
      })}
      <Label x={234} y={248} size={15}>
        {`Most: ${DAYS[String(setup.most)] ?? KINDS[String(setup.most)] ?? setup.most} · More: ${setup.difference} · Total: ${setup.total}`}
      </Label>
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { solids, box } = b;
  const { goal } = level;
  room(b, 6, 3.6, 3.1, { wall: '#efe1c2', floor: '#b98a5c', trim: '#7b5233' });
  bookshelf(b, -2.35, -1.55, 1.1, 4);
  bookshelf(b, 2.35, -1.55, 1.1, 4);
  solids.push(...place(bertie(), [2.35, 0, 0.85], 0.75, -26));

  // The big board, filled in just as in the flat picture.
  const front = -0.62;
  box(0, 1.55, front - 0.1, 3.5, 2.46, 0.08, '#7b5233');
  box(0, 1.55, front - 0.05, 3.36, 2.32, 0.06, '#fff8ec');
  posts(b, 0, front - 0.18, 2.8, 0.7);
  const words = (
    x: number,
    y: number,
    w: number,
    text: string,
    paper = '#fff8ec',
  ) =>
    box(x, y, front, w, 0.26, 0.03, paper, {
      print: { text, letters: 0.16 },
      castShadow: false,
    });
  const rowY = (row: number) => 2.08 - row * 0.5;
  /** A book lying face out: a cover and a strip of pages. */
  const book = (x: number, y: number, color: string) => {
    box(x, y, front + 0.04, 0.17, 0.28, 0.07, color);
    box(x + 0.075, y, front + 0.04, 0.035, 0.24, 0.08, '#fffdf4');
  };

  if (level.mode === 'table' || level.mode === 'finale-table') {
    words(0, 2.5, 2.4, 'Lending table');
    tableRows(level, setup).forEach(([label, value], row) => {
      const y = 2 - row * 0.52;
      box(0, y, front - 0.01, 3.1, 0.44, 0.03, row % 2 ? '#f0dfba' : '#f9eed6');
      words(-0.65, y, 1.7, label, row % 2 ? '#f0dfba' : '#f9eed6');
      words(0.9, y, 1.2, value, row % 2 ? '#f0dfba' : '#f9eed6');
    });
  } else {
    const interpret = level.mode === 'interpret';
    const scale = Number(interpret ? goal.scale : setup.scale) || 1;
    const bar = goal.kind === 'bar';
    words(0, 2.52, 2.4, bar ? 'Bar chart' : 'Pictogram');
    const rows = (
      [
        [goal.labelA, goal.booksA, setup.picsA],
        [goal.labelB, goal.booksB, setup.picsB],
        [goal.labelC, goal.booksC, setup.picsC],
      ] as const
    ).filter(([label]) => label);
    const most = Math.max(...rows.map(([, books]) => Number(books) || 0), 1);
    rows.forEach(([label, books, pictures], row) => {
      const y = rowY(row);
      words(-1.1, y, 1.04, String(label));
      if (interpret && bar) {
        const long = ((Number(books) || 0) / most) * 1.7;
        box(-0.5 + long / 2, y, front + 0.03, long, 0.3, 0.1, ROW_COLOURS[row]);
        words(1.45, y, 0.32, String(books));
        return;
      }
      const count = interpret
        ? Math.round((Number(books) || 0) / scale)
        : clamp(pictures, 0, 8);
      for (let i = 0; i < count; i++)
        if (bar)
          box(
            -0.4 + i * 0.22,
            y,
            front + 0.03,
            0.2,
            0.3,
            0.1,
            ROW_COLOURS[row],
          );
        else book(-0.4 + i * 0.25, y, ROW_COLOURS[row]);
    });
    words(
      0,
      0.56,
      3,
      bar && interpret
        ? 'Numbers show books lent'
        : `Key: 1 ${bar ? 'square' : 'picture'} = ${scale} books`,
      '#ffe3a3',
    );
  }
  // The lending desk, with the slips Bertie is sorting.
  box(-0.9, 0.52, 0.75, 1.9, 0.08, 0.75, '#8a5a2f');
  for (const x of [-1.72, -0.08]) box(x, 0.25, 0.75, 0.1, 0.5, 0.62, '#6b4423');
  for (let i = 0; i < 5; i++)
    box(-1.4, 0.6 + i * 0.075, 0.75, 0.5, 0.07, 0.36, ROW_COLOURS[i % 3], {
      turn: [((i * 37) % 13) - 6, 0],
    });
  for (let i = 0; i < 3; i++)
    box(-0.6 + i * 0.12, 0.57 + i * 0.012, 0.75, 0.34, 0.01, 0.46, '#fffdf4', {
      turn: [i * 9 - 12, 0],
      print: { grid: [1, 6], ink: '#b7c3cc', face: 'top' },
    });
  return {
    solids,
    focus: [0, 1.15, 0],
    distance: 7.1,
    sky: '#f6ecd6',
    horizon: '#e6d3ac',
    lighting: 'day',
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.8,
  };
}
