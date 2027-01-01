/**
 * Real-browser test helper. Hold a genuine CSS entry animation at a
 * reproducible instant before it can finish, including on a slow renderer.
 * Never inject an animation, alter colors or suppress accessibility rules.
 */
export function freezeMessageEntry(selector: string) {
  let sampled = false;
  let frame = 0;
  const observer = new MutationObserver(sample);
  function sample() {
    if (sampled) return;
    const panel = document.querySelector<HTMLElement>(selector);
    if (!panel || getComputedStyle(panel).display === 'none') return;
    const animation = panel.getAnimations().find(candidate =>
      candidate.effect instanceof KeyframeEffect && candidate.effect.target === panel,
    );
    const duration = animation?.effect?.getTiming().duration;
    if (!animation || typeof duration !== 'number' || duration <= 0) return;
    animation.pause();
    animation.currentTime = duration * 0.4;
    panel.dataset.entryFrameProof = 'paused';
    sampled = true;
    observer.disconnect();
    cancelAnimationFrame(frame);
    const samples: { visible: boolean; fits: boolean; moving: boolean; opacity: number }[] = [];
    const started = performance.now();
    let quiet = 0;
    const inspect = () => {
      const box = panel.getBoundingClientRect();
      const viewport = window.visualViewport;
      const left = viewport?.offsetLeft ?? 0, top = viewport?.offsetTop ?? 0;
      const width = viewport?.width ?? document.documentElement.clientWidth;
      const height = viewport?.height ?? innerHeight;
      const dock = panel.closest('aside');
      const moving = Boolean(dock?.getAnimations({ subtree: true }).some(a => a.id === 'tg-travel'));
      const controls = [...panel.querySelectorAll('button')].map(button => button.getBoundingClientRect()).filter(box => box.width && box.height);
      let opacity = 1;
      for (let el: Element | null = panel; el; el = el.parentElement) opacity *= Number(getComputedStyle(el).opacity);
      samples.push({
        visible: panel.isConnected && box.width > 0 && box.height > 0,
        fits: box.left >= left - 0.5 && box.top >= top - 0.5 &&
          box.right <= left + width + 0.5 && box.bottom <= top + height + 0.5 &&
          controls.every(control => control.left >= left - 0.5 && control.right <= left + width + 0.5),
        moving, opacity,
      });
      quiet = moving ? 0 : quiet + 1;
      if ((samples.length >= 6 && quiet >= 3) || performance.now() - started > 8000) {
        panel.dataset.entryGeometryProof = JSON.stringify(samples);
      } else requestAnimationFrame(inspect);
    };
    requestAnimationFrame(inspect);
  }
  observer.observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['hidden', 'class'],
  });
  function tick() {
    sample();
    if (!sampled) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

/** Effective opacity of the actual visible panel including every ancestor. */
export function compositedMessageOpacity(panel: Element) {
  let opacity = 1;
  for (let el: Element | null = panel; el; el = el.parentElement)
    opacity *= Number(el.ownerDocument.defaultView?.getComputedStyle(el).opacity ?? 1);
  return opacity;
}

/** Sample real CSS animation keyframes, leaving it held at 40% for axe. */
export function messageEntryOpacity(panel: Element) {
  const animation = panel.getAnimations().find(candidate =>
    candidate.effect instanceof KeyframeEffect && candidate.effect.target === panel,
  );
  const duration = animation?.effect?.getTiming().duration;
  if (!animation || typeof duration !== 'number' || duration <= 0)
    throw Error('No actual help entry animation to inspect');
  const alpha = [0, 0.4, 0.9].map(fraction => {
    animation.currentTime = duration * fraction;
    let opacity = 1;
    for (let el: Element | null = panel; el; el = el.parentElement)
      opacity *= Number(el.ownerDocument.defaultView?.getComputedStyle(el).opacity ?? 1);
    return opacity;
  });
  animation.currentTime = duration * 0.4;
  return alpha;
}
