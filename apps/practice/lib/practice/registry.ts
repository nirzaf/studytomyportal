import type {
  GeneratorContext,
  GeneratorId,
  PracticeGenerator,
  QuestionItem,
  UnitId,
} from '../curriculum/types';
import { validateQuestion } from './validate';

const generatorMap = new Map<GeneratorId, PracticeGenerator>();
const loadedUnitGenerators = new Set<UnitId>();
const pendingUnitLoads = new Map<UnitId, Promise<void>>();

export const unitGeneratorLoaders: Record<
  UnitId,
  () => Promise<{ generators: readonly PracticeGenerator[] }>
> = {
  U01: () => import('./generators/u01'),
  U02: () => import('./generators/u02'),
  U03: () => import('./generators/u03'),
  U04: () => import('./generators/u04'),
  U05: () => import('./generators/u05'),
  U06: () => import('./generators/u06'),
  U07: () => import('./generators/u07'),
  U08: () => import('./generators/u08'),
  U09: () => import('./generators/u09'),
  U10: () => import('./generators/u10'),
  U11: () => import('./generators/u11'),
  U12: () => import('./generators/u12'),
  U13: () => import('./generators/u13'),
  U14: () => import('./generators/u14'),
  U15: () => import('./generators/u15'),
  U16: () => import('./generators/u16'),
};

export async function ensureUnitGenerators(unitId: UnitId): Promise<void> {
  if (loadedUnitGenerators.has(unitId)) return;
  const inflight = pendingUnitLoads.get(unitId);
  if (inflight) return inflight;
  const promise = unitGeneratorLoaders[unitId]()
    .then((mod) => {
      registerGenerators(mod.generators);
      loadedUnitGenerators.add(unitId);
    })
    .finally(() => {
      pendingUnitLoads.delete(unitId);
    });
  pendingUnitLoads.set(unitId, promise);
  return promise;
}

export async function ensureAllGenerators(): Promise<void> {
  await Promise.all(
    (Object.keys(unitGeneratorLoaders) as UnitId[]).map(ensureUnitGenerators),
  );
}

export function registerGenerator(generator: PracticeGenerator): void {
  generatorMap.set(generator.id, generator);
}

export function registerGenerators(
  generators: readonly PracticeGenerator[],
): void {
  for (const gen of generators) {
    registerGenerator(gen);
  }
}

export function hasGenerator(id: GeneratorId): boolean {
  return generatorMap.has(id);
}

export function getGenerator(id: GeneratorId): PracticeGenerator {
  const gen = generatorMap.get(id);
  if (!gen) {
    throw new Error(`Generator ${id} is not registered.`);
  }
  return gen;
}

export function getRegisteredGenerators(): readonly PracticeGenerator[] {
  return [...generatorMap.values()];
}

export function generateQuestion(
  id: GeneratorId,
  context: GeneratorContext,
): QuestionItem {
  const generator = getGenerator(id);
  const item = generator.generate(context);
  const issues = [...generator.validate(item), ...validateQuestion(item)];
  if (issues.length > 0) {
    throw new Error(
      `Generated question ${id} failed validation: ${issues.map((i) => `${i.path}: ${i.message}`).join('; ')}`,
    );
  }
  return item;
}
