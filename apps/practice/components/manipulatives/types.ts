import type { ComponentType } from 'react';
import type {
  AnswerValue,
  InteractiveManipulativeSpec,
} from '../../lib/curriculum/types';

export type ManipulativeKind = InteractiveManipulativeSpec['kind'];
export type SpecFor<K extends ManipulativeKind> = Extract<
  InteractiveManipulativeSpec,
  { kind: K }
>;

export interface ManipulativeViewport {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ManipulativeProps<K extends ManipulativeKind> {
  spec: SpecFor<K>;
  response: AnswerValue | null;
  onChange: (response: AnswerValue) => void;
  onSpecChange: (spec: SpecFor<K>) => void;
  disabled: boolean;
  idPrefix: string;
  viewport: ManipulativeViewport;
  reducedMotion: boolean;
  renderMode: 'live' | 'export';
}

export type ManipulativeRegistry = {
  [K in ManipulativeKind]: ComponentType<ManipulativeProps<K>>;
};
