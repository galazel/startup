(() => {
  const lesson = { id: 'circles-inscribed-angles', title: 'Circles: arcs and inscribed angles' };
  const samplePassages = [
    { title: 'Vertex on the circle', source: 'Lesson introduction', fact: 'An inscribed angle has its vertex on the circle. A central angle has its vertex at the center.', question: 'Where is the vertex of an inscribed angle?', answers: ['on the circle', 'on the circumference', 'on its circumference', 'on the edge'], hint: 'Look at point C in the lesson diagram. Is it at the center or on the circumference?' },
    { title: 'The half-arc rule', source: 'Lesson worked example', fact: 'The inscribed angle measures half of the intercepted arc.', question: 'An inscribed angle intercepts a 130° arc. What angle does it make?', answers: ['65', 'sixty-five', 'sixty five'], hint: 'Which operation would take half of the intercepted arc?' },
    { title: 'Angles on the same arc', source: 'Lesson quick check', fact: 'Inscribed angles that intercept the same arc have the same measure.', question: 'Two inscribed angles intercept the same arc. One is 35°. What is the other?', answers: ['35', 'thirty-five', 'thirty five'], hint: 'Both angles intercept the same arc. Apply the half-arc rule to each one.' }
  ];
  const reference = { source: 'Lesson key points', fact: 'An angle inscribed in a semicircle is 90°.' };
  const storageKey = 'rebyu-lesson-dialogue-sessions';
  const actions = new Set(['start', 'reply', 'summary']);
  const normal = text => text.toLowerCase().replace(/\s+/g, ' ').trim();
  const matches = (reply, answer) => {
    if (/^\d+$/.test(answer)) {
      const numbers = reply.match(/[+-]?\d+(?:\.\d+)?/g) || [];
      return numbers.length > 0 && Number(numbers[numbers.length - 1]) === Number(answer);
    }
    return reply.includes(answer) && !reply.includes('not ' + answer);
  };

  function response(lessonPassages, fromReviewers, action, { index = 0, covered = [], history = [] } = {}) {
    if (!actions.has(action)) throw new Error('Unsupported dialogue action.');
    const context = history.slice(-40);
    const topic = lessonPassages[index];
    if (action === 'start') {
      const first = lessonPassages[0];
      if (!first) throw new Error('Add a reviewer to begin.');
      return { text: (fromReviewers ? 'Let’s start with your reviewers. ' : 'Let’s start with the lesson diagram. ') + first.question, source: first.source, index: 0, covered: [] };
    }
    if (action === 'summary') {
      const learnt = lessonPassages.filter((_, i) => covered.includes(i));
      const incomplete = lessonPassages.find((_, i) => !covered.includes(i));
      const summary = learnt.length ? learnt.map(item => item.fact + (fromReviewers ? ' [' + item.source + ']' : '')).join('\n') : 'You ended the dialogue before completing a question.';
      return { text: summary + (incomplete ? '\nNext review: ' + incomplete.title + '.' : fromReviewers ? '' : '\n' + reference.fact), source: fromReviewers ? incomplete?.source || learnt[0]?.source : reference.source, index, covered };
    }
    if (!topic) throw new Error('The lesson topics are complete. Open the summary.');
    const latest = context[context.length - 1];
    if (latest?.role !== 'learner' || !latest.content?.trim()) throw new Error('Enter a reply to continue.');
    const answer = normal(latest.content);
    const correct = topic.answers.some(option => matches(answer, option)) || (fromReviewers && similar(answer, topic.answers[0]));
    if (!correct) {
      const previous = context[context.length - 2];
      const hint = previous?.content === topic.hint ? topic.fact + ' Try applying that idea to the question.' : topic.hint;
      return { text: hint, source: topic.source, index, covered };
    }
    const next = lessonPassages[index + 1];
    const explanation = 'That’s right. ' + topic.fact;
    const text = next ? explanation + '\n\nFrom ' + next.source + ': ' + next.question : explanation + '\n\nYou covered all the topics. Open the summary to review your takeaways.';
    return { text, source: topic.source, index: index + 1, covered: [...covered, index] };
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
    const chunks = result.text.match(/\S+\s*/g) || [];
    for (let i = 0; i < chunks.length; i += 3) {
      await new Promise(resolve => setTimeout(resolve, 160));
      if (signal.aborted) throw new DOMException('Reply cancelled.', 'AbortError');
      onChunk(chunks.slice(i, i + 3).join(''));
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

  function create(plan) {
    const fromReviewers = !!plan;
    const passages = plan ? plan.topics.map(topic => ({
      ...topic, answers: [normal(topic.answer)],
      hint: 'Think about the wording in ' + topic.source + '. The answer starts with “' + topic.answer.slice(0, Math.min(12, Math.ceil(topic.answer.length / 3))) + '…”.'
    })) : samplePassages;
    return {
      lesson: plan || lesson, topics: passages.map(item => item.title), sources: [...new Set(passages.map(item => item.source))], save,
      request: (action, state, signal, onChunk) => request(passages, fromReviewers, action, state, signal, onChunk),
      practice: covered => practice(passages, fromReviewers, covered)
    };
  }

  window.rebyuGuidedDialogue = { ...create(), create };
})();
