(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const initialized = new WeakSet();

  function initialize(row) {
    if (initialized.has(row) || !row.querySelector('.rb-profile')) return;
    initialized.add(row);
    let paused = false, focused = false, dragging = false, last = 0, position = 0;
    let copies = [];
    function rebuild() {
      copies.forEach(node => node.remove());
      copies = [];
      if (reduced.matches) return;
      const originals = [...row.children];
      if (!originals.length) return;
      copies = originals.map(node => {
        const copy = node.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('a, button, input, [tabindex]').forEach(el => el.tabIndex = -1);
        row.appendChild(copy);
        return copy;
      });
    }
    rebuild();
    reduced.addEventListener('change', () => { position = 0; row.scrollLeft = 0; rebuild(); });
    row.addEventListener('mouseenter', () => paused = true);
    row.addEventListener('mouseleave', () => paused = false);
    row.addEventListener('focusin', () => focused = true);
    row.addEventListener('focusout', e => { focused = row.contains(e.relatedTarget); });
    row.addEventListener('pointerdown', () => dragging = true);
    window.addEventListener('pointerup', () => dragging = false);
    window.addEventListener('pointercancel', () => dragging = false);
    row.addEventListener('scroll', () => { if (paused || focused || dragging) position = row.scrollLeft; }, { passive: true });
    function tick(time) {
      const elapsed = last ? Math.min(time - last, 50) : 0;
      last = time;
      if (!reduced.matches && !paused && !focused && !dragging && copies.length) {
        const distance = copies[0].offsetLeft - row.firstElementChild.offsetLeft;
        if (distance > 0) {
          position = (position + elapsed * 0.025) % distance;
          row.scrollLeft = position;
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function scan() { document.querySelectorAll('.rb-prep-carousel').forEach(initialize); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
