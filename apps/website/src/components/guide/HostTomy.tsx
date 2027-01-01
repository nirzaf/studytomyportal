import TomyPanel, { type TomyProps } from '@studytomy/tomy/panel';
export default function HostTomy(props: TomyProps) {
  return <TomyPanel {...props} voiceWorker={process.env.NEXT_PUBLIC_TOMY_NEURAL === '1'} />;
}
