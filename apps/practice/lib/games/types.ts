import type { GameDefinition as Definition } from '@studytomy/learning-types';
import type { GameId } from './ids';

export * from '@studytomy/learning-types';
// Only Practice knows the complete set of registered game IDs.
export type GameDefinition = Definition<GameId>;
