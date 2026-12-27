import { useDemoState } from '@/hooks/useDemoState';
import FractionExplorer from './FractionExplorer';
import GeometryExplorer from './GeometryExplorer';
import GraphExplorer from './GraphExplorer';
import MomentumArea from './MomentumArea';
import PlantCellExplorer from './PlantCellExplorer';

export default function PlaygroundDemo() {
  const { playground } = useDemoState().state;
  switch (playground) {
    case 'fractions': return <FractionExplorer />;
    case 'geometry': return <GeometryExplorer />;
    case 'graph': return <GraphExplorer />;
    case 'cell': return <PlantCellExplorer />;
    case 'momentum': return <MomentumArea />;
  }
}
