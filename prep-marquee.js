(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const initialized = new WeakSet();

  function initialize(row) {
    if (initialized.has(row) || !row.querySelector('.rb-profile')) return;
    initialized.add(row);
    let paused = false, focused = false, dragging = false, last = 0, position = 0;
    let originals = [];
    let copies = [];
    function rebuild() {
      copies.forEach(node => node.remove());
      copies = [];
      if (reduced.matches) return;
      originals = [...row.children].filter(node => node.matches('.rb-profile'));
      if (!originals.length) return;
      copies = originals.map(node => {
        const copy = node.cloneNode(true);
        copy.dataset.marqueeCopy = 'true';
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('a, button, input, [tabindex]').forEach(el => el.tabIndex = -1);
        row.appendChild(copy);
        return copy;
      });
    }
    // The center cards can render after the static educator signup card.
    const observer = new MutationObserver(() => {
      if (reduced.matches) return;
      const cards = row.querySelectorAll(':scope > .rb-profile:not([data-marquee-copy])');
      const changed = cards.length !== originals.length ||
        originals.some((card, index) => card !== cards[index]);
      if (changed || copies.some(copy => copy.parentNode !== row)) rebuild();
    });
    observer.observe(row, { childList: true });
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
      if (!row.isConnected) {
        observer.disconnect();
        initialized.delete(row);
        return;
      }
      const elapsed = last ? Math.min(time - last, 50) : 0;
      last = time;
      if (!reduced.matches && !paused && !focused && !dragging && copies.length) {
        const distance = copies[0].offsetLeft - row.firstElementChild.offsetLeft;
        if (distance > 0) {
          const direction = row.getAttribute('aria-label') === 'Board exam prep centers' ? -1 : 1;
          position = (position + direction * elapsed * 0.05 + distance) % distance;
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
