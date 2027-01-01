import { Bookmark } from 'lucide-react';
import { slug, type Activity } from '@/lib/discover';
import { sync, useProfile } from '@/lib/progress/account';

/** Saves an activity to a signed-in learner's account. Guests see nothing. */
export function BookmarkButton({
  activity,
  className,
}: {
  activity: Activity;
  className?: string;
}) {
  const profile = useProfile();
  if (!profile.account) return null;
  const id = slug(activity.type + '-' + activity.id);
  const saved = profile.rows.some(
    (r) => r.kind === 'bookmark' && r.id === id && r.data.active,
  );
  return (
    <button
      type="button"
      aria-label={'Bookmark ' + activity.title}
      disabled={profile.busy}
      aria-pressed={saved}
      className={className}
      onClick={() =>
        void sync('bookmark', [
          { kind: 'bookmark', id, data: { active: !saved } },
        ])
      }
    >
      <Bookmark fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
