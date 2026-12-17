(() => {
  const lesson = { id: 'circles-inscribed-angles', title: 'Circles: arcs and inscribed angles' };
  const samplePassages = [
    { title: 'Vertex on the circle', source: 'Lesson introduction', fact: 'An inscribed angle has its vertex on the circle. A central angle has its vertex at the center.', question: 'Where is the vertex of an inscribed angle?', answers: ['on the circle', 'on the circumference', 'on its circumference', 'on the edge'], hint: 'Look at point C in the lesson diagram. Is it at the center or on the circumference?' },
    { title: 'The half-arc rule', source: 'Lesson worked example', fact: 'The inscribed angle measures half of the intercepted arc.', question: 'An inscribed angle intercepts a 130° arc. What angle does it make?', answers: ['65', 'sixty-five', 'sixty five'], hint: 'Which operation would take half of the intercepted arc?' },
    { title: 'Angles on the same arc', source: 'Lesson quick check', fact: 'Inscribed angles that intercept the same arc have the same measure.', question: 'Two inscribed angles intercept the same arc. One is 35°. What is the other?', answers: ['35', 'thirty-five', 'thirty five'], hint: 'Both angles intercept the same arc. Apply the half-arc rule to each one.' }
  ];
  const reference = { source: 'Lesson key points', fact: 'An angle inscribed in a semicircle is 90°.' };
  const storageKey = 'rebyu-lesson-dialogue-sessions';
  const activities = window.rebyuDialogueActivities;
  const normal = text => text.toLowerCase().replace(/\s+/g, ' ').trim();

  function response(passages, fromReviewers, action, state) {
    const { queue, covered, answer, rating } = state;
    const task = queue[0];
    if (action === 'summary') {
      const learnt = passages.filter((_, i) => covered.includes(i));
      const incomplete = passages[task?.index];
      const summary = learnt.length ? learnt.map(item => item.fact + (fromReviewers ? ' [' + item.source + ']' : '')).join('\n') : 'You ended the dialogue before completing a question.';
      const text = summary + (incomplete ? '\nNext review: ' + incomplete.title + '.' : fromReviewers ? '' : '\n' + reference.fact);
      return { text, index: task?.index ?? passages.length, covered, queue };
    }
    if (!task) throw new Error('No activity to practice.');
    const messages = [];
    function result(next, learnt, selfCheck = false) {
      const current = next[0];
      if (current && !selfCheck) {
        const activity = activities.build(passages[current.index], current);
        messages.push({ role: 'tutor', content: activity.prompt, source: activity.source, activity: activity.label,
          classmate: current.kind === 'teach', retry: !!current.retry });
      }
      return { messages, text: messages.map(m => m.content).join('\n\n'), queue: next,
        index: current?.index ?? passages.length, covered: learnt, selfCheck };
    }
    if (action === 'start') {
      // Greet the learner first, like the capstone tutor, then ask the first question.
      const names = queue.map(item => passages[item.index].title);
      const list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
      messages.push({ role: 'tutor', content: 'Hi' + (state.name ? ' ' + state.name : '') + '! 👋 I’m Rebyu Tutor. Today we’ll go through ' + names.length + (names.length === 1 ? ' topic' : ' topics') + ' from your reviewer: ' + list + '.\n\nI’ll ask about one idea at a time. Explain it in your own words, as if teaching a friend. Stuck? Tap Hint for a clue. At the end you’ll get a summary and your rubric scores.\n\nBefore we begin: how are you feeling about these topics? Have you studied any of them before?' });
      return result(queue, [], true);
    }
    if (action === 'warmup') {
      // The learner answered the greeting: respond to it, then ask the first question.
      const text = normal(answer?.content || '');
      const unsure = /\b(nervous|scared|not really|no|nope|confus\w*|hard|difficult|forgot|hindi|wala|medyo|kaba)\b/.test(text);
      const ready = /\b(yes|yeah|yup|ready|good|great|okay|ok|fine|confident|oo|sige|game)\b/.test(text);
      const first = passages[queue[0].index].title;
      const reply = unsure ? 'That’s okay. We’ll go one idea at a time, and you can tap Hint whenever you’re stuck.'
        : ready ? 'Great, let’s put that to work.'
        : 'Thanks for sharing. We’ll take it one step at a time.';
      messages.push({ role: 'tutor', content: reply + ' First up: ' + first + '.' });
      return result(queue, covered);
    }
    if (action !== 'reply' || !answer?.content?.trim() || !['Sure', 'Not sure', 'Guessing'].includes(answer.confidence)) {
      throw new Error('A reply and confidence are required.');
    }

    const topic = passages[task.index];
    const activity = activities.build(topic, task);
    if (task.kind === 'teach' && !task.followUp) {
      return result([{ ...task, followUp: true, confidence: answer.confidence }, ...queue.slice(1)], covered);
    }

    let correct = rating ?? activities.check(activity, answer.content, answer.order);
    if (task.kind === 'review' && correct === null) {
      const reply = normal(answer.content).replace(/[.°]$/, '');
      if (topic.answers.includes(reply) || (fromReviewers && similar(reply, topic.answers[0]))) correct = true;
    }
    if (correct === null) {
      messages.push({ role: 'tutor', content: activity.model, source: topic.source, activity: 'Check your reasoning' });
      return result(queue, covered, true);
    }

    const confidence = task.confidence === 'Sure' ? 'Sure' : answer.confidence;
    const next = activities.advance(queue, correct, confidence);
    let feedback = correct ? 'That’s right.' : 'Let’s try that again.';
    if (rating == null) {
      feedback += ' ' + (activity.steps ? 'The correct order is\n' + activity.steps.map((step, i) => (i + 1) + '. ' + step).join('\n') : activity.model);
    } else {
      feedback = correct ? 'Got it. We’ll mark this topic as covered.' : 'Let’s revisit that idea.';
    }
    if (!correct) {
      const gap = next.findIndex(item => item.index === task.index);
      feedback += gap === 0 ? ' Try it now while the idea is fresh.' : ' We’ll come back to ' + topic.title + ' after ' + gap + (gap === 1 ? ' more topic.' : ' more topics.');
    } else if (!next.length) {
      feedback += ' You’ve covered all the topics.';
    }
    messages.push({ role: 'tutor', content: feedback, source: rating == null ? topic.source : '' });
    return result(next, correct ? [...covered, task.index] : covered);
  }

  function similar(reply, expected) {
    const words = text => normal(text).match(/[\p{L}\p{N}]{4,}/gu) || [];
    const expectedWords = [...new Set(words(expected))];
    const replyWords = new Set(words(reply));
    return expectedWords.length >= 3 && expectedWords.filter(word => replyWords.has(word)).length / expectedWords.length >= 0.7;
  }

  async function request(lessonPassages, fromReviewers, action, state, signal, onChunk) {
    const result = response(lessonPassages, fromReviewers, action, state);
    if (typeof result?.text !== 'string' || !result.text.trim()) throw new Error('The tutor reply was empty.');
    const parts = result.messages || [{ role: 'tutor', content: result.text }];
    for (const [index, part] of parts.entries()) {
      const chunks = part.content.match(/\S+\s*/g) || [];
      for (let i = 0; i < chunks.length; i += 4) {
        await new Promise(resolve => setTimeout(resolve, 110));
        if (signal.aborted) throw new DOMException('Reply cancelled.', 'AbortError');
        onChunk(chunks.slice(i, i + 4).join(''), index, part);
      }
    }
    return result;
  }

  function save(session) {
    try {
      const prior = JSON.parse(localStorage.getItem(storageKey)) || [];
      if (!prior.some(item => item.session_id === session.session_id)) {
        localStorage.setItem(storageKey, JSON.stringify([...prior, session]));
      }
      return true;
    } catch { return false; }
  }

  function practice(lessonPassages, fromReviewers, covered) {
    const sampleAnswers = ['On the circle', '65°', '35°'];
    const sampleDistractors = [['At the center', 'Outside the circle'], ['130°', '260°'], ['70°', '17.5°']];
    return [...new Set(covered)].filter(i => Number.isInteger(i) && lessonPassages[i]).map(i => {
      const item = lessonPassages[i];
      const answer = fromReviewers ? item.answers[0] : sampleAnswers[i];
      const distractors = fromReviewers ? [...new Set(lessonPassages.map(topic => topic.answers[0]))].filter(choice => choice !== answer).slice(0, 2) : sampleDistractors[i];
      const options = [...distractors];
      options.splice(i % (options.length + 1), 0, answer);
      return { topic: item.title, question: item.question, fact: item.fact, answer, options, matchOptions: [...new Set(lessonPassages.map(topic => topic.title))] };
    });
  }

  // A clue that points at the idea without giving the answer away.
  function hint(topic, task, used) {
    if (task.kind === 'order') return used ? 'Look for the step that sets everything up, then the one that finishes with the result.' : 'Start with the step that writes down the rule or sets up the problem.';
    if (topic.hint && !used) return topic.hint;
    const escaped = topic.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const body = topic.fact.replace(new RegExp('^\\s*' + escaped + '\\s*[:\\-–—]\\s*', 'i'), '');
    const lead = body.split(/[.;]/)[0].split(/\s+/).slice(0, 7).join(' ');
    return used ? 'Try one sentence: what it is, then why it matters.' : 'Start from this idea: “' + lead + '…” What does it mean in your own words?';
  }

  // Rubric used by the capstone Guided Dialogue: four criteria, four levels each.
  const rubric = [
    { key: 'accuracy', criterion: 'Accuracy', levels: ['Answers are mostly wrong, missing, or “I don’t know”.', 'Some answers are right, but key facts or results are wrong.', 'Answers are correct, with at most minor slips.', 'Every answer is correct and precise.'] },
    { key: 'understanding', criterion: 'Understanding', levels: ['No explanation of why; answers are guesses or recall without meaning.', 'Explains some ideas, but the reasoning is vague or partly wrong.', 'Explains why in their own words for most questions.', 'Explains clearly, connects ideas and could teach them to someone else.'] },
    { key: 'terminology', criterion: 'Use of lesson terms', levels: ['Does not use the lesson’s terms, or uses them wrongly.', 'Uses a few terms, some loosely or incorrectly.', 'Uses the lesson’s terms correctly.', 'Uses the terms precisely and naturally.'] },
    { key: 'application', criterion: 'Application', levels: ['Cannot apply the ideas to a question or example.', 'Applies ideas only with help or to the simplest cases.', 'Applies the ideas correctly to the questions asked.', 'Applies the ideas to new or tricky cases and checks the result.'] }
  ];
  const levels = ['Beginning', 'Developing', 'Proficient', 'Excellent'];

  // Score the session from what the learner actually wrote (prototype heuristic, no AI call).
  function assess(passages, history, covered, hints) {
    const answers = history.filter(m => m.role === 'learner' && !m.warmup);
    const verdicts = history.filter(m => m.role === 'tutor' && /^(That’s right|Got it|Let’s try|Let’s revisit)/.test(m.content));
    const right = verdicts.filter(m => /^(That’s right|Got it)/.test(m.content)).length;
    const wrong = verdicts.length - right;
    const prose = answers.filter(m => !m.order);
    const words = prose.map(m => (m.content.match(/[\p{L}\p{N}]+/gu) || []).length);
    const avg = words.length ? words.reduce((a, b) => a + b, 0) / words.length : 0;
    const termHits = prose.filter(m => {
      const topic = passages[m.topic];
      if (!topic) return false;
      const terms = (topic.title + ' ' + topic.fact).toLowerCase().match(/[\p{L}]{5,}/gu) || [];
      const text = m.content.toLowerCase();
      return terms.some(term => text.includes(term));
    }).length;
    const ratio = (n, d) => d ? n / d : 0;
    const band = (x, a, b, c) => x >= a ? 4 : x >= b ? 3 : x >= c ? 2 : 1;
    const level = {
      accuracy: verdicts.length ? band(ratio(right, verdicts.length), 0.9, 0.66, 0.34) : 1,
      understanding: band(avg, 22, 12, 5),
      terminology: prose.length ? band(ratio(termHits, prose.length), 0.8, 0.5, 0.2) : 1,
      application: covered.length ? Math.max(1, 4 - Math.min(2, wrong) - (hints > 1 ? 1 : 0)) : 1
    };
    const quote = key => {
      const pick = key === 'terminology' ? prose.find(m => passages[m.topic] && m.content.length > 12) : prose.slice().sort((a, b) => b.content.length - a.content.length)[0];
      return pick ? pick.content.replace(/\s+/g, ' ').slice(0, 90) + (pick.content.length > 90 ? '…' : '') : '';
    };
    const usedTerms = [...new Set(prose.flatMap(m => {
      const topic = passages[m.topic];
      if (!topic) return [];
      const text = m.content.toLowerCase();
      return ((topic.title + ' ' + topic.fact).toLowerCase().match(/[\p{L}]{6,}/gu) || []).filter(term => text.includes(term));
    }))].slice(0, 4);
    const evidence = {
      accuracy: right + ' of ' + verdicts.length + ' checked answers right',
      understanding: quote('understanding'),
      terminology: usedTerms.length ? 'Terms you used: ' + usedTerms.join(', ') : 'No reviewer terms found in your answers',
      application: covered.length + ' of ' + passages.length + ' topics covered · ' + wrong + (wrong === 1 ? ' retry' : ' retries') + ' · ' + hints + (hints === 1 ? ' hint' : ' hints')
    };
    const scores = rubric.map(item => ({ key: item.key, criterion: item.criterion, level: level[item.key], label: levels[level[item.key] - 1], description: item.levels[level[item.key] - 1], evidence: evidence[item.key] }));
    const strengths = [], improvements = [];
    if (level.accuracy >= 3) strengths.push('You got most answers right the first time.'); else improvements.push('Review the topics you had to retry before your next session.');
    if (level.understanding >= 3) strengths.push('You explained ideas in full sentences, in your own words.'); else improvements.push('Explain the “why”, not just the answer. Aim for two to four sentences.');
    if (level.terminology >= 3) strengths.push('You used the reviewer’s key terms correctly.'); else improvements.push('Use the exact terms from your reviewer when you explain.');
    if (hints === 0 && covered.length) strengths.push('You worked through the topics without hints.');
    else if (hints > 1) improvements.push('Try the question once more before asking for a hint.');
    return { scores, total: scores.reduce((sum, s) => sum + s.level, 0), max: scores.length * 4, strengths, improvements };
  }

  function sessions(workspace) {
    try {
      const all = JSON.parse(localStorage.getItem(storageKey)) || [];
      return all.filter(item => (item.workspace || '') === (workspace || '')).reverse();
    } catch { return []; }
  }

  function create(plan) {
    const fromReviewers = !!plan;
    const passages = plan ? plan.topics.map(topic => ({ ...topic, answers: [normal(topic.answer)] })) : samplePassages;
    return {
      lesson: plan || lesson, topics: passages.map(item => item.title), sources: [...new Set(passages.map(item => item.source))], save,
      activity: task => activities.build(passages[task.index], task),
      preview: (action, state) => response(passages, fromReviewers, action, state),
      request: (action, state, signal, onChunk) => request(passages, fromReviewers, action, state, signal, onChunk),
      practice: covered => practice(passages, fromReviewers, covered),
      hint: (task, used) => hint(passages[task.index], task, used),
      assess: (history, covered, hints) => assess(passages, history, covered, hints),
      rubric, levels, sessions
    };
  }

  window.rebyuGuidedDialogue = { ...create(), create };
})();
