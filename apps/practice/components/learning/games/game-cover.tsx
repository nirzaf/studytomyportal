import { useState } from 'react';
import type { GameId } from '@/lib/games/ids';
import { GuidePicture } from './guides';

const versions: Record<string, string> = import.meta.env.GAME_COVER_VERSIONS;

export function gameCover(id: GameId, width: 480 | 960 = 960) {
  const name = `${id}${width === 480 ? '-480' : ''}.webp`;
  return `/game-covers/${name}?v=${versions[name]}`;
}

/** The adjacent title names each game, including when its illustration is offline. */
export function GameCover({
  game,
  featured = false,
  sizes,
}: {
  game: GameId;
  featured?: boolean;
  /** How wide the picture is drawn, where it differs from a catalogue card. */
  sizes?: string;
}) {
  const [failed, setFailed] = useState<GameId>();
  return (
    <span className="game-cover" aria-hidden="true">
      {failed === game ? (
        <GuidePicture game={game} />
      ) : (
        <img
          ref={(image) => {
            // An SSR image can fail before React attaches the error handler.
            if (image?.complete && !image.naturalWidth) setFailed(game);
          }}
          alt=""
          width={960}
          height={540}
          /* Constrain the server-rendered image even before the CSS arrives. */
          style={{ maxWidth: '100%', height: 'auto' }}
          src={gameCover(game)}
          srcSet={`${gameCover(game, 480)} 480w, ${gameCover(game)} 960w`}
          sizes={
            sizes ??
            (featured
              ? '(max-width: 680px) 90vw, 360px'
              : '(max-width: 680px) 94vw, (max-width: 960px) 47vw, (max-width: 1200px) 31vw, 388px')
          }
          loading={featured ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(game)}
        />
      )}
    </span>
  );
}
