(() => {
  const sources = {
    geometry: { title: 'Circles: arcs and inscribed angles', href: 'Lesson.dc.html' },
    stoichiometry: { title: 'Stoichiometry', href: 'Subject.dc.html?s=Science&topic=Stoichiometry' },
    cells: { title: 'Cells', href: 'Subject.dc.html?s=Science&topic=Cells' },
    ratios: { title: 'Ratios and proportions', href: 'Subject.dc.html?s=Mathematics&topic=Ratios+and+proportions' },
    reading: { title: 'UPCAT Reading Comprehension Reviewer.pdf', href: 'StudyMode.dc.html' },
  };
  const items = [
    [1, 'activity', 'Hangman', 'Circles vocabulary', 'Word game · 10 items', sources.geometry, '2026-12-02', '8/10', 'Game.dc.html', 'Play again', '🔤', '#FFF4D1', 'Word game'],
    [2, 'quiz', 'Quiz', 'Inscribed angles quick quiz', '3 questions · multiple choice', sources.geometry, '2026-12-01', '', 'Assessment.dc.html?type=practice&tutor=geometry', 'Play again', '❓', '#ECEDFF', ''],
    [3, 'mindmap', 'Mind map', 'Circle theorems', '12 nodes', sources.geometry, '2026-11-30', '', 'MindMap.dc.html?tutor=geometry', 'Open', '🧠', '#DDF5EF', ''],
    [4, 'flashcard', 'Flashcards', 'Stoichiometry terms', '5 cards', sources.stoichiometry, '2026-11-29', '', 'Flashcards.dc.html?tutor=stoichiometry', 'Play again', '🗂', '#FFEDDF', ''],
    [5, 'activity', 'Jigsaw puzzle', 'Parts of the cell', 'Visual game', sources.cells, '2026-11-27', '', 'Game.dc.html', 'Play', '🧩', '#F1EAFF', 'Visual game'],
    [6, 'activity', 'Branching story', 'Budget the class trip', 'Decision game · 6 steps', sources.ratios, '2026-11-25', '5/6', 'Game.dc.html', 'Play again', '🌿', '#FFE4EE', 'Decision game'],
    [12, 'quiz', 'Quiz', 'Reading comprehension practice', '3 questions · multiple choice', sources.reading, '2026-12-05', '', 'Assessment.dc.html?type=practice&tutor=reading', 'Open', '❓', '#ECEDFF', ''],
  ].map(([id, cat, kind, title, meta, source, createdOn, score, href, cta, icon, bg, gameType]) =>
    ({ id, cat, kind, title, meta, source, createdOn, score, href, cta, icon, bg, gameType }));

  const storageKey = 'rebyu-tutor-library';
  let ids = items.slice(0, 6).map(item => item.id);

  function savedIds() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(saved)) ids = saved;
    } catch {
      // Leave the preview usable if browser storage is unavailable.
    }
    return ids;
  }

  function setSaved(next) {
    ids = next;
    try { localStorage.setItem(storageKey, JSON.stringify(ids)); } catch {}
  }

  function save(id) {
    const saved = savedIds();
    if (!saved.includes(id) && items.some(item => item.id === id)) setSaved([...saved, id]);
  }

  // Items Rebyu Tutor creates on the fly (from a reviewer, a lesson or chat).
  const createdKey = 'rebyu-tutor-created';
  function created() {
    try { const list = JSON.parse(localStorage.getItem(createdKey)); return Array.isArray(list) ? list : []; } catch { return []; }
  }
  function setCreated(list) { try { localStorage.setItem(createdKey, JSON.stringify(list)); } catch {} }

  function create(entry) {
    const item = { id: 'c' + Date.now(), score: '', gameType: '', cta: 'Open', icon: '✦', bg: '#ECEDFF',
      createdOn: new Date().toLocaleDateString('en-CA'), ...entry };
    setCreated([item, ...created()]);
    return item;
  }

  function remove(id) {
    if (String(id).startsWith('c')) return setCreated(created().filter(item => item.id !== id));
    setSaved(savedIds().filter(saved => saved !== id));
  }

  function list() {
    const saved = savedIds();
    return [...created(), ...items.filter(item => saved.includes(item.id))];
  }

  window.tutorLibrary = { list, save, remove, create };
})();
