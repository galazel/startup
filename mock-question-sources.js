(() => {
  const { subjects, types, written } = collegeQuestionBank;
  const aiLimit = 20;
  const uploadLimit = 2 * 1024 * 1024;

  function clean(value, limit = 500) {
    return typeof value === 'string' ? value.trim().slice(0, limit) : '';
  }

  function strings(values) {
    return Array.isArray(values) ? values.map(value => clean(value)).filter(Boolean) : [];
  }

  function normalize(question, selected, kinds) {
    if (!question || !kinds.includes(question.kind)) return null;
    const { kind, answer } = question;
    const subject = clean(question.subject) || (selected.length === 1 ? selected[0] : '');
    const stem = clean(question.stem, 1800);
    if (!stem || !selected.includes(subject)) return null;
    const item = {
      kind, subject, type: types[kind], stem,
      difficulty: [1, 2, 3].includes(question.difficulty) ? question.difficulty : 2,
    };
    const lesson = clean(question.lesson, 100);
    if (lesson) item.lesson = lesson;
    if (written.has(kind)) {
      const model = clean(question.model, 1800);
      return model ? { ...item, model } : null;
    }
    if (kind === 'sa') {
      const accepted = strings(question.accepted);
      return accepted.length ? { ...item, accepted } : null;
    }
    if (kind === 'fb') {
      const blanks = Array.isArray(question.blanks) ? question.blanks.map(strings) : [];
      return blanks.length && blanks.length <= 8 && blanks.every(group => group.length) ? { ...item, blanks } : null;
    }
    const choices = kind === 'tf' ? ['True', 'False'] : strings(question.choices);
    if (choices.length < 2 || choices.length > 6 || new Set(choices.map(choice => choice.toLowerCase())).size !== choices.length) return null;
    const validIndex = index => Number.isInteger(index) && index >= 0 && index < choices.length;
    if (kind === 'ma') {
      const keys = Array.isArray(question.keys) ? [...new Set(question.keys)] : [];
      return keys.length >= 2 && keys.length < choices.length && keys.every(validIndex) ? { ...item, choices, keys } : null;
    }
    return validIndex(answer) ? { ...item, choices, answer } : null;
  }

  function prepared(questions, selected, kinds) {
    const stems = new Set();
    const result = [];
    for (const question of questions) {
      const item = normalize(question, selected, kinds);
      if (!item || stems.has(item.stem.toLowerCase())) continue;
      stems.add(item.stem.toLowerCase());
      result.push({ ...item, id: 'prepared:' + result.length });
      if (result.length === 300) break;
    }
    return result;
  }

  function fromText(text) {
    const entries = new Map();
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*(?:[-*]\s+)?([^:,\t]{1,100})\s*[:,\t]\s*(\S.+)$/);
      if (match && !/^(term|subject)$/i.test(match[1].trim())) entries.set(match[1].trim(), match[2].trim());
    }
    const terms = [...entries.keys()].slice(0, 100);
    return terms.flatMap((term, index) => {
      const description = entries.get(term);
      const questions = [
        { kind: 'sa', difficulty: 2, stem: 'Name the term described here.\n\n' + description, accepted: [term] },
        { kind: 'fb', difficulty: 2, stem: 'Fill in the missing term.\n\n___ — ' + description, blanks: [[term]] },
      ];
      if (terms.length >= 3) {
        const choices = [term, terms[(index + 1) % terms.length], terms[(index + 2) % terms.length]];
        const answer = index % choices.length;
        [choices[0], choices[answer]] = [choices[answer], choices[0]];
        questions.push({ kind: 'mc', difficulty: 1, stem: 'Which term matches this description?\n\n' + description, choices, answer });
      }
      return questions;
    });
  }

  async function readFiles(files) {
    const questions = [];
    for (const file of files) {
      if (file.size > uploadLimit) throw new Error(file.name + ' exceeds 2 MB.');
      const text = await file.text();
      if (/\.json$/i.test(file.name)) {
        let parsed;
        try { parsed = JSON.parse(text); }
        catch { throw new Error(file.name + ' contains invalid JSON.'); }
        const items = Array.isArray(parsed) ? parsed : parsed?.questions;
        if (!Array.isArray(items)) throw new Error(file.name + ' must contain a question list.');
        questions.push(...items.slice(0, 300));
      } else if (/\.(txt|md|csv)$/i.test(file.name)) {
        questions.push(...fromText(text));
      } else {
        throw new Error('Choose a TXT, Markdown, CSV or JSON file.');
      }
    }
    const valid = questions.filter(question => {
      const subject = clean(question?.subject);
      return normalize(question, subject ? subjects : [subjects[0]], Object.keys(types));
    }).slice(0, 300);
    if (!valid.length) throw new Error('No questions found. Add lines in Term: definition format, or upload a JSON question bank.');
    return valid;
  }

  const schema = {
    type: 'object', required: ['questions'], properties: {
      questions: {
        type: 'array', items: {
          type: 'object', required: ['kind', 'subject', 'difficulty', 'stem'],
          properties: {
            kind: { type: 'string' }, subject: { type: 'string' }, lesson: { type: 'string' }, difficulty: { type: 'integer' }, stem: { type: 'string' },
            choices: { type: 'array', items: { type: 'string' } }, answer: { type: 'integer' },
            keys: { type: 'array', items: { type: 'integer' } }, accepted: { type: 'array', items: { type: 'string' } },
            blanks: { type: 'array', items: { type: 'array', items: { type: 'string' } } }, model: { type: 'string' },
          },
        },
      },
    },
  };

  async function generate({ selected, kinds, topic, count, quotas, lessonQuotas = {} }, signal) {
    const model = globalThis.LanguageModel;
    if (!model || await model.availability() !== 'available') {
      throw new Error('On-device AI is unavailable. Use the question bank or upload a reviewer.');
    }
    const modelSignal = AbortSignal.any([signal, AbortSignal.timeout(90000)]);
    const session = await model.create({ signal: modelSignal });
    try {
      const prompt = [
        'Write exactly ' + count + ' unique college entrance practice questions. Output JSON.',
        'Write exactly these numbers of items per subject: ' + JSON.stringify(quotas) + '.',
        'Where exact lesson counts are given, use only those lessons and set the lesson field to the exact lesson name. Lesson counts: ' + JSON.stringify(lessonQuotas) + '.',
        'Allowed types: ' + kinds.map(kind => kind + ' (' + types[kind] + ')').join(', ') + '. Include each selected type.',
        'Vary the difficulty for adaptive practice. Use difficulty 1 for easy, 2 for medium and 3 for hard.',
        'For mc provide choices and one zero-based answer. For tf use answer 0 for true or 1 for false.',
        'For ma provide choices and the zero-based correct keys. For sa provide accepted answers.',
        'For fb use ___ in the stem and an array of accepted answers for each blank. For de, ps, pr and dg provide a sample response in model. Use self-contained questions.',
        'Optional topic: ' + JSON.stringify(topic),
      ].join('\n');
      const response = await session.prompt(prompt, { signal: modelSignal, responseConstraint: schema });
      let questions;
      try { questions = JSON.parse(response).questions; }
      catch { throw new Error('AI returned an incomplete exam. Try fewer items or a narrower topic.'); }
      const result = prepared(Array.isArray(questions) ? questions : [], selected, kinds);
      const wrongLessons = Object.entries(lessonQuotas).some(([subject, lessons]) => Object.entries(lessons).some(([lesson, amount]) =>
        result.filter(question => question.subject === subject && question.lesson === lesson).length !== amount));
      if (result.length !== count || kinds.some(kind => !result.some(question => question.kind === kind))
        || selected.some(subject => result.filter(question => question.subject === subject).length !== quotas[subject]) || wrongLessons) {
        throw new Error('AI couldn’t match the selected counts and coverage. Try a smaller exam.');
      }
      return result;
    } finally {
      session.destroy();
    }
  }

  window.mockQuestionSources = { aiLimit, fromText, prepared, readFiles, generate };
})();
