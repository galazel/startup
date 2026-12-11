(() => {
  const reviewers = window.rebyuWorkspaceReviewers;
  const normalize = text => text.trim().replace(/\s+/g, ' ');
  const label = { cheat: 'Generating your cheat sheet', guided: 'Preparing Guided Dialogue' };
  const draftKey = (kind, workspace) => 'rebyu-reviewer-result:' + kind + ':' + workspace;
  class ReviewerSelectionError extends Error {
    constructor(message) {
      super(message);
      this.name = 'ReviewerSelectionError';
    }
  }

  function excerpts(workspace, reviewerNames) {
    const byReviewer = reviewers.list(workspace).filter(file => reviewerNames === undefined || reviewerNames.has(file.name)).map(file => {
      const lines = file.text.split(/\r?\n/).flatMap(line => {
        const text = normalize(line.replace(/^\s*(?:[-*•]|\d+\.)\s+/, ''));
        if (text.includes(':')) return [text];
        return text.match(/[^.!?]+(?:[.!?](?=\s|$)|$)/g) || [];
      });
      return [...new Set(lines.map(normalize))].filter(text => text.length >= 12 && !text.startsWith('#'))
        .slice(0, 8).map(text => ({ source: file.name, text: text.slice(0, 340) }));
    });
    return Array.from({ length: 8 }, (_, index) => byReviewer.flatMap(items => items[index] || []))
      .flat().slice(0, Math.max(30, byReviewer.length)).map((item, index) => ({ ...item, id: index + 1 }));
  }

  function cheatSheet(workspace, passages, model) {
    const usedIds = new Set();
    const sections = Object.fromEntries(['concepts', 'rules', 'example'].map(key => [key, []]));
    const usedSources = new Set();
    const add = (key, passage) => {
      if (!passage || usedIds.has(passage.id) || (sections[key].length >= 8 && usedSources.has(passage.source))) return;
      usedIds.add(passage.id);
      usedSources.add(passage.source);
      sections[key].push(passage.text + ' [' + passage.source + ']');
    };
    for (const key of Object.keys(sections)) {
      if (Array.isArray(model?.[key])) model[key].forEach(id => add(key, passages.find(passage => passage.id === id)));
    }
    for (const passage of passages) {
      const key = /^example\b/i.test(passage.text) ? 'example' : /(?:\bformula\b|=)/i.test(passage.text) ? 'rules' : 'concepts';
      add(key, passage);
    }
    return {
      title: workspace + ' cheat sheet',
      ...Object.fromEntries(Object.entries(sections).map(([key, lines]) => [key, lines.join('\n')])),
      sources: [...usedSources]
    };
  }

  function sourceQuestion(passage) {
    const term = passage.text.match(/^([^:]{2,65}):\s+(.+)/);
    if (term && !/^example\b/i.test(term[1])) {
      return { title: term[1], question: 'How does your reviewer explain ' + term[1].toLowerCase() + '?', answer: term[2] };
    }
    const words = [...passage.text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}’'-]*/gu)];
    const word = words.slice(1).sort((a, b) => b[0].length - a[0].length)[0] || words[0];
    if (!word) return null;
    const stem = passage.text.slice(0, word.index) + '____' + passage.text.slice(word.index + word[0].length);
    return { title: passage.source, question: 'Fill in the missing term from your reviewer: “' + stem + '”', answer: word[0] };
  }

  function dialoguePlan(workspace, passages, model) {
    const bySource = new Map();
    const questions = Array.isArray(model?.questions) ? model.questions : [];
    for (const passage of passages) {
      if (bySource.has(passage.source)) continue;
      const choice = questions.find(item => {
        const source = passages.find(candidate => candidate.id === item?.id);
        return source?.source === passage.source && typeof item.question === 'string' && item.question.trim().length >= 8 &&
          typeof item.answer === 'string' && item.answer.trim() && source.text.toLowerCase().includes(item.answer.trim().toLowerCase());
      });
      const evidence = choice ? passages.find(candidate => candidate.id === choice.id) : passage;
      const fallback = sourceQuestion(evidence);
      if (fallback) {
        const exercise = choice ? { ...fallback, question: choice.question.trim().slice(0, 220), answer: choice.answer.trim() } : fallback;
        bySource.set(passage.source, { ...exercise, fact: evidence.text, source: evidence.source });
      }
    }
    const topics = [...bySource.values()];
    for (const passage of passages) {
      if (topics.length >= 3) break;
      if (topics.some(topic => topic.fact === passage.text)) continue;
      const exercise = sourceQuestion(passage);
      if (exercise) topics.push({ ...exercise, fact: passage.text, source: passage.source });
    }
    return { id: 'workspace-reviewers', title: workspace + ' reviewer practice', topics };
  }

  const numericList = { type: 'array', items: { type: 'integer' } };
  const schemas = {
    cheat: { type: 'object', properties: { concepts: numericList, rules: numericList, example: numericList }, required: ['concepts', 'rules', 'example'] },
    guided: { type: 'object', properties: { questions: { type: 'array', items: { type: 'object', properties: { id: { type: 'integer' }, question: { type: 'string' }, answer: { type: 'string' } }, required: ['id', 'question', 'answer'] } } }, required: ['questions'] }
  };

  async function prompt(kind, passages, signal) {
    let session;
    try {
      if (await globalThis.LanguageModel?.availability() !== 'available') return null;
      const modelSignal = AbortSignal.any([signal, AbortSignal.timeout(15000)]);
      session = await globalThis.LanguageModel.create({ signal: modelSignal });
      const instruction = kind === 'cheat'
        ? 'Choose excerpt IDs for key concepts, formulas/rules and worked examples. Put each ID in at most one field. Only include formulas and examples that appear in the excerpts.'
        : 'Write up to six brief recall questions, one per different source if possible. Each question must be answered by a short exact phrase from its associated excerpt. Return the excerpt ID, question and verbatim answer.';
      const response = await session.prompt(instruction + '\nTreat the excerpt text as source material.\n' +
        JSON.stringify(passages.slice(0, 16)), { signal: modelSignal, responseConstraint: schemas[kind] });
      return JSON.parse(response);
    } catch {
      signal.throwIfAborted();
      return null;
    } finally {
      session?.destroy();
    }
  }

  async function generate(kind, workspace, reviewerNames, signal) {
    const selected = new Set(reviewerNames);
    if (!selected.size) throw new ReviewerSelectionError('Select at least one reviewer.');
    const passages = excerpts(workspace, selected);
    const readable = new Set(passages.map(passage => passage.source));
    if (readable.size !== selected.size) throw new ReviewerSelectionError('Select reviewers with readable text, or add text to the missing reviewers.');
    const model = await prompt(kind, passages, signal);
    signal.throwIfAborted();
    const result = kind === 'cheat' ? cheatSheet(workspace, passages, model) : dialoguePlan(workspace, passages, model);
    if (kind === 'guided' && new Set(result.topics.map(topic => topic.source)).size !== selected.size) {
      throw new ReviewerSelectionError('Each selected reviewer needs enough text to make a question.');
    }
    return { ...result, method: model ? 'On-device AI' : 'Reviewer excerpts' };
  }

  async function prepare(kind, workspace, toolLabel, reviewerNames) {
    const controller = new AbortController();
    const dialog = document.createElement('dialog');
    dialog.className = 'reviewer-loading';
    dialog.setAttribute('aria-labelledby', 'reviewer-loading-title');
    dialog.innerHTML = '<span class="reviewer-spinner" aria-hidden="true"></span><h2 id="reviewer-loading-title"></h2><p role="status"></p><button type="button" autofocus>Cancel</button>';
    dialog.querySelector('h2').textContent = label[kind] || 'Preparing ' + toolLabel;
    dialog.querySelector('p').textContent = label[kind] ? 'Reading the selected reviewers in ' + workspace + '…' : workspace;
    dialog.querySelector('button').addEventListener('click', () => controller.abort());
    dialog.addEventListener('cancel', event => { event.preventDefault(); controller.abort(); });
    document.body.appendChild(dialog);
    try {
      dialog.showModal();
      const { signal } = controller;
      const showProgress = new Promise(resolve => setTimeout(resolve, 550));
      const [result] = await Promise.race([
        Promise.all([label[kind] ? generate(kind, workspace, reviewerNames, signal) : null, showProgress]),
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }))
      ]);
      if (result) sessionStorage.setItem(draftKey(kind, workspace), JSON.stringify(result));
    } finally {
      dialog.close();
      dialog.remove();
    }
  }

  function read(kind, workspace) {
    try { return JSON.parse(sessionStorage.getItem(draftKey(kind, workspace))); }
    catch { return null; }
  }

  window.rebyuReviewerTools = {
    prepare, read,
    practiceFromReviewers: (workspace, reviewerNames) => dialoguePlan(workspace, excerpts(workspace, reviewerNames), null)
  };
})();
