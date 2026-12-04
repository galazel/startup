(() => {
  const items = [
    [1, 'activity', 'Hangman', 'Circles vocabulary', 'Word game · 10 items', 'Circles: arcs and inscribed angles', 'Mathematics · Geometry', 20261202, 'Dec 2', '8/10', 'Game.dc.html', 'Play again', '🔤', '#FFF4D1', 'Word game'],
    [2, 'quiz', 'Quiz', 'Inscribed angles quick quiz', '3 questions · multiple choice', 'Circles: arcs and inscribed angles', 'Mathematics · Geometry', 20261201, 'Dec 1', '', 'Quiz.dc.html?tutor=geometry', 'Play again', '❓', '#ECEDFF', ''],
    [3, 'mindmap', 'Mind map', 'Circle theorems', '12 nodes', 'Circles: arcs and inscribed angles', 'Mathematics · Geometry', 20261130, 'Nov 30', '', 'MindMap.dc.html?tutor=geometry', 'Open', '🧠', '#DDF5EF', ''],
    [4, 'flashcard', 'Flashcards', 'Stoichiometry terms', '5 cards', 'Stoichiometry', 'Science · Chemistry', 20261129, 'Nov 29', '', 'Flashcards.dc.html?tutor=stoichiometry', 'Play again', '🗂', '#FFEDDF', ''],
    [5, 'activity', 'Jigsaw puzzle', 'Parts of the cell', 'Visual game', 'Cells', 'Science · Biology', 20261127, 'Nov 27', '', 'Game.dc.html', 'Play', '🧩', '#F1EAFF', 'Visual game'],
    [6, 'activity', 'Branching story', 'Budget the class trip', 'Decision game · 6 steps', 'Ratios and proportions', 'Mathematics · Numbers', 20261125, 'Nov 25', '5/6', 'Game.dc.html', 'Play again', '🌿', '#FFE4EE', 'Decision game'],
    [12, 'quiz', 'Quiz', 'Reading comprehension practice', '3 questions · multiple choice', 'Reading comprehension', 'English · Reading', 20261205, 'Dec 5', '', 'Quiz.dc.html?tutor=reading', 'Open', '❓', '#ECEDFF', ''],
  ].map(([id, cat, kind, title, meta, group, kicker, d, date, score, href, cta, icon, bg, gameType]) =>
    ({ id, cat, kind, title, meta, group, kicker, d, date, score, href, cta, icon, bg, gameType }));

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

  function remove(id) {
    setSaved(savedIds().filter(saved => saved !== id));
  }

  function list() {
    const saved = savedIds();
    return items.filter(item => saved.includes(item.id));
  }

  window.tutorLibrary = { list, save, remove };
})();
