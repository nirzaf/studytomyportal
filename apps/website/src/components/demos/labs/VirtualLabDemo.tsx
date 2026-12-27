import dynamic from 'next/dynamic';
import { useDemoState } from '@/hooks/useDemoState';
import DemoLoading from '../DemoLoading';
import MomentumLab from './MomentumLab';

const CircuitLab = dynamic(() => import('./CircuitLab'), { loading: () => <DemoLoading label="Opening the circuit…" /> });
const RefractionLab = dynamic(() => import('./RefractionLab'), { loading: () => <DemoLoading label="Opening the light bench…" /> });

export default function VirtualLabDemo() {
  const { lab } = useDemoState().state;
  if (lab === 'circuit') return <CircuitLab />;
  if (lab === 'refraction') return <RefractionLab />;
  return <MomentumLab />;
}
