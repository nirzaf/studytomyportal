import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { about, objectives } from '@/content/about';

const files = ['pages/about.tsx', ...readdirSync('src/components/about').map((name) => 'components/about/' + name), 'content/about.ts'];
const page = files.map((name) => readFileSync('src/' + name, 'utf8')).join('\n');
const copy = [...Object.values(about), ...objectives.flatMap(({ title, description }) => [title, description])].join('\n');

describe('About page', () => {
  it('covers the vision, mission and objectives', () => {
    expect(readFileSync('src/pages/about.tsx', 'utf8')).toMatch(/<HeroSection \/>[\s\S]*<MissionVision \/>[\s\S]*<Objectives \/>[\s\S]*<CTA \/>/);
    expect(about.title).toMatch(/About/);
    expect(new Set(objectives.map(({ title }) => title)).size).toBe(objectives.length);
  });

  it('makes no claims about numbers of students, ratings or endorsements', () => {
    expect(readdirSync('src/components/about')).not.toContain('Statistics.tsx');
    expect(copy).not.toMatch(/\d/);
    expect(page).not.toMatch(/\d+\s*(\+|%|k\b)|students empowered|satisfaction|global standard|world[- ]class|award|endorsed|cambridge|growing community/i);
  });
});
