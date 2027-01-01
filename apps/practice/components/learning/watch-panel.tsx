import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { StoryboardScene } from '@/lib/iprimary/schema';
import { rewindTen, sectionAt, type VideoBlock } from '@/lib/iprimary/viewer';
import { useLocalSpeech } from './local-speech';
import {
  LearningButton,
  LearningCard,
  LearningCallout,
  LearningState,
} from './primitives';

export function PlaybackSpeed({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (speed: number) => void;
}) {
  return (
    <label className="ls-speed">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      >
        <option value={0.75}>0.75×</option>
        <option value={1}>1×</option>
        <option value={1.25}>1.25×</option>
        <option value={1.5}>1.5×</option>
      </select>
    </label>
  );
}

function timeLabel(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function StoryboardSceneSvg({
  scene,
  index,
  total,
}: {
  scene: StoryboardScene;
  index: number;
  total: number;
}) {
  const kind = scene.visualKind.toLowerCase();
  return (
    <svg
      viewBox="0 0 640 260"
      className="ls-storyboard-svg"
      role="img"
      aria-label={`${scene.title} visual scene`}
    >
      <rect width="640" height="260" rx="14" fill="#f8fafc" stroke="#cbd5e1" />
      <rect x="0" y="0" width="640" height="40" rx="14" fill="#0f172a" />
      <rect x="0" y="24" width="640" height="16" fill="#0f172a" />
      <text
        x="20"
        y="25"
        fill="#f8fafc"
        fontSize="14"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        Scene {index + 1} of {total}: {scene.title}
      </text>

      {kind.includes('particle') || kind.includes('state') ? (
        <g transform="translate(80, 62)">
          <rect
            x="0"
            y="0"
            width="130"
            height="140"
            rx="10"
            fill="#e0f2fe"
            stroke="#0284c7"
            strokeWidth="2"
          />
          <text
            x="65"
            y="128"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#0c4a6e"
          >
            Solid
          </text>
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <circle
                key={`s-${r}-${c}`}
                cx={38 + c * 27}
                cy={32 + r * 27}
                r="10"
                fill="#0284c7"
              />
            )),
          )}
          <rect
            x="175"
            y="0"
            width="130"
            height="140"
            rx="10"
            fill="#fef3c7"
            stroke="#d97706"
            strokeWidth="2"
          />
          <text
            x="240"
            y="128"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#78350f"
          >
            Liquid
          </text>
          {[
            [205, 65],
            [232, 74],
            [260, 66],
            [282, 82],
            [215, 95],
            [248, 98],
            [274, 102],
          ].map(([cx, cy], idx) => (
            <circle key={`l-${idx}`} cx={cx} cy={cy} r="10" fill="#d97706" />
          ))}
          <rect
            x="350"
            y="0"
            width="130"
            height="140"
            rx="10"
            fill="#ede9fe"
            stroke="#7c3aed"
            strokeWidth="2"
          />
          <text
            x="415"
            y="128"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#4c1d95"
          >
            Gas
          </text>
          {[
            [380, 28],
            [450, 36],
            [412, 62],
            [374, 88],
            [454, 94],
          ].map(([cx, cy], idx) => (
            <circle key={`g-${idx}`} cx={cx} cy={cy} r="9" fill="#7c3aed" />
          ))}
        </g>
      ) : kind.includes('circuit') || kind.includes('electric') ? (
        <g transform="translate(120, 66)">
          <rect
            x="20"
            y="20"
            width="360"
            height="130"
            rx="16"
            fill="none"
            stroke="#0f172a"
            strokeWidth="4"
          />
          <rect x="6" y="60" width="28" height="44" rx="4" fill="#0284c7" />
          <text
            x="20"
            y="87"
            textAnchor="middle"
            fill="#fff"
            fontSize="12"
            fontWeight="700"
          >
            Cell
          </text>
          <circle
            cx="200"
            cy="20"
            r="22"
            fill="#fde047"
            stroke="#ca8a04"
            strokeWidth="3"
          />
          <text
            x="200"
            y="25"
            textAnchor="middle"
            fill="#713f12"
            fontSize="12"
            fontWeight="700"
          >
            Lamp
          </text>
          <rect
            x="160"
            y="136"
            width="80"
            height="28"
            rx="6"
            fill="#e2e8f0"
            stroke="#475569"
            strokeWidth="2"
          />
          <text
            x="200"
            y="155"
            textAnchor="middle"
            fill="#0f172a"
            fontSize="12"
            fontWeight="700"
          >
            Switch
          </text>
        </g>
      ) : kind.includes('force') || kind.includes('friction') ? (
        <g transform="translate(100, 72)">
          <line
            x1="20"
            y1="130"
            x2="420"
            y2="130"
            stroke="#475569"
            strokeWidth="4"
          />
          <rect
            x="170"
            y="68"
            width="100"
            height="60"
            rx="8"
            fill="#fed7aa"
            stroke="#c2410c"
            strokeWidth="3"
          />
          <text
            x="220"
            y="103"
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="#7c2d12"
          >
            Object
          </text>
          <line
            x1="276"
            y1="98"
            x2="365"
            y2="98"
            stroke="#0284c7"
            strokeWidth="5"
          />
          <polygon points="365,88 385,98 365,108" fill="#0284c7" />
          <text
            x="330"
            y="84"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#0369a1"
          >
            Push / Motion
          </text>
          <line
            x1="164"
            y1="98"
            x2="80"
            y2="98"
            stroke="#dc2626"
            strokeWidth="5"
          />
          <polygon points="80,88 60,98 80,108" fill="#dc2626" />
          <text
            x="115"
            y="84"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#b91c1c"
          >
            Friction
          </text>
        </g>
      ) : kind.includes('earth') ||
        kind.includes('orbit') ||
        kind.includes('space') ? (
        <g transform="translate(80, 62)">
          <circle cx="110" cy="80" r="44" fill="#fbbf24" stroke="#d97706" />
          <text
            x="110"
            y="85"
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="#78350f"
          >
            Sun
          </text>
          <ellipse
            cx="260"
            cy="80"
            rx="190"
            ry="66"
            fill="none"
            stroke="#94a3b8"
            strokeDasharray="6 6"
            strokeWidth="2"
          />
          <circle cx="380" cy="80" r="24" fill="#38bdf8" stroke="#0369a1" />
          <text
            x="380"
            y="85"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#0c4a6e"
          >
            Earth
          </text>
          <circle cx="430" cy="52" r="9" fill="#cbd5e1" stroke="#475569" />
          <text x="456" y="56" fontSize="11" fontWeight="700" fill="#334155">
            Moon
          </text>
        </g>
      ) : kind.includes('food') || kind.includes('web') ? (
        <g transform="translate(60, 74)">
          {[
            { x: 0, label: 'Sun', bg: '#fef08a', fg: '#713f12' },
            { x: 140, label: 'Producer', bg: '#bbf7d0', fg: '#14532d' },
            { x: 280, label: 'Herbivore', bg: '#bae6fd', fg: '#0c4a6e' },
            { x: 420, label: 'Predator', bg: '#fecaca', fg: '#7f1d1d' },
          ].map((node, idx) => (
            <g key={node.label}>
              <rect
                x={node.x}
                y="24"
                width="104"
                height="52"
                rx="10"
                fill={node.bg}
                stroke="#475569"
                strokeWidth="2"
              />
              <text
                x={node.x + 52}
                y="55"
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={node.fg}
              >
                {node.label}
              </text>
              {idx < 3 && (
                <>
                  <line
                    x1={node.x + 106}
                    y1="50"
                    x2={node.x + 132}
                    y2="50"
                    stroke="#0f172a"
                    strokeWidth="3"
                  />
                  <polygon
                    points={`${node.x + 130},43 ${node.x + 140},50 ${node.x + 130},57`}
                    fill="#0f172a"
                  />
                </>
              )}
            </g>
          ))}
        </g>
      ) : kind.includes('sound') || kind.includes('wave') ? (
        <g transform="translate(70, 70)">
          <rect x="10" y="30" width="28" height="80" rx="6" fill="#0284c7" />
          <path
            d="M 60 70 Q 95 20, 130 70 T 200 70 T 270 70 T 340 70 T 410 70 T 480 70"
            fill="none"
            stroke="#0f172a"
            strokeWidth="4"
          />
          <text
            x="260"
            y="140"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#334155"
          >
            Vibrations travel as sound waves
          </text>
        </g>
      ) : kind.includes('light') || kind.includes('ray') ? (
        <g transform="translate(80, 68)">
          <circle cx="40" cy="40" r="22" fill="#fde047" stroke="#ca8a04" />
          <line
            x1="64"
            y1="44"
            x2="240"
            y2="110"
            stroke="#eab308"
            strokeWidth="4"
          />
          <line
            x1="240"
            y1="110"
            x2="410"
            y2="44"
            stroke="#eab308"
            strokeWidth="4"
          />
          <line
            x1="180"
            y1="114"
            x2="300"
            y2="114"
            stroke="#0284c7"
            strokeWidth="6"
          />
          <text
            x="240"
            y="138"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#0369a1"
          >
            Reflective surface
          </text>
        </g>
      ) : (
        <g transform="translate(40, 64)">
          <rect
            x="0"
            y="0"
            width="560"
            height="148"
            rx="12"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
          <text
            x="280"
            y="62"
            textAnchor="middle"
            fontSize="18"
            fontWeight="700"
            fill="#0f172a"
          >
            {scene.title}
          </text>
          <text x="280" y="95" textAnchor="middle" fontSize="13" fill="#475569">
            {scene.visualCaption ?? scene.visualKind}
          </text>
        </g>
      )}

      <text
        x="320"
        y="242"
        textAnchor="middle"
        fontSize="12"
        fill="#475569"
        fontFamily="system-ui, sans-serif"
      >
        {scene.visualCaption ??
          `${timeLabel(scene.startMs)} – ${timeLabel(scene.endMs)}`}
      </text>
    </svg>
  );
}

function StoryboardPlayer({
  block,
  resumeAt,
  onPosition,
}: {
  block: VideoBlock;
  resumeAt: number;
  onPosition: (seconds: number, exact?: boolean) => void;
}) {
  const scenes = useMemo(
    () => (block.source.kind === 'storyboard' ? block.source.scenes : []),
    [block.source],
  );
  const initialIndex = Math.max(
    0,
    scenes.findLastIndex((scene) => scene.startMs <= resumeAt * 1000),
  );
  const [sceneIndex, setSceneIndex] = useState(initialIndex);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [captionsVisible, setCaptionsVisible] = useState(true);
  const [checkpointAnswers, setCheckpointAnswers] = useState<
    Record<string, string>
  >({});
  const speech = useLocalSpeech();
  const { stop } = speech;
  const heading = useId();
  const scene = scenes[sceneIndex] ?? scenes[0];

  const checkpoint = scene?.checkpoint;
  const selectedCheckpoint =
    scene && Object.hasOwn(checkpointAnswers, scene.id)
      ? checkpointAnswers[scene.id]
      : undefined;
  const checkpointBlocked = Boolean(checkpoint && !selectedCheckpoint);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  useEffect(() => {
    if (!playing || !scene || checkpointBlocked) return;
    const durationMs = Math.max(2_000, scene.endMs - scene.startMs) / speed;
    if (speech.available) {
      speech.speak(
        scene.caption,
        speed,
        () => {
          if (sceneIndex < scenes.length - 1) {
            const nextIndex = sceneIndex + 1;
            setSceneIndex(nextIndex);
            onPosition(scenes[nextIndex].startMs / 1000, true);
          } else {
            setPlaying(false);
          }
        },
        () => {
          // Fall back silently to timed scene advancement when speech cannot start
        },
      );
      return () => {
        speech.stop();
      };
    }

    const timer = window.setTimeout(() => {
      if (sceneIndex < scenes.length - 1) {
        const nextIndex = sceneIndex + 1;
        setSceneIndex(nextIndex);
        onPosition(scenes[nextIndex].startMs / 1000, true);
      } else {
        setPlaying(false);
      }
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [
    playing,
    sceneIndex,
    speed,
    checkpointBlocked,
    scene,
    scenes,
    speech,
    onPosition,
  ]);

  if (!scene) return null;

  function goToScene(nextIndex: number) {
    const clamped = Math.max(0, Math.min(scenes.length - 1, nextIndex));
    stop();
    setSceneIndex(clamped);
    onPosition(scenes[clamped].startMs / 1000, true);
  }

  return (
    <LearningCard className="ls-viewer-stack">
      <h3 id={heading}>{block.title}</h3>
      <StoryboardSceneSvg
        scene={scene}
        index={sceneIndex}
        total={scenes.length}
      />

      {captionsVisible && (
        <p
          className="ls-storyboard-caption"
          role="region"
          aria-label="Captions"
        >
          {scene.caption}
        </p>
      )}

      {checkpoint && (
        <div
          className="ls-storyboard-checkpoint"
          role="region"
          aria-label="Prediction checkpoint"
        >
          <p>
            <strong>Predict what happens next:</strong> {checkpoint.prompt}
          </p>
          <div className="ls-viewer-controls">
            {checkpoint.options.map((opt) => (
              <LearningButton
                key={opt.id}
                variant={
                  selectedCheckpoint === opt.id ? 'primary' : 'secondary'
                }
                aria-pressed={selectedCheckpoint === opt.id}
                onClick={() =>
                  setCheckpointAnswers((prev) => ({
                    ...prev,
                    [scene.id]: opt.id,
                  }))
                }
              >
                {opt.label}
              </LearningButton>
            ))}
          </div>
          {selectedCheckpoint && (
            <LearningCallout
              announce
              tone={
                selectedCheckpoint === checkpoint.answerId
                  ? 'success'
                  : 'attention'
              }
              title={
                selectedCheckpoint === checkpoint.answerId
                  ? 'Good prediction!'
                  : 'Compare with the evidence'
              }
            >
              {checkpoint.explanation}
            </LearningCallout>
          )}
        </div>
      )}

      <div className="ls-viewer-controls">
        <LearningButton
          disabled={checkpointBlocked}
          onClick={() => {
            if (playing) {
              stop();
              setPlaying(false);
            } else {
              setPlaying(true);
            }
          }}
        >
          {playing ? 'Pause lesson' : 'Play lesson'}
        </LearningButton>
        <LearningButton
          variant="secondary"
          disabled={sceneIndex === 0}
          onClick={() => goToScene(sceneIndex - 1)}
        >
          Previous scene
        </LearningButton>
        <LearningButton
          variant="secondary"
          disabled={sceneIndex >= scenes.length - 1 || checkpointBlocked}
          onClick={() => goToScene(sceneIndex + 1)}
        >
          Next scene
        </LearningButton>
        <LearningButton
          variant="secondary"
          aria-pressed={captionsVisible}
          onClick={() => setCaptionsVisible((v) => !v)}
        >
          Captions
        </LearningButton>
        <PlaybackSpeed label="Lesson speed" value={speed} onChange={setSpeed} />
      </div>

      <details>
        <summary>Storyboard scenes ({scenes.length})</summary>
        <ol className="ls-transcript">
          {scenes.map((item, idx) => (
            <li
              key={item.id}
              aria-current={idx === sceneIndex ? 'true' : undefined}
            >
              <LearningButton
                variant="secondary"
                aria-pressed={idx === sceneIndex}
                onClick={() => goToScene(idx)}
              >
                {timeLabel(item.startMs)}
              </LearningButton>
              <span>
                <strong>{item.title}:</strong> {item.caption}
              </span>
            </li>
          ))}
        </ol>
      </details>
    </LearningCard>
  );
}

export function WatchPanel({
  block,
  goToRead,
  resumeAt,
  onPosition,
}: {
  block: VideoBlock;
  goToRead: () => void;
  resumeAt: number;
  onPosition: (seconds: number, exact?: boolean) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const heading = useId();
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [controlNotice, setControlNotice] = useState('');
  const [captions, setCaptions] = useState(false);
  const [captionFailed, setCaptionFailed] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [time, setTime] = useState(0);
  const active = sectionAt(block.transcript, time);

  useEffect(() => {
    const tracks = video.current?.textTracks;
    if (!tracks) return;
    const refresh = () => setCaptions(tracks[0]?.mode === 'showing');
    tracks.addEventListener('change', refresh);
    return () => tracks.removeEventListener('change', refresh);
  }, []);

  if (block.source.kind === 'storyboard') {
    return (
      <StoryboardPlayer
        block={block}
        resumeAt={resumeAt}
        onPosition={onPosition}
      />
    );
  }

  function seek(seconds: number) {
    if (ready && video.current) video.current.currentTime = seconds;
  }

  return (
    <LearningCard className="ls-viewer-stack">
      <h3 id={heading}>{block.title}</h3>
      {block.source.kind === 'placeholder' && (
        <LearningCallout title="Placeholder video">
          {block.source.label}
        </LearningCallout>
      )}
      {block.source.src && (
        <>
          <video
            ref={video}
            className="ls-media"
            aria-labelledby={heading}
            src={block.source.src}
            poster={block.poster}
            controls
            playsInline
            preload="metadata"
            onLoadedMetadata={(event) => {
              const media = event.currentTarget;
              if (resumeAt > 0 && resumeAt < media.duration)
                media.currentTime = resumeAt;
              setReady(true);
            }}
            onPlay={() => setPlaying(true)}
            onPause={(event) => {
              setPlaying(false);
              onPosition(event.currentTarget.currentTime, true);
            }}
            onEnded={() => setPlaying(false)}
            onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
            onRateChange={(event) => setSpeed(event.currentTarget.playbackRate)}
            onTimeUpdate={(event) => {
              setTime(event.currentTarget.currentTime);
              onPosition(event.currentTarget.currentTime);
            }}
            onSeeked={(event) =>
              onPosition(event.currentTarget.currentTime, true)
            }
            onError={() => setMediaFailed(true)}
            hidden={mediaFailed}
          >
            {block.captionTrack && (
              <track
                kind="captions"
                label="English"
                srcLang="en-GB"
                src={block.captionTrack}
                onError={() => setCaptionFailed(true)}
              />
            )}
          </video>
          {!mediaFailed && (
            <div className="ls-viewer-controls">
              <LearningButton
                disabled={!ready}
                onClick={() => {
                  const media = video.current;
                  if (!media) return;
                  setControlNotice('');
                  if (!media.paused) media.pause();
                  else
                    void media
                      .play()
                      .catch(() =>
                        setControlNotice(
                          'Use the video player to start watching.',
                        ),
                      );
                }}
              >
                {playing ? 'Pause video' : 'Play video'}
              </LearningButton>
              <LearningButton
                variant="secondary"
                disabled={!ready}
                onClick={() => seek(rewindTen(video.current?.currentTime ?? 0))}
              >
                Back 10 seconds
              </LearningButton>
              <LearningButton
                variant="secondary"
                disabled={!ready || captionFailed}
                aria-pressed={captions}
                onClick={() => {
                  const track = video.current?.textTracks[0];
                  if (!track) return;
                  track.mode =
                    track.mode === 'showing' ? 'disabled' : 'showing';
                  setCaptions(track.mode === 'showing');
                }}
              >
                Captions
              </LearningButton>
              <LearningButton
                variant="secondary"
                aria-pressed={muted}
                onClick={() => {
                  if (video.current) video.current.muted = !video.current.muted;
                }}
              >
                Mute video
              </LearningButton>
              <LearningButton
                variant="secondary"
                onClick={() => {
                  const media = video.current;
                  if (!media) return;
                  setControlNotice('');
                  if (document.fullscreenElement) {
                    void document
                      .exitFullscreen()
                      .catch(() =>
                        setControlNotice('Could not exit full screen.'),
                      );
                    return;
                  }
                  if (document.fullscreenEnabled && media.requestFullscreen) {
                    void media
                      .requestFullscreen()
                      .catch(() =>
                        setControlNotice(
                          'Full screen is not available. Try the video player controls.',
                        ),
                      );
                    return;
                  }
                  if (
                    'webkitEnterFullscreen' in media &&
                    typeof media.webkitEnterFullscreen === 'function'
                  ) {
                    try {
                      media.webkitEnterFullscreen();
                      return;
                    } catch {
                      /* Fall back to the notice below. */
                    }
                  }
                  setControlNotice(
                    'Full screen is not available. Try the video player controls.',
                  );
                }}
              >
                Full screen
              </LearningButton>
              <PlaybackSpeed
                label="Video speed"
                value={speed}
                onChange={(rate) => {
                  if (video.current) video.current.playbackRate = rate;
                  setSpeed(rate);
                }}
              />
            </div>
          )}
          <p className="ls-viewer-status" role="status">
            {controlNotice}
          </p>
          {captionFailed && (
            <p role="status">
              Captions could not load. The transcript below is still available.
            </p>
          )}
        </>
      )}
      {(mediaFailed || !block.source.src) && (
        <LearningState
          state={mediaFailed ? 'offline' : 'empty'}
          title={
            mediaFailed ? 'Video could not load' : 'This video is not ready yet'
          }
        >
          The transcript is available below.{' '}
          <LearningButton variant="secondary" onClick={goToRead}>
            Switch to read
          </LearningButton>
        </LearningState>
      )}
      <details>
        <summary>Video transcript</summary>
        <ol className="ls-transcript">
          {block.transcript.map((cue, index) => (
            <li
              key={cue.startMs}
              aria-current={active === index ? 'true' : undefined}
            >
              {ready && !mediaFailed ? (
                <LearningButton
                  variant="secondary"
                  onClick={() => seek(cue.startMs / 1000)}
                  aria-label={`Jump to ${timeLabel(cue.startMs)}`}
                >
                  {timeLabel(cue.startMs)}
                </LearningButton>
              ) : (
                <span>{timeLabel(cue.startMs)}</span>
              )}
              <span>{cue.text}</span>
            </li>
          ))}
        </ol>
      </details>
    </LearningCard>
  );
}
