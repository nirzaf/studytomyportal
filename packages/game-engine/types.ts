import type { GameDefinition as Definition } from '@studytomy/learning-types';
import type { GameId } from './ids';

export * from '@studytomy/learning-types';
// A registered definition must use a catalogue ID.
export type GameDefinition = Definition<GameId>;
