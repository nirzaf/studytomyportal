import { useIdleTime } from '@studytomy/tomy/clearance';
import { useRouterState } from '@tanstack/react-router';
import {
  Suspense,
  createContext,
  lazy,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  GUIDE_TIMING,
  coach,
  startCoach,
  type CoachState,
  type Prompt,
  type TaskView,
} from '@studytomy/tomy/coach';
import {
  buttonLabels,
  clueTitle,
  greetLine,
  createDialogue,
  type ActivityKind,
  type Audience,
} from '@/lib/guide/copy';
import {
  defaultPrefs,
  loadPrefs,
  storePrefs,
  type GuidePrefs,
} from '@studytomy/tomy/prefs';

/** What an activity tells the guide about the task on screen. */
export interface GuideTask {
  readonly support?: import('@/lib/guide/advice').Support;
  /** Changes whenever the learner moves to a new task. */
  readonly key: string;
  readonly kind: ActivityKind;
  readonly audience: Audience;
  readonly gradeLevel?: number;
  /** The button that tests or checks an idea. */
  readonly action: string;
  readonly solved: boolean;
  readonly wrongStreak: number;
  readonly afterMistake: boolean;
  /** The activity's own clues, gentlest first. Never the answer. */
  readonly clues: readonly string[];
  readonly cluesShown: number;
  /** Records that the next clue was shown, as the activity's Hint does. */
  readonly showClue: () => void;
  /** What Tomy points at when it helps. */
  readonly anchor?: RefObject<HTMLElement | null>;
}

export type MessageKind =
  'greet' | 'nudge' | 'offer-clue' | 'clue' | 'no-clues' | 'praise' | 'help';

export interface GuideMessage {
  readonly id: number;
  readonly kind: MessageKind;
  readonly title?: string;
  readonly text: string;
  /** Offer the next clue with a button. */
  readonly offerClue: boolean;
  readonly clueLabel: string;
  /** True when the learner tapped Tomy, rather than Tomy speaking up. */
  readonly asked: boolean;
  readonly taskKey: string | null;
  /** Point at the activity while saying this. */
  readonly anchored: boolean;
  readonly audience: Audience;
  readonly at: number;
}

export interface GuideDockProps {
  readonly task: GuideTask | null;
  readonly message: GuideMessage | null;
  /** Counts up each time a task is solved, to play a cheer. */
  readonly cheers: number;
  readonly idleMs: number;
  readonly prefs: GuidePrefs;
  /** The page's path, so Tomy can start each page afresh. */
  readonly page: string;
  readonly dockRef: RefObject<HTMLElement | null>;
  readonly onTap: () => void;
  readonly onClose: () => void;
  readonly onClue: () => void;
  readonly onPrefs: (prefs: GuidePrefs) => void;
}

interface GuideApi {
  register(owner: string, task: GuideTask): void;
  release(owner: string): void;
}

const ApiContext = createContext<GuideApi | null>(null);

/** Tells Tomy about the task on screen; pass null when there is none. */
export function useGuideTask(task: GuideTask | null) {
  const api = useContext(ApiContext);
  const owner = useId();
  useEffect(() => {
    if (!api) return;
    if (task) api.register(owner, task);
    else api.release(owner);
  }, [api, owner, task]);
  useEffect(() => () => api?.release(owner), [api, owner]);
}

const GuideDock = lazy(() => import('./guide-dock'));
/** Screens where a full voice panel would cover the task or the picture. */
const PHONE = '(max-width: 1023px)';
const GREETED_KEY = 'studytomy:guide-greeted';

function viewOf(task: GuideTask | null): TaskView | null {
  return (
    task && {
      key: task.key,
      solved: task.solved,
      wrongStreak: task.wrongStreak,
      cluesLeft: Math.max(0, task.clues.length - task.cluesShown),
    }
  );
}

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLInputElement &&
      !['button', 'submit', 'reset', 'checkbox', 'radio'].includes(target.type))
  );
}

export function GuideProvider({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const restricted = /^\/assessment(?:\/|$)/i.test(path);
  const [dialogue] = useState(createDialogue);
  const tasks = useRef(new Map<string, GuideTask>());
  const [task, setTask] = useState<GuideTask | null>(null);
  const [message, setMessage] = useState<GuideMessage | null>(null);
  const [cheers, setCheers] = useState(0);
  const [prefs, setPrefs] = useState<GuidePrefs>(defaultPrefs);
  const [mounted, setMounted] = useState(false);
  const coachState = useRef<CoachState>(startCoach(0));
  const taskRef = useRef<GuideTask | null>(null);
  const messageRef = useRef<GuideMessage | null>(null);
  const prefsRef = useRef(prefs);
  const dockRef = useRef<HTMLElement>(null);
  const busy = useRef({ pointers: new Set<number>(), until: 0 });
  const nextId = useRef(1);
  taskRef.current = task;
  messageRef.current = message;
  prefsRef.current = prefs;

  const api = useMemo<GuideApi>(() => {
    const refresh = () => {
      let current: GuideTask | null = null;
      for (const value of tasks.current.values()) current = value;
      setTask(current);
    };
    return {
      register(owner, next) {
        if (tasks.current.get(owner) === next) return;
        tasks.current.set(owner, next);
        refresh();
      },
      release(owner) {
        if (tasks.current.delete(owner)) refresh();
      },
    };
  }, []);

  const say = useCallback(
    (
      kind: MessageKind,
      text: string,
      extra: Partial<Pick<GuideMessage, 'title' | 'offerClue' | 'asked'>> = {},
    ) => {
      const current = taskRef.current;
      const audience = current?.audience ?? 'older';
      const labels = buttonLabels(audience);
      setMessage({
        id: nextId.current++,
        kind,
        text,
        title: extra.title,
        offerClue: extra.offerClue ?? false,
        clueLabel:
          current && current.cluesShown > 0 ? labels.nextClue : labels.showClue,
        asked: extra.asked ?? false,
        taskKey: current?.key ?? null,
        anchored: !!current?.anchor && kind !== 'praise' && kind !== 'greet',
        audience,
        at: Date.now(),
      });
    },
    [],
  );

  const speakFor = useCallback(
    (prompt: Prompt, current: GuideTask) => {
      const left = current.clues.length - current.cluesShown;
      if (prompt === 'praise') {
        setCheers((n) => n + 1);
        // The full voice panel covers a phone's answer and explanation.
        // Keep the celebration here. Tapping Tomy still opens spoken praise.
        if (current.kind === 'game' && window.matchMedia(PHONE).matches) {
          setMessage(null);
          return;
        }
        if (
          !prefsRef.current.quiet &&
          !prefsRef.current.hidden &&
          !document.hidden
        )
          say('praise', dialogue.praise(current));
        return;
      }
      if (prompt === 'nudge')
        return say('nudge', dialogue.nudge(current), { offerClue: left > 0 });
      say('offer-clue', dialogue.offer(current), { offerClue: true });
    },
    [say, dialogue],
  );

  // Hydrate with the saved settings before the lazy dock first appears.
  useEffect(() => {
    setPrefs(loadPrefs(safeStorage('localStorage')));
    setMounted(true);
  }, []);

  useEffect(() => {
    setMessage(null);
  }, [path]);

  // Each change to the task goes through the rules.
  useEffect(() => {
    const result = coach(coachState.current, {
      type: 'task',
      task: viewOf(task),
      at: Date.now(),
    });
    coachState.current = result.state;
    const shown = messageRef.current;
    if (shown && shown.taskKey !== (task?.key ?? null)) setMessage(null);
    if (result.prompt && task) speakFor(result.prompt, task);
  }, [task, speakFor]);

  // A full voice panel can cover the game when a tablet rotates or a
  // window narrows. Leave requested help and stuck-learner prompts open.
  const inGame = task?.kind === 'game';
  useEffect(() => {
    if (
      !inGame ||
      message?.asked ||
      (message?.kind !== 'greet' && message?.kind !== 'praise')
    )
      return;
    const phone = window.matchMedia(PHONE);
    const clear = () => {
      if (phone.matches)
        setMessage((shown) => (shown === message ? null : shown));
    };
    clear();
    phone.addEventListener('change', clear);
    return () => phone.removeEventListener('change', clear);
  }, [inGame, message]);

  // The first activity of a visit gets a short hello. A game has its own
  // character, story and Hint button, so the panel does not open over it.
  const taskKind = task ? task.audience : null;
  useEffect(() => {
    if (
      !taskKind ||
      inGame ||
      prefs.quiet ||
      prefs.hidden ||
      !mounted ||
      restricted ||
      taskRef.current?.solved ||
      messageRef.current
    )
      return;
    const storage = safeStorage('sessionStorage');
    try {
      if (storage?.getItem(GREETED_KEY)) return;
      storage?.setItem(GREETED_KEY, '1');
    } catch {
      return;
    }
    say('greet', greetLine(taskKind));
  }, [taskKind, inGame, prefs.quiet, prefs.hidden, mounted, restricted, say]);

  // Notices activity, so Tomy waits while the learner is working.
  const idleMs = useIdleTime((event) => {
    const now = Date.now();
    coachState.current = coach(coachState.current, {
      type: 'interact',
      at: now,
    }).state;
    const { pointers } = busy.current;
    if (event instanceof PointerEvent) {
      if (event.type === 'pointerdown') pointers.add(event.pointerId);
      else {
        pointers.delete(event.pointerId);
        busy.current.until = now + GUIDE_TIMING.busyGraceMs;
      }
    } else if (event.type === 'blur' || event.type === 'visibilitychange') {
      pointers.clear();
      busy.current.until = now + GUIDE_TIMING.busyGraceMs;
    } else if (event.type === 'scroll')
      busy.current.until = now + GUIDE_TIMING.busyGraceMs;
    if (
      (event.type === 'keydown' || event.type === 'input') &&
      isTyping(event.target)
    )
      busy.current.until = now + GUIDE_TIMING.busyGraceMs;
    // Unasked messages make way once the learner gets going again.
    const shown = messageRef.current;
    if (
      shown &&
      !shown.asked &&
      shown.kind !== 'praise' &&
      now - shown.at > 2_000 &&
      event.type === 'pointerdown' &&
      !dockRef.current?.contains(event.target as Node)
    )
      setMessage(null);
  });

  // Checks once a second whether a learner might be stuck.
  const active =
    !restricted &&
    !!task &&
    !task.solved &&
    !prefs.hidden &&
    !prefs.quiet &&
    !(task.support?.daily && task.wrongStreak);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      const current = taskRef.current;
      if (document.hidden || !current) return;
      const now = Date.now();
      const result = coach(coachState.current, {
        type: 'tick',
        at: now,
        task: viewOf(current),
        busy: busy.current.pointers.size > 0 || now < busy.current.until,
        quiet: prefsRef.current.quiet || !!messageRef.current,
      });
      coachState.current = result.state;
      if (result.prompt) speakFor(result.prompt, current);
    }, 1_000);
    return () => window.clearInterval(timer);
  }, [active, speakFor]);

  const onClose = useCallback(() => {
    const shown = messageRef.current;
    // Closing a nudge or an offer means "not now"; a hello or a cheer doesn't.
    if (
      shown &&
      !shown.asked &&
      (shown.kind === 'nudge' || shown.kind === 'offer-clue')
    )
      coachState.current = coach(coachState.current, {
        type: 'dismiss',
        at: Date.now(),
      }).state;
    setMessage(null);
  }, []);

  const onTap = useCallback(() => {
    if (messageRef.current) return onClose();
    const current = taskRef.current;
    if (!current) return say('help', dialogue.help(), { asked: true });
    const left = current.clues.length - current.cluesShown;
    if (current.solved)
      return say('praise', dialogue.praise(current), {
        asked: true,
      });
    if (left > 0)
      return say(
        current.cluesShown > 0 ? 'offer-clue' : 'nudge',
        current.cluesShown > 0
          ? dialogue.offer(current)
          : dialogue.nudge(current),
        { offerClue: true, asked: true },
      );
    // On a return visit replay the learner’s own last clue. Never spend
    // another hint, advance a task or reveal a worked solution on a tap.
    const last = current.clues[current.cluesShown - 1];
    if (last)
      return say('clue', last, {
        title: clueTitle(
          current.audience,
          current.cluesShown,
          current.clues.length,
        ),
        asked: true,
      });
    say('no-clues', dialogue.noClues(current), {
      asked: true,
    });
  }, [onClose, say, dialogue]);

  const onClue = useCallback(() => {
    const current = taskRef.current;
    if (
      !current ||
      current.solved ||
      current.key !== messageRef.current?.taskKey ||
      !messageRef.current.offerClue ||
      current.cluesShown >= current.clues.length
    )
      return;
    const number = current.cluesShown + 1;
    const text = current.clues[current.cluesShown];
    current.showClue();
    // The activity re-renders with one more clue shown.
    taskRef.current = { ...current, cluesShown: number };
    say('clue', text, {
      title: clueTitle(current.audience, number, current.clues.length),
      offerClue: number < current.clues.length,
      asked: true,
    });
  }, [say]);

  const onPrefs = useCallback((next: GuidePrefs) => {
    setPrefs(next);
    storePrefs(safeStorage('localStorage'), next);
    if (next.hidden || (next.quiet && !messageRef.current?.asked))
      setMessage(null);
  }, []);

  return (
    <ApiContext.Provider value={api}>
      {children}
      {mounted && !restricted && (
        <Suspense fallback={null}>
          <GuideDock
            task={task}
            message={message}
            cheers={cheers}
            idleMs={idleMs}
            prefs={prefs}
            page={path}
            dockRef={dockRef}
            onTap={onTap}
            onClose={onClose}
            onClue={onClue}
            onPrefs={onPrefs}
          />
        </Suspense>
      )}
    </ApiContext.Provider>
  );
}

function safeStorage(kind: 'localStorage' | 'sessionStorage') {
  try {
    return window[kind];
  } catch {
    return undefined;
  }
}
