import type { CellPart } from '@/lib/demos/demoState';

export interface CellPartInfo {
  id: CellPart;
  name: string;
  /** What it does, in one sentence. */
  job: string;
  detail: string;
}

/** The ten parts of the sample cell, in the order used by the list and the diagram. */
export const CELL_PARTS: CellPartInfo[] = [
  { id: 'wall', name: 'Cell wall', job: 'Supports the cell and helps it keep its shape.', detail: 'It is made mostly of cellulose. Animal cells do not have one.' },
  { id: 'membrane', name: 'Cell membrane', job: 'Controls what enters and leaves the cell.', detail: 'It lies just inside the wall and is far thinner than it.' },
  { id: 'nucleus', name: 'Nucleus', job: 'Contains most of the cell’s DNA and controls cell activities.', detail: 'The dark spot inside is the nucleolus. Mitochondria and chloroplasts also have their own DNA.' },
  { id: 'cytoplasm', name: 'Cytoplasm', job: 'Holds the other parts, and many of the cell’s reactions happen in it.', detail: 'It is mostly water, with salts, sugars and proteins in it.' },
  { id: 'chloroplast', name: 'Chloroplast', job: 'Uses light energy to make glucose from carbon dioxide and water during photosynthesis.', detail: 'It is green because it contains chlorophyll, packed in stacks of flat discs.' },
  { id: 'mitochondrion', name: 'Mitochondrion', job: 'Releases energy during aerobic respiration.', detail: 'Its folded inner membrane gives more surface for the reactions.' },
  { id: 'vacuole', name: 'Large central vacuole', job: 'Holds cell sap and keeps the cell firm.', detail: 'As water enters, the cell contents press against the wall. A plant can wilt if too many cells lose this pressure.' },
  { id: 'ribosome', name: 'Ribosome', job: 'Builds proteins by joining amino acids.', detail: 'Some are free in the cytoplasm and others attach to rough endoplasmic reticulum. They are drawn far larger here than they really are.' },
  { id: 'er', name: 'Endoplasmic reticulum', job: 'Helps make and transport proteins and lipids.', detail: 'Ribosomes on rough ER make proteins. Smooth ER makes lipids. Extension topic for AS & A Level Biology.' },
  { id: 'golgi', name: 'Golgi apparatus', job: 'Sorts and packs proteins and lipids, and sends them where they are needed.', detail: 'It is a stack of flat sacs. Small bubbles called vesicles carry its packages. Extension topic for AS & A Level Biology.' },
];

export const cellPart = (id: CellPart): CellPartInfo => CELL_PARTS.find((part) => part.id === id)!;
