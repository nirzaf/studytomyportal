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
  { id: 'wall', name: 'Cell wall', job: 'Supports the cell and gives it a fixed shape.', detail: 'It is made mostly of cellulose. Animal cells do not have one.' },
  { id: 'membrane', name: 'Cell membrane', job: 'Controls what enters and leaves the cell.', detail: 'It lies just inside the wall and is far thinner than it.' },
  { id: 'nucleus', name: 'Nucleus', job: 'Contains DNA and controls what the cell does.', detail: 'The dark spot inside it is the nucleolus, where ribosomes begin to be made.' },
  { id: 'cytoplasm', name: 'Cytoplasm', job: 'Holds the other parts, and many of the cell’s reactions happen in it.', detail: 'It is mostly water, with salts, sugars and proteins in it.' },
  { id: 'chloroplast', name: 'Chloroplast', job: 'Absorbs light and uses it to make glucose. This is photosynthesis.', detail: 'It is green because it contains chlorophyll, packed in stacks of flat discs.' },
  { id: 'mitochondrion', name: 'Mitochondrion', job: 'Releases energy from glucose during respiration.', detail: 'Its folded inner membrane gives more surface for the reactions.' },
  { id: 'vacuole', name: 'Large central vacuole', job: 'Holds cell sap and keeps the cell firm.', detail: 'When it is full it presses the cytoplasm against the wall. When it loses water, the plant wilts.' },
  { id: 'ribosome', name: 'Ribosome', job: 'Builds proteins by joining amino acids.', detail: 'Some float in the cytoplasm and others sit on the endoplasmic reticulum. They are drawn far larger here than they really are.' },
  { id: 'er', name: 'Endoplasmic reticulum', job: 'Makes and moves proteins and lipids around the cell.', detail: 'It is a network of folded membranes joined to the nucleus. The part with ribosomes on it is called rough. School courses up to IGCSE leave this part out. It is studied at A Level.' },
  { id: 'golgi', name: 'Golgi apparatus', job: 'Sorts and packs proteins and lipids, and sends them where they are needed.', detail: 'It is a stack of flat sacs. Small bubbles called vesicles carry its packages. School courses up to IGCSE leave this part out. It is studied at A Level.' },
];

export const cellPart = (id: CellPart): CellPartInfo => CELL_PARTS.find((part) => part.id === id)!;
