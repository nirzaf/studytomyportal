import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type SyntheticEvent,
} from 'react';
import { BookOpen, Gamepad2, Headphones, ListChecks, Play } from 'lucide-react';
import { sectionAt, type LessonViewerData } from '@/lib/iprimary/viewer';
import { LearningButton, LearningCard, LearningState } from './primitives';
import { useLocalSpeech } from './local-speech';
import { ReadingBlock } from './read-blocks';
import { PlaybackSpeed, WatchPanel } from './watch-panel';
import type { LessonMode } from '@/lib/iprimary/catalogue';
import {
  progressLabels,
  recordPractice,
  validPosition,
} from '@/lib/iprimary/local-progress';
import { PractisePanel } from './practise';
import { LearningProgress } from './primitives';
import {
  crossBoardMastery,
  learningProgress,
  useLessonProgress,
} from './use-progress';
import './viewer.css';

const GamePlayer = lazy(async () => ({
  default: (await import('./games/game-player')).GamePlayer,
}));

const modes = [
  { id: 'read', title: 'Read', Icon: BookOpen },
  { id: 'watch', title: 'Watch', Icon: Play },
  { id: 'listen', title: 'Listen', Icon: Headphones },
  { id: 'practise', title: 'Practise', Icon: ListChecks },
] as const;

export function LessonViewer({
  data,
  path,
  title,
}: {
  data: LessonViewerData;
  path: string;
  title: string;
}) {
  const key = {
    lessonId: data.id,
    contentVersion: data.contentVersion,
    assessmentVersion: data.assessmentVersion,
  };
  const { ready, persistent, progress } = useLessonProgress(key, path, title, {
    board: data.board,
    gradeLevel: data.gradeLevel,
    subjectId: data.subjectId,
    strand: data.strand,
    canonicalTopicId: data.canonicalTopicId,
    objectiveCodes: data.objectiveCodes,
  });
  const [selected, setMode] = useState<LessonMode>();
  useEffect(() => {
    const follow = () => {
      if (location.hash === '#play') setMode('watch');
      if (location.hash === '#practise') setMode('practise');
    };
    follow();
    // The page's own “Play now” link changes only the hash.
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, [path]);
  const mode = selected ?? progress.mode;
  const [visited, setVisited] = useState<ReadonlySet<LessonMode>>(
    () => new Set(['read']),
  );
  const isMounted = (candidate: LessonMode) =>
    visited.has(candidate) || mode === candidate;
  const [notice, setNotice] = useState('');
  const [audioFailed, setAudioFailed] = useState(false);
  const [selectedSection, setSection] = useState<number>();
  const [audibleSection, setAudibleSection] = useState(-1);
  const [speed, setSpeed] = useState(1);
  const root = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const readButton = useRef<HTMLButtonElement>(null);
  const speech = useLocalSpeech();
  const { stop } = speech;
  const sections = data.narration.sections;
  const section =
    selectedSection ??
    Math.max(
      0,
      sections.findLastIndex(
        (item) => item.startMs <= progress.position.audioMs,
      ),
    );
  const recorded = !!data.narration.recordedAudio && !audioFailed;

  function pauseMedia(except?: HTMLMediaElement) {
    root.current
      ?.querySelectorAll<HTMLMediaElement>('audio, video')
      .forEach((entry) => {
        if (entry !== except && !entry.paused) entry.pause();
      });
  }

  function select(next: LessonMode) {
    if (next === mode) return;
    pauseMedia();
    stop();
    setNotice('');
    setVisited((seen) => new Set([...seen, mode, next]));
    setMode(next);
    learningProgress.update(key, (value) => ({ ...value, mode: next }));
  }

  useEffect(() => {
    const scope = root.current;
    const pause = () => {
      if (!document.hidden) return;
      scope
        ?.querySelectorAll<HTMLMediaElement>('audio, video')
        .forEach((entry) => entry.pause());
      stop();
    };
    document.addEventListener('visibilitychange', pause);
    return () => {
      document.removeEventListener('visibilitychange', pause);
      scope
        ?.querySelectorAll<HTMLMediaElement>('audio, video')
        .forEach((entry) => entry.pause());
    };
  }, [stop]);

  function managePlayback(event: SyntheticEvent<HTMLElement>) {
    const target = event.target;
    if (!(target instanceof HTMLMediaElement)) return;
    if (target.closest('[hidden]') || document.hidden) {
      target.pause();
      return;
    }
    stop();
    pauseMedia(target);
  }

  function savePosition(
    blockId: string | null,
    seconds: number,
    exact = false,
  ) {
    if (!ready) return;
    const time = validPosition(seconds * 1_000);
    const previous = learningProgress.readLesson(data.id);
    const before =
      blockId === null
        ? previous?.position.audioMs
        : previous && Object.hasOwn(previous.position.videoMsByBlock, blockId)
          ? previous.position.videoMsByBlock[blockId]
          : 0;
    if (Math.abs(time - (before ?? 0)) < (exact ? 125 : 1_500)) return;
    learningProgress.update(key, (value) => ({
      ...value,
      position:
        blockId === null
          ? { ...value.position, audioMs: time }
          : {
              ...value.position,
              videoMsByBlock: {
                ...value.position.videoMsByBlock,
                [blockId]: time,
              },
            },
    }));
  }

  function hearWord(word: string) {
    pauseMedia();
    setNotice('');
    speech.speak(
      word,
      0.9,
      () => {},
      () => setNotice('The on-device voice could not read this word.'),
    );
  }

  function readSection(index: number) {
    if (index >= sections.length || document.hidden) return;
    const item = sections[index];
    pauseMedia();
    setSection(index);
    setAudibleSection(index);
    savePosition(null, item.startMs / 1000, true);
    speech.speak(
      item.text,
      speed,
      () => readSection(index + 1),
      () => {
        setNotice(
          'The on-device voice could not start. You can still read the narration below.',
        );
      },
    );
  }

  function selectSection(index: number) {
    setSection(index);
    setAudibleSection(index);
    if (recorded && audio.current) {
      audio.current.currentTime = sections[index].startMs / 1000;
    } else if (speech.speaking) {
      readSection(index);
    } else {
      savePosition(null, sections[index].startMs / 1000, true);
    }
  }

  return (
    <section
      ref={root}
      className="ls-viewer-stack"
      aria-label="Lesson viewer"
      data-mode={mode}
      onPlayCapture={managePlayback}
    >
      <div
        role="group"
        aria-label="Learning modes"
        className="ls-viewer-controls ls-viewer-modes"
      >
        {modes.map(({ id, title, Icon }) => {
          // Games share the saved “watch” mode, so existing progress still loads.
          const isGame = id === 'watch' && data.games.length > 0;
          const ModeIcon = isGame ? Gamepad2 : Icon;
          return (
            <LearningButton
              key={id}
              ref={id === 'read' ? readButton : undefined}
              variant={mode === id ? 'primary' : 'secondary'}
              aria-pressed={mode === id}
              onClick={() => select(id)}
            >
              <ModeIcon size={21} aria-hidden="true" />
              {isGame ? 'Play' : title}
            </LearningButton>
          );
        })}
      </div>
      <p className="ls-viewer-status" role="status">
        {notice}
      </p>
      <div hidden={mode !== 'read'} className="ls-viewer-stack">
        <h2>Read the lesson</h2>
        {speech.speaking && (
          <LearningButton variant="secondary" onClick={stop}>
            Stop reading aloud
          </LearningButton>
        )}
        {data.reading.map((block) => (
          <ReadingBlock
            key={block.id}
            block={block}
            hear={hearWord}
            canHear={speech.available}
          />
        ))}
      </div>

      {isMounted('watch') && (
        <div hidden={mode !== 'watch'} className="ls-viewer-stack">
          <h2 className={data.games.length > 0 ? 'sr-only' : undefined}>
            {data.games.length > 0 ? 'Play the lesson' : 'Watch the lesson'}
          </h2>
          {data.games.map((block) => (
            <Suspense
              key={block.id}
              fallback={<LearningState state="loading" />}
            >
              <GamePlayer
                gameId={block.gameId}
                gradeLevel={data.gradeLevel}
                active={mode === 'watch'}
              />
            </Suspense>
          ))}
          {data.videos.map((block) => (
            <WatchPanel
              key={block.id}
              block={block}
              resumeAt={
                Object.hasOwn(progress.position.videoMsByBlock, block.id)
                  ? progress.position.videoMsByBlock[block.id] / 1_000
                  : 0
              }
              onPosition={(seconds, exact) =>
                savePosition(block.id, seconds, exact)
              }
              goToRead={() => {
                select('read');
                readButton.current?.focus();
              }}
            />
          ))}
        </div>
      )}

      {isMounted('listen') && (
        <div hidden={mode !== 'listen'} className="ls-viewer-stack">
          <h2>Listen to the lesson</h2>
          <LearningCard className="ls-viewer-stack">
            {recorded ? (
              <audio
                ref={audio}
                className="ls-media"
                src={data.narration.recordedAudio}
                controls
                preload="metadata"
                aria-label="Recorded narration"
                onRateChange={(event) =>
                  setSpeed(event.currentTarget.playbackRate)
                }
                onLoadedMetadata={(event) => {
                  const media = event.currentTarget;
                  media.playbackRate = speed;
                  const saved = progress.position.audioMs / 1000;
                  if (saved > 0 && saved < media.duration)
                    media.currentTime = saved;
                }}
                onTimeUpdate={(event) => {
                  const current = sectionAt(
                    sections,
                    event.currentTarget.currentTime,
                  );
                  setAudibleSection(current);
                  if (current !== -1) setSection(current);
                  savePosition(null, event.currentTarget.currentTime);
                }}
                onPause={(event) =>
                  savePosition(null, event.currentTarget.currentTime, true)
                }
                onSeeked={(event) =>
                  savePosition(null, event.currentTarget.currentTime, true)
                }
                onError={() => {
                  setAudioFailed(true);
                  setNotice('Recorded narration could not load.');
                }}
              />
            ) : (
              <p>
                {speech.available
                  ? 'Listen with an on-device English voice. It restarts at the current section after a pause.'
                  : 'On-device narration is not available. You can read the same words below.'}
              </p>
            )}
            <div className="ls-viewer-controls">
              {!recorded && speech.available && (
                <LearningButton
                  variant="secondary"
                  onClick={() =>
                    speech.speaking ? stop() : readSection(section)
                  }
                >
                  {speech.speaking ? 'Pause reading' : 'Play reading'}
                </LearningButton>
              )}
              {(recorded || speech.available) && (
                <>
                  <LearningButton
                    variant="secondary"
                    onClick={() => {
                      if (recorded && audio.current) {
                        selectSection(section);
                        void audio.current
                          .play()
                          .catch(() =>
                            setNotice(
                              'Use the audio player to start listening.',
                            ),
                          );
                      } else {
                        readSection(section);
                      }
                    }}
                  >
                    Replay this section
                  </LearningButton>
                  <PlaybackSpeed
                    label="Narration speed"
                    value={speed}
                    onChange={(rate) => {
                      if (audio.current) audio.current.playbackRate = rate;
                      setSpeed(rate);
                    }}
                  />
                </>
              )}
            </div>
            <h3>Narration transcript</h3>
            <ol className="ls-transcript">
              {sections.map((item, index) => (
                <li
                  key={item.id}
                  aria-current={audibleSection === index ? 'true' : undefined}
                >
                  {(recorded || speech.available) && (
                    <LearningButton
                      variant="secondary"
                      aria-pressed={section === index}
                      onClick={() => selectSection(index)}
                    >
                      Section {index + 1}
                    </LearningButton>
                  )}
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
          </LearningCard>
        </div>
      )}
      {isMounted('practise') && (
        <div hidden={mode !== 'practise'} className="ls-viewer-stack">
          <PractisePanel
            blocks={data.practice}
            checks={progress.checks}
            onResult={(question, outcome) => {
              learningProgress.update(key, (value) => {
                const next = recordPractice(
                  value,
                  data.requiredChecks,
                  question,
                  outcome,
                );
                if (data.board) {
                  crossBoardMastery.record({
                    lessonId: data.id,
                    board: data.board,
                    gradeLevel: data.gradeLevel,
                    subjectId: data.subjectId,
                    strand: data.strand,
                    canonicalTopicId: data.canonicalTopicId,
                    objectiveCodes: data.objectiveCodes,
                    state: next.state,
                  });
                }
                return next;
              });
            }}
          />
        </div>
      )}
      {ready && (
        <div className="ls-viewer-stack">
          <p>
            <strong data-tomy-avoid="">{progressLabels[progress.state]}</strong>
          </p>
          <LearningProgress
            id={`${data.id}-practice-progress`}
            label="Required practice checks"
            completed={
              data.requiredChecks.filter((id) =>
                progress.correctRequiredCheckIds.includes(id),
              ).length
            }
            total={data.requiredChecks.length}
          />
          {!persistent && (
            <p role="status">
              This browser couldn’t save progress. It will only be kept in this
              open tab.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
