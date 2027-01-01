import { createFileRoute } from '@tanstack/react-router';
import { tab } from '@/lib/progress/tab';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useGuideTask } from '@/components/guide/guide-provider';
import { loadDaily } from '@/src/server/daily.functions';
import { login, offerDaily, useProfile, sync } from '@/lib/progress/account';
import rewards from '@/lib/progress/rewards.json';
import { seo } from '@/lib/seo/metadata';
export const Route = createFileRoute('/daily')({
  loader: () => loadDaily(),
  head: () =>
    seo({
      title: 'Daily Challenge | Studytomy Practice',
      description: 'Five daily questions from the learning library.',
      path: '/daily',
      noindex: true,
    }),
  component: Daily,
});
function Daily() {
  const { day, questions } = Route.useLoaderData(),
    profile = useProfile();
  const [answers, answer] = useState<string[]>([]),
    [hint, help] = useState(false),
    [step, next] = useState(0);
  const [ready, mount] = useState(false);
  const [notice, message] = useState('');
  useEffect(() => {
    mount(true);
    if (location.hash !== '#results') return;
    try {
      const choices = JSON.parse(tab.getItem('daily:' + day) ?? 'null');
      if (
        Array.isArray(choices) &&
        choices.length === 5 &&
        questions.every((q, i) => q.options.some((o) => o.id === choices[i]))
      ) {
        answer(choices);
        next(5);
      }
    } catch {
      /* Ignore invalid recovery. */
    }
  }, [day, questions]);
  const q = questions[step],
    selected = answers[step],
    score = questions.filter((q, i) => answers[i] === q.answerId).length;
  const saved = profile.rows.some((r) => r.kind === 'daily' && r.id === day);
  // Tomy offers this question's hint when a learner seems stuck.
  const panel = useRef<HTMLDivElement>(null);
  const guideTask = useMemo(
    () =>
      q && ready
        ? {
            key: `daily:${day}:${step}`,
            kind: 'question' as const,
            audience: 'older' as const,
            action: 'Hint',
            solved: !!selected && selected === q.answerId,
            wrongStreak: selected && selected !== q.answerId ? 1 : 0,
            support: {
              daily: true,
              note:
                selected && selected !== q.answerId
                  ? 'Compare the explanation with your choice. Which detail changed your mind?'
                  : 'Take one question at a time. Try recalling the main idea before opening the hint.',
            },
            afterMistake: false,
            clues: !selected && q.hint ? [q.hint] : [],
            cluesShown: hint ? 1 : 0,
            showClue: () => help(true),
            anchor: panel,
          }
        : null,
    [q, ready, day, step, selected, hint],
  );
  useGuideTask(guideTask);
  return (
    <div className="play-page max-w-3xl">
      <div className="play-panel" ref={panel}>
        <span className="eyebrow">DAILY CHALLENGE · {day} UTC</span>
        {q ? (
          <>
            <h1>{q.topic}</h1>
            <p>
              Question {step + 1} of 5 · ★ {score * rewards.guided} session XP
            </p>
            <progress
              aria-label="Daily challenge progress"
              max="5"
              value={step + 1}
              className="w-full my-4"
            />
            <h2>{q.prompt}</h2>
            <div className="play-actions">
              {q.options.map((o) => (
                <button
                  key={o.id}
                  disabled={!ready || !!selected}
                  aria-pressed={selected === o.id}
                  onClick={() => answer([...answers, o.id])}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {selected ? (
              <div role="status">
                <strong>
                  {selected === q.answerId
                    ? 'Correct! +5 XP'
                    : 'Good try. Here’s how to solve it.'}
                </strong>
                <p>{q.workedSolution}</p>
                <button
                  className="play-primary mt-5"
                  onClick={() => {
                    help(false);
                    if (step === 4) {
                      tab.setItem('daily:' + day, JSON.stringify(answers));
                      history.replaceState(history.state, '', '/daily#results');
                    }
                    next(step + 1);
                  }}
                >
                  {step === 4 ? 'See results' : 'Next question'}
                </button>
              </div>
            ) : (
              <div className="play-actions">
                <button disabled={!ready} onClick={() => help(true)}>
                  Hint
                </button>
                {hint && <p>{q.hint}</p>}
              </div>
            )}
          </>
        ) : (
          <>
            <h1>Great work! {score} out of 5</h1>
            <h2>
              ★ {score * rewards.guided + rewards.complete + rewards.daily}{' '}
              session XP
            </h2>
            <p>
              Daily explorer · Includes a set bonus and daily bonus. Online XP
              counts each question and set once.
            </p>
            {questions.map((q, i) => (
              <details key={i}>
                <summary>
                  {q.answerId === answers[i] ? 'Solved' : 'Review'} · {q.prompt}
                </summary>
                <p>{q.workedSolution}</p>
              </details>
            ))}
            <div className="play-actions">
              {saved ? (
                <a href="/progress">Result saved · My progress</a>
              ) : (
                <button
                  disabled={profile.busy}
                  onClick={() => {
                    if (profile.account)
                      void sync('daily', [
                        {
                          kind: 'daily',
                          id: day,
                          data: { day, choices: answers },
                        },
                      ]);
                    else if (offerDaily(day, answers)) location.assign(login);
                    else
                      message(
                        'This tab cannot hold your result during sign-in. You can still review it here.',
                      );
                  }}
                >
                  {profile.account
                    ? 'Save this result'
                    : 'Sign in & Save Progress'}
                </button>
              )}
              <a
                href="/daily"
                onClick={(e) => {
                  e.preventDefault();
                  history.replaceState(history.state, '', '/daily');
                  answer([]);
                  next(0);
                  help(false);
                  message('');
                }}
              >
                Practise again
              </a>
              <a href="/">Continue without signing in</a>
            </div>
            <p role="status">{profile.error ?? notice}</p>
          </>
        )}
        <a href="/" className="play-link">
          Exit
        </a>
      </div>
    </div>
  );
}
