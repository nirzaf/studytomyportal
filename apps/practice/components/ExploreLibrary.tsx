'use client';

import React, { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Search,
  X,
} from 'lucide-react';
import { useProgress } from '@/hooks/use-progress';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import type { StrandId } from '@/lib/curriculum/types';
import type { ScienceStrand } from '@/lib/iprimary/schema';
import type { HomeLibraryTopic } from '@/src/server/home-topics.functions';

const ASSESSMENT_LINKS = [
  { routeKey: 'diagnostic', label: 'Diagnostic Check', badge: 'Start Here' },
  { routeKey: 'term-1', label: 'Term 1 Assessment', badge: 'U01–U06' },
  { routeKey: 'term-2', label: 'Term 2 Assessment', badge: 'U07–U11' },
  { routeKey: 'term-3', label: 'Term 3 Assessment', badge: 'U12–U16' },
  { routeKey: 'year', label: 'End-of-Year Paper', badge: 'Full Year' },
] as const;

const QUICK_TOPICS = [
  'Whole numbers',
  'Fractions',
  'Perimeter',
  'Electricity',
  'Forces',
  'Water cycle',
  'Human skeleton',
] as const;

const SCIENCE_STRAND_FILTERS: ReadonlyArray<{
  id: 'all' | ScienceStrand;
  label: string;
}> = [
  { id: 'all', label: 'All Science Topics' },
  { id: 'biology', label: 'Biology' },
  { id: 'chemistry', label: 'Chemistry' },
  { id: 'physics', label: 'Physics' },
  { id: 'earth-and-space', label: 'Earth & Space' },
];

const SCIENCE_STRAND_LABELS: Readonly<Record<ScienceStrand, string>> = {
  biology: 'Biology',
  chemistry: 'Chemistry',
  physics: 'Physics',
  'earth-and-space': 'Earth & Space',
  'scientific-enquiry': 'Scientific Enquiry',
  'science-in-context': 'Science in Context',
};

function boardBadgeLabel(topic: HomeLibraryTopic): string {
  if (topic.board === 'sri-lanka-national')
    return `Sri Lanka Grade ${topic.gradeLevel}`;
  return topic.board === 'cambridge-primary'
    ? `Cambridge Stage ${topic.gradeLevel}`
    : `Edexcel Year ${topic.gradeLevel}`;
}

export interface ExploreLibraryProps {
  libraryTopics?: readonly HomeLibraryTopic[];
}

export function ExploreLibrary({
  libraryTopics: allTopics = [],
}: ExploreLibraryProps) {
  // Only lessons with a game still have a page, under /games.
  const libraryTopics = useMemo(
    () => allTopics.filter((topic) => topic.game),
    [allTopics],
  );
  const { hydrated, state: progressState } = useProgress();
  const [selectedStrand, setSelectedStrand] = useState<'all' | StrandId>('all');
  const [selectedScienceStrand, setSelectedScienceStrand] = useState<
    'all' | ScienceStrand
  >('all');
  const [query, setQuery] = useState('');

  const lessonById = useMemo(
    () => new Map(curriculumManifest.lessons.map((l) => [l.id, l])),
    [],
  );

  const strandById = useMemo(
    () => new Map(curriculumManifest.strands.map((s) => [s.id, s])),
    [],
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filteredUnits = useMemo(() => {
    return curriculumManifest.units.filter((unit) => {
      if (selectedStrand !== 'all' && unit.strandId !== selectedStrand) {
        return false;
      }
      if (!normalizedQuery) return true;
      const lessons = unit.lessonIds
        .map((id) => lessonById.get(id))
        .filter((l): l is NonNullable<typeof l> => Boolean(l));
      const haystack = [
        unit.id,
        unit.title,
        strandById.get(unit.strandId)?.title ?? '',
        ...lessons.flatMap((l) => [l.id, l.title, l.shortDescription]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, selectedStrand, lessonById, strandById]);

  const scienceTopics = useMemo(
    () => libraryTopics.filter((topic) => topic.subjectId === 'science'),
    [libraryTopics],
  );

  const matchingLibraryTopics = useMemo(() => {
    if (!normalizedQuery) return [];
    return libraryTopics.filter((topic) => {
      const haystack = [
        topic.title,
        topic.unitTitle,
        topic.subjectId,
        boardBadgeLabel(topic),
        topic.strand ? SCIENCE_STRAND_LABELS[topic.strand] : '',
        topic.objectivePreview,
        ...topic.objectiveCodes,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [libraryTopics, normalizedQuery]);

  const curatedScienceTopics = useMemo(() => {
    const matches =
      selectedScienceStrand === 'all'
        ? scienceTopics
        : scienceTopics.filter((t) => t.strand === selectedScienceStrand);
    return matches;
  }, [scienceTopics, selectedScienceStrand]);

  const totalObjectives = useMemo(
    () =>
      curriculumManifest.lessons.reduce(
        (sum, l) => sum + l.objectiveIds.length,
        0,
      ),
    [],
  );

  const masteredCount = useMemo(() => {
    if (!hydrated) return 0;
    return Object.values(progressState.objectives).filter(
      (obj) => obj?.status === 'mastered',
    ).length;
  }, [hydrated, progressState.objectives]);

  const resume = hydrated
    ? Object.values(progressState.lessons)
        .filter((lesson) => lesson.lastBaseTimeMs > 0)
        .sort((left, right) =>
          right.lastVisitedAt.localeCompare(left.lastVisitedAt),
        )[0]
    : undefined;
  const resumeLesson = resume ? lessonById.get(resume.lessonId) : undefined;

  const isSearching = normalizedQuery.length > 0;
  const totalSearchMatches =
    filteredUnits.length + matchingLibraryTopics.length;

  return (
    <div className="study-essential-controls space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-900 text-xs font-semibold">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              Year 5 Maths &amp; Grade 1, 4, 5, 7, 8, 9, 10, 11 and 12 Science
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 font-display tracking-tight">
              Year 5 Maths Learning Studio
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Search any Year 5 (Grade 5) Maths unit or Grade 1, 4, 5, 7, 8, 9,
              10 or 12 Science topic, open a step-by-step lesson, or launch
              practice.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {resumeLesson && (
              <Link
                to="/lesson/$lessonId"
                params={{ lessonId: resumeLesson.id }}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-prussian px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 transition-colors"
              >
                Continue: {resumeLesson.title}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
            <Link
              to="/progress"
              className="inline-flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-sky-300" aria-hidden="true" />
              {hydrated
                ? `${masteredCount} / ${totalObjectives} Objectives Mastered`
                : 'View Mastery Progress'}
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <label className="block">
              <span className="sr-only">Search units or lessons</span>
              <Search
                className="w-5 h-5 text-slate-600 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                disabled={!hydrated}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any Maths or Science topic (e.g. fractions, angles, electricity, water cycle)..."
                className="w-full rounded-2xl border border-slate-300 bg-slate-50/70 pl-12 pr-24 py-3.5 text-base text-slate-950 placeholder:text-slate-600 focus:bg-white focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-700/20"
              />
            </label>
            {isSearching && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-600">Quick topics:</span>
            {QUICK_TOPICS.map((topic) => {
              const active = normalizedQuery === topic.toLowerCase();
              return (
                <button
                  key={topic}
                  type="button"
                  disabled={!hydrated}
                  onClick={() => setQuery(active ? '' : topic)}
                  className={`rounded-full px-3 py-1.5 font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-700 text-white border-sky-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <a
            href="#maths-units"
            className="rounded-2xl border border-slate-200 bg-slate-50/80 hover:bg-sky-50/70 hover:border-sky-300 p-4 transition-colors flex items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-900">
                <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                Year 5 Maths
              </div>
              <p className="text-sm font-bold text-slate-950">
                {curriculumManifest.units.length} Units ·{' '}
                {curriculumManifest.lessons.length} Lessons
              </p>
            </div>
            <ArrowRight
              className="w-4 h-4 text-slate-600 shrink-0"
              aria-hidden="true"
            />
          </a>

          <Link
            to="/games"
            className="rounded-2xl border border-slate-200 bg-slate-50/80 hover:bg-sky-50/70 hover:border-sky-300 p-4 transition-colors flex items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-900">
                <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                Pearson Edexcel iPrimary
              </div>
              <p className="text-sm font-bold text-slate-950">
                Year 4 &amp; Year 5 Science
              </p>
            </div>
            <ArrowRight
              className="w-4 h-4 text-slate-600 shrink-0"
              aria-hidden="true"
            />
          </Link>
        </div>

        <details className="border-t border-slate-200 pt-2">
          <summary className="min-h-12 cursor-pointer py-2 font-semibold text-slate-950">
            Assessments and checks
          </summary>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-2">
            {ASSESSMENT_LINKS.map((item) => (
              <Link
                key={item.routeKey}
                to="/assessment/$unitId"
                params={{ unitId: item.routeKey }}
                className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-200 p-3 transition-colors group"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
                  <span>{item.badge}</span>
                  <ClipboardCheck
                    className="w-3.5 h-3.5 text-sky-700"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-1 text-xs font-bold text-slate-900 group-hover:text-sky-900">
                  {item.label}
                </div>
              </Link>
            ))}
          </div>
        </details>
      </section>

      {isSearching && (
        <section aria-label="Search summary" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-700" role="status">
              Found <span className="font-bold">{totalSearchMatches}</span>{' '}
              {totalSearchMatches === 1 ? 'match' : 'matches'} for &ldquo;
              {query.trim()}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedStrand('all');
              }}
              className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
            >
              Reset search
            </button>
          </div>

          {matchingLibraryTopics.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-slate-950 font-display">
                Science &amp; Learning Library Matches
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {matchingLibraryTopics.map((topic) => (
                  <Link
                    key={`${topic.board}-${topic.id}-${topic.path}`}
                    to="/games/$gameId"
                    params={{ gameId: topic.game?.id ?? '' }}
                    className="rounded-2xl border border-slate-200 bg-white hover:border-sky-300 hover:shadow-xs p-4 space-y-2 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {boardBadgeLabel(topic)}
                        </span>
                        {topic.strand && (
                          <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-900">
                            {SCIENCE_STRAND_LABELS[topic.strand]}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-950 font-display">
                        {topic.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {topic.unitTitle} · {topic.objectivePreview}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 pt-1">
                      Open lesson
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section
        id="maths-units"
        aria-label="Filter curriculum units"
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-950 font-display">
            Year 5 Maths Units
          </h2>
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Strands"
          >
            <button
              type="button"
              onClick={() => setSelectedStrand('all')}
              aria-pressed={selectedStrand === 'all'}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                selectedStrand === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              All 8 Strands
            </button>
            {curriculumManifest.strands.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedStrand(st.id)}
                aria-pressed={selectedStrand === st.id}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  selectedStrand === st.id
                    ? 'bg-sky-700 text-white border-sky-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st.title}
              </button>
            ))}
          </div>
        </div>

        {filteredUnits.length === 0 && matchingLibraryTopics.length === 0 && (
          <div
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2"
            role="status"
          >
            <p className="font-semibold text-slate-950">
              No matching units or lessons.
            </p>
            <p className="text-sm text-slate-600">
              Try a broader term or clear the search filters to see all Year 5
              Maths units and Science topics.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedStrand('all');
              }}
              className="mt-2 inline-flex min-h-11 items-center rounded-xl bg-brand-prussian px-4 py-2 text-sm font-semibold text-white cursor-pointer hover:bg-sky-800"
            >
              Clear search and filters
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredUnits.map((unit) => {
            const strand = strandById.get(unit.strandId);
            const unitLessons = unit.lessonIds
              .map((lid) => lessonById.get(lid))
              .filter((l): l is NonNullable<typeof l> => Boolean(l));
            const unitObjectives = unitLessons.flatMap(
              (lesson) => lesson.objectiveIds,
            );
            const mastered = hydrated
              ? unitObjectives.filter(
                  (id) => progressState.objectives[id]?.status === 'mastered',
                ).length
              : 0;

            return (
              <article
                key={unit.id}
                className="rounded-2xl border border-slate-200 bg-white hover:border-slate-300 p-5 space-y-4 shadow-xs flex flex-col justify-between transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                      {strand?.title}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-600">
                      {unit.id}
                    </span>
                  </div>

                  <div>
                    <Link
                      to="/unit/$unitId"
                      params={{ unitId: unit.id }}
                      className="inline-flex min-h-12 items-center text-xl font-bold text-slate-950 font-display hover:text-sky-700 transition-colors"
                    >
                      {unit.title}
                    </Link>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {hydrated
                        ? `${unitLessons.length} lessons · ${mastered} of ${unitObjectives.length} objectives mastered`
                        : `${unitLessons.length} lessons · ${unitObjectives.length} objectives`}
                    </p>
                    {hydrated && (
                      <progress
                        className="study-progress mt-2 w-full"
                        aria-label={`${unit.title} mastery`}
                        value={mastered}
                        max={unitObjectives.length}
                      />
                    )}
                  </div>

                  <ul className="space-y-1 border-t border-slate-100 pt-3">
                    {unitLessons.map((lesson) => {
                      const masteredInLesson = hydrated
                        ? lesson.objectiveIds.filter(
                            (oid) =>
                              progressState.objectives[oid]?.status ===
                              'mastered',
                          ).length
                        : 0;
                      return (
                        <li
                          key={lesson.id}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <Link
                            to="/lesson/$lessonId"
                            params={{ lessonId: lesson.id }}
                            className="text-slate-800 hover:text-sky-700 font-medium flex min-h-11 min-w-0 items-center gap-2"
                          >
                            <BookOpen
                              className="w-3.5 h-3.5 text-slate-600 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="font-mono text-slate-600">
                              {lesson.id}
                            </span>
                            <span className="min-w-0 truncate sm:whitespace-normal">
                              {lesson.title}
                            </span>
                          </Link>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {hydrated && masteredInLesson > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-mono text-[10px]">
                                {masteredInLesson}/{lesson.objectiveIds.length}
                              </span>
                            )}
                            <Link
                              to="/practice/$lessonId"
                              params={{ lessonId: lesson.id }}
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 px-3 text-brand-accent font-semibold transition-colors"
                              aria-label={`Practice ${lesson.title}`}
                            >
                              <FlaskConical
                                className="w-3 h-3"
                                aria-hidden="true"
                              />
                              Practice
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <Link
                    to="/assessment/$unitId"
                    params={{ unitId: unit.id }}
                    aria-label={`Take Unit Check assessment for ${unit.title}`}
                    className="text-slate-700 hover:text-slate-950 font-medium inline-flex min-h-11 items-center gap-1"
                  >
                    <ClipboardCheck
                      className="w-3.5 h-3.5"
                      aria-hidden="true"
                    />
                    Unit Check
                  </Link>
                  <Link
                    to="/unit/$unitId"
                    params={{ unitId: unit.id }}
                    aria-label={`Open Unit ${unit.id}: ${unit.title}`}
                    className="inline-flex min-h-11 items-center gap-1 font-semibold text-sky-700 hover:underline"
                  >
                    Open Unit
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {!isSearching &&
        selectedStrand === 'all' &&
        curatedScienceTopics.length > 0 && (
          <section
            aria-label="Primary Science topic spotlight"
            className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-950 font-display">
                  Grade 1, 4, 5, 7, 8, 9, 10 &amp; 12 Science Topics
                </h2>
                <p className="text-sm text-slate-600">
                  Every Science topic here has its own game. Browse by strand,
                  or use the search bar above for any topic.
                </p>
              </div>
              <Link
                to="/games"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-sky-50 px-4 py-2 text-sm font-semibold text-slate-900"
              >
                See all games
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Science strands"
            >
              {SCIENCE_STRAND_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedScienceStrand(filter.id)}
                  aria-pressed={selectedScienceStrand === filter.id}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                    selectedScienceStrand === filter.id
                      ? 'bg-sky-700 text-white border-sky-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {curatedScienceTopics.map((topic) => (
                <Link
                  key={`${topic.board}-${topic.id}-${topic.path}`}
                  to="/games/$gameId"
                  params={{ gameId: topic.game?.id ?? '' }}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-sky-300 p-4 space-y-2 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                        {boardBadgeLabel(topic)}
                      </span>
                      {topic.strand && (
                        <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-900">
                          {SCIENCE_STRAND_LABELS[topic.strand]}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-950 font-display leading-snug">
                      {topic.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {topic.unitTitle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
                    Start topic
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
    </div>
  );
}
