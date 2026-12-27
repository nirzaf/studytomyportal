import type { ComponentType } from 'react'
import type { PlaygroundKind } from './lessonPlaygrounds'
import type { ExplorerProps } from './explorerKit'
import { AnglesExplorer, PerimeterExplorer, PolygonAnglesExplorer, SolidsExplorer, SymmetryExplorer } from './ShapeExplorers'
import {
  AlgebraExplorer, DirectedNumbersExplorer, FactorsExplorer, FractionsExplorer, IndicesExplorer,
  MassExplorer, NumberPatternsExplorer, SquareRootsExplorer,
} from './NumberExplorers'

export const EXPLORERS: Record<PlaygroundKind, { title: string; Explorer: ComponentType<ExplorerProps> }> = {
  fractions: { title: 'Fraction workshop', Explorer: FractionsExplorer },
  'square-roots': { title: 'Square and root finder', Explorer: SquareRootsExplorer },
  factors: { title: 'Factor finder', Explorer: FactorsExplorer },
  indices: { title: 'Index explorer', Explorer: IndicesExplorer },
  mass: { title: 'Mass scales', Explorer: MassExplorer },
  algebra: { title: 'Expression builder', Explorer: AlgebraExplorer },
  'directed-numbers': { title: 'Number line', Explorer: DirectedNumbersExplorer },
  perimeter: { title: 'Perimeter builder', Explorer: PerimeterExplorer },
  symmetry: { title: 'Symmetry mirror', Explorer: SymmetryExplorer },
  'polygon-angles': { title: 'Polygon angle lab', Explorer: PolygonAnglesExplorer },
  solids: { title: 'Solid viewer', Explorer: SolidsExplorer },
  angles: { title: 'Angle maker', Explorer: AnglesExplorer },
  'number-patterns': { title: 'Pattern machine', Explorer: NumberPatternsExplorer },
}
