import {
  makeCatalogue,
  type LearningContentRepository,
} from '@/lib/iprimary/catalogue';

const iprimaryDocuments = import.meta.glob('../../content/iprimary/*.json', {
  eager: true,
  import: 'default',
});

let catalogue: ReturnType<typeof makeCatalogue> | undefined;
export const learningRepository: LearningContentRepository = {
  async load() {
    catalogue ??= makeCatalogue([
      ...Object.entries(iprimaryDocuments).map(([file, value]) => ({
        file,
        value,
      })),
    ]);
    return catalogue;
  },
};
