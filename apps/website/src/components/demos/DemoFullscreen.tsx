import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

/** Makes everything outside `element` unreachable, and returns a function that undoes it. */
function holdFocusIn(element: HTMLElement): () => void {
  const changed: HTMLElement[] = [];
  for (let node: HTMLElement = element; node.parentElement && node !== document.body; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert && sibling.tagName !== 'SCRIPT') {
        sibling.inert = true;
        changed.push(sibling);
      }
    }
  }
  return () => changed.forEach((sibling) => (sibling.inert = false));
}

/**
 * Fills the screen with the preview. Browsers without the Fullscreen API for page
 * elements, such as Safari on iPhone, get the same view as a fixed layer.
 */
export function useFullscreen(target: RefObject<HTMLElement | null>) {
  const [open, setOpen] = useState(false);
  const native = useRef(false);

  const close = useCallback(() => {
    if (native.current && document.fullscreenElement) void document.exitFullscreen();
    native.current = false;
    setOpen(false);
  }, []);

  const enter = useCallback(async () => {
    setOpen(true);
    try {
      await target.current?.requestFullscreen?.();
      native.current = document.fullscreenElement === target.current;
    } catch {
      native.current = false;
    }
  }, [target]);

  useEffect(() => {
    if (!open || !target.current) return;
    const release = holdFocusIn(target.current);
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) close();
    };
    const onChange = () => {
      if (!document.fullscreenElement && native.current) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      release();
      root.style.overflow = before;
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onChange);
    };
  }, [open, target, close]);

  return { open, enter, close };
}

export default function DemoFullscreen({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const Icon = open ? Minimize2 : Maximize2;
  return (
    <button type="button" onClick={onToggle} className="demo-press inline-flex size-11 items-center justify-center rounded-lg text-navy hover:bg-navy/[0.07] sm:w-auto sm:gap-2 sm:px-3 sm:text-sm sm:font-semibold">
      <Icon size={18} aria-hidden="true" />
      <span className="max-sm:sr-only">{open ? 'Exit full screen' : 'Full screen'}</span>
    </button>
  );
}
