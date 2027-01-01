import { Check, Plus } from 'lucide-react';
import { BOARD_SHORT_LABELS } from '@/lib/iprimary/boards';
import { CURRICULUM_BOARDS, type CurriculumBoard } from '@/lib/iprimary/schema';

interface SyllabusSelectorProps {
  selected: readonly CurriculumBoard[];
  onToggle: (board: CurriculumBoard) => void;
  onClear: () => void;
  counts?: Partial<Record<CurriculumBoard, number>>;
  totalCount?: number;
  visibleCount?: number;
  itemLabel?: string;
}

/**
 * Lets a learner add one or more syllabuses (Edexcel, Cambridge, Sri Lankan National Syllabus)
 * or view all syllabuses together.
 */
export function SyllabusSelector({
  selected,
  onToggle,
  onClear,
  counts,
  totalCount,
  visibleCount,
  itemLabel = 'games',
}: SyllabusSelectorProps) {
  const allSelected = selected.length === 0;
  const selectedLabels = selected.map((board) => BOARD_SHORT_LABELS[board]);

  return (
    <div
      className="syllabus-bar"
      role="region"
      aria-label="Choose your syllabus"
    >
      <div className="syllabus-head">
        <strong>Your syllabus</strong>
        <span className="syllabus-note">
          Add Edexcel, Cambridge or Sri Lankan National Syllabus to filter{' '}
          {itemLabel}.
        </span>
      </div>
      <div
        className="syllabus-options"
        role="group"
        aria-label="Syllabus options"
      >
        <button
          type="button"
          className="syllabus-chip"
          aria-pressed={allSelected}
          onClick={onClear}
        >
          {allSelected && <Check size={16} aria-hidden="true" />}
          <span>All syllabuses</span>
          {totalCount !== undefined && (
            <span className="syllabus-count">{totalCount}</span>
          )}
        </button>
        {CURRICULUM_BOARDS.map((board) => {
          const active = selected.includes(board);
          const count = counts?.[board];
          return (
            <button
              key={board}
              type="button"
              className="syllabus-chip"
              aria-pressed={active}
              onClick={() => onToggle(board)}
            >
              {active ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Plus size={16} aria-hidden="true" />
              )}
              <span>{BOARD_SHORT_LABELS[board]}</span>
              {count !== undefined && (
                <span className="syllabus-count">{count}</span>
              )}
            </button>
          );
        })}
      </div>
      {visibleCount !== undefined && totalCount !== undefined && (
        <p className="syllabus-status" aria-live="polite">
          {allSelected
            ? `Showing all ${totalCount} ${itemLabel}.`
            : `Showing ${visibleCount} of ${totalCount} ${itemLabel} for ${selectedLabels.join(' + ')}.`}
        </p>
      )}
    </div>
  );
}
