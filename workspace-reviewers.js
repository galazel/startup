(() => {
  // The prototype's bundled reviewer text. User-added text is stored separately.
  const samples = new Map([
    ['UPCAT Prep', [
      { name: 'UPCAT Reading Reviewer.pdf', text: 'Main idea: The central point the author wants the reader to understand.\nSupporting details: Facts, reasons, or examples that explain the main idea.\nExample: If a passage describes how trees cool streets and improve air quality, the main idea is that urban trees benefit cities.' },
      { name: 'Algebra Formulas.pdf', text: 'Linear equation: To isolate the variable, apply the same operation to both sides.\nSlope: Divide the change in y by the change in x.\nSlope formula: m = (y₂ − y₁) ÷ (x₂ − x₁), when x₂ ≠ x₁.\nExample: In 2x + 6 = 14, subtract 6 from both sides, then divide by 2 to get x = 4.' },
      { name: 'Philippine Literature Timeline.pptx', text: 'Oral tradition: Riddles, epics, and proverbs were passed from generation to generation through speech.\nProverb: A short saying that expresses practical wisdom.' }
    ]],
    ['Chemistry finals', [
      { name: 'Stoichiometry Drills.pdf', text: 'Mole ratio: Use the coefficients in a balanced chemical equation to convert between reactant and product amounts.\nLimiting reactant: The reactant used up first sets the maximum amount of product that can form.\nMole conversion formula: Moles = mass ÷ molar mass.\nExample: In 2H₂ + O₂ → 2H₂O, 3 mol H₂ produces 3 mol H₂O when oxygen is in excess.' },
      { name: 'Earth Science Notes.docx', text: 'Weathering: Rocks break down at or near Earth’s surface.\nErosion: Water, wind, ice, or gravity moves sediment from one place to another.\nExample: Water freezing in a crack can break apart a rock. A stream carrying the pieces away is erosion.' }
    ]],
    ['Geometry', [
      { name: 'Geometry Practice Set.pdf', text: 'Inscribed angle: Its vertex lies on the circle, and its measure is half the intercepted arc.\nCentral angle: Its vertex is at the center, and its measure equals the intercepted arc.\nSame intercepted arc: Inscribed angles that intercept the same arc have equal measures.\nArc length formula: Arc length = (θ ÷ 360°) × 2πr.\nExample: An inscribed angle intercepts a 130° arc. Its measure is 130° ÷ 2 = 65°.' }
    ]]
  ]);

  const workspacePrefix = 'rebyu_ws_';
  const notesKey = workspace => 'rebyu_reviewer_text_' + workspace;

  function names() {
    const names = [...samples.keys()];
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(workspacePrefix) && key.length > workspacePrefix.length) names.push(key.slice(workspacePrefix.length));
      }
    } catch {}
    return [...new Set(names)];
  }

  function added(workspace) {
    try {
      const stored = JSON.parse(localStorage.getItem(notesKey(workspace)));
      return Array.isArray(stored) ? stored.filter(item => typeof item?.name === 'string' && typeof item?.text === 'string') : [];
    } catch {
      return [];
    }
  }

  function list(workspace) {
    const files = new Map((samples.get(workspace) || []).map(file => [file.name, { ...file, sample: true }]));
    for (const file of added(workspace)) files.set(file.name, file);
    return [...files.values()];
  }

  function save(workspace, files) {
    const notes = new Map(added(workspace).map(file => [file.name, file]));
    for (const file of files) {
      const name = file.name.trim().slice(0, 140);
      const text = (file.text || '').trim();
      if (!name || (!text && file.sourceType !== 'media')) throw new Error('Add a reviewer name and readable text.');
      if (text.length > 30000) throw new Error('Use up to 30,000 characters per reviewer.');
      notes.set(name, { name, text, sourceType: file.sourceType || 'text', mime: file.mime || '', size: Number(file.size) || 0 });
    }
    localStorage.setItem(notesKey(workspace), JSON.stringify([...notes.values()]));
  }

  window.rebyuWorkspaceReviewers = { names, added, list, save };
})();
