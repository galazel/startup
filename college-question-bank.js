(() => {
  const bank = {
    English: [
      [2, 'Key terms', 'Which word is closest in meaning to “meticulous”?', ['Hasty', 'Very careful', 'Generous', 'Uncertain'], 1],
      [1, 'Core concepts', 'Which sentence uses the correct present-tense verb?', ['The bird sings.', 'The bird sing.', 'The birds sings.', 'I sings.'], 0],
      [2, 'Common question types', 'Complete the sentence: “Neither of the answers ___ correct.”', ['are', 'were being', 'is', 'have been'], 2],
      [3, 'Trap answers', 'Which sentence clearly identifies who was walking?', ['Walking home, the rain surprised Mara.', 'Walking home, Mara was surprised by the rain.', 'Walking home, there was rain.', 'Walking home, the street flooded.'], 1],
      [3, 'Past-style questions', 'In “If I had known, I would have called,” what does the speaker imply?', ['They knew and called.', 'They will call later.', 'They knew but forgot to call.', 'They did not know and did not call.'], 3],
    ],
    Mathematics: [
      [2, 'Circles: arcs and inscribed angles', 'An inscribed angle intercepts an arc of 130°. What is the angle?', ['130°', '65°', '260°', '50°'], 1],
      [1, 'Fractions, decimals & percents', 'What is 20% of 80?', ['4', '8', '16', '20'], 2],
      [2, 'Linear equations', 'Solve 3x − 7 = 11.', ['x = 4', 'x = 6', 'x = 12', 'x = 18'], 1],
      [3, 'Probability', 'A bag contains 3 red and 2 blue marbles. Two are drawn without replacement. What is the probability that both are red?', ['3/10', '6/25', '9/25', '3/5'], 0],
      [3, 'Area and perimeter', 'A rectangle has a perimeter of 34 cm and an area of 60 cm². What are its side lengths?', ['6 cm and 10 cm', '5 cm and 12 cm', '4 cm and 15 cm', '3 cm and 20 cm'], 1],
    ],
    Science: [
      [2, 'Cells', 'Which organelle produces most of the ATP in a typical animal cell?', ['Nucleus', 'Ribosome', 'Mitochondrion', 'Golgi apparatus'], 2],
      [1, 'Weather and climate', 'What is the change from liquid water to water vapor called?', ['Condensation', 'Freezing', 'Melting', 'Evaporation'], 3],
      [2, 'Stoichiometry', 'How many moles of O₂ react with 4 mol of H₂ in 2H₂ + O₂ → 2H₂O?', ['1 mol', '2 mol', '4 mol', '8 mol'], 1],
      [3, 'Forces', 'A cart of fixed mass experiences twice the net force it did before. What happens to its acceleration?', ['It halves.', 'It doubles.', 'It stays the same.', 'It quadruples.'], 1],
      [3, 'Ecology', 'A learner compares plant growth under two light levels. Which design isolates the effect of light?', ['Change both light and watering.', 'Use different species for each light level.', 'Use the same species and watering at both light levels.', 'Give brighter plants a different fertilizer.'], 2],
    ],
    'Reading Comprehension': [
      [2, 'Core concepts', '“The library lends books, offers internet access, and hosts evening classes.” What is the main idea?', ['The library lends books only.', 'Evening classes are expensive.', 'The library offers several community services.', 'Internet access is available only at night.'], 2],
      [1, 'Common question types', '“The last bus had left, so Lina called for a ride.” Why did Lina call?', ['She wanted to change the bus route.', 'She needed another way home.', 'She had already reached home.', 'She was driving the bus.'], 1],
      [2, 'Key terms', '“Although the path was muddy, the team continued hiking.” What does “although” signal?', ['A contrast', 'A cause', 'A definition', 'A time order'], 0],
      [3, 'Trap answers', '“More residents cycled after the lane opened. Fuel prices also rose that month.” Which conclusion follows from the evidence?', ['The bike lane alone caused the increase.', 'Fuel prices alone caused the increase.', 'Cycling increased, but the evidence does not isolate the cause.', 'The bike lane had no effect.'], 2],
      [3, 'Past-style questions', '“The upgrade took months, but the shorter queues suggest it was worth the wait.” How does the writer view the upgrade?', ['Entirely negatively', 'Favorably despite the delay', 'As a change with no effect', 'As too recent to judge'], 1],
    ],
    Filipino: [
      [2, 'Past-style questions', 'Sino ang sumulat ng “Florante at Laura”?', ['José Rizal', 'Francisco Balagtas', 'Lope K. Santos', 'Apolinario Mabini'], 1],
      [1, 'Key terms', 'Alin ang kasingkahulugan ng “masaya”?', ['Malungkot', 'Tahimik', 'Maligaya', 'Mabagal'], 2],
      [2, 'Core concepts', 'Alin ang pang-abay sa pangungusap na “Mabilis na tumakbo si Ana”?', ['Mabilis', 'Tumakbo', 'Ana', 'Si'], 0],
      [3, 'Common question types', 'Aling pangungusap ang wastong gumagamit ng “nang”?', ['Kumain siya nang mangga.', 'Bumili siya nang lapis.', 'Tumakbo siya nang mabilis.', 'May dala siyang nang libro.'], 2],
      [3, 'Trap answers', 'Anong tayutay ang ginamit sa “Sumasayaw ang mga dahon sa hangin”?', ['Pagtutulad', 'Pagmamalabis', 'Pagwawangis', 'Pagsasatao'], 3],
    ],
    'Abstract Reasoning': [
      [2, 'Core concepts', 'Continue the pattern: ▲, ■, ▲▲, ■■, ▲▲▲, …', ['■■', '■■■', '▲▲▲▲', '▲■▲'], 1],
      [1, 'Core concepts', 'Continue the pattern: ○, □, ○, □, …', ['△', '□□', '○', '□'], 2],
      [2, 'Common question types', 'Continue the pattern: 2, 6, 12, 20, …', ['26', '28', '30', '32'], 2],
      [3, 'Past-style questions', 'Continue the letter pairs: AZ, BY, CX, DW, …', ['EX', 'EV', 'EU', 'FV'], 1],
      [3, 'Trap answers', 'Continue the sequence: ↑, →, ←, ↓, ↑, … The turns alternate between 90° and 180° clockwise.', ['←', '↓', '→', '↑'], 2],
    ],
  };
  const subjects = Object.keys(bank);
  const types = {
    mc: 'Multiple Choice', ma: 'Multiple Answer', tf: 'True or False', sa: 'Short Answer', mp: 'Shared situation · multiple items',
    fb: 'Fill in the Blanks', de: 'Descriptive', ps: 'Problem Solving', pr: 'Programming', dg: 'Diagram',
  };
  const written = new Set(['de', 'ps', 'pr', 'dg']);
  const initialKinds = ['mc'];
  const supplements = [
    ['English', 'ma', 'Core concepts', 'Which words are verbs?', { choices: ['Think', 'Quiet', 'Write', 'Notebook'], keys: [0, 2] }],
    ['English', 'tf', 'Key terms', '“Quickly” is an adverb.', { choices: ['True', 'False'], answer: 0 }],
    ['English', 'sa', 'Key terms', 'What is the opposite of “temporary”?', { accepted: ['permanent', 'lasting'] }],
    ['English', 'fb', 'Common question types', '“The learners ___ already finished.” Enter the verb.', { blanks: [['have']] }],
    ['English', 'de', 'Strategy 1', 'Explain how a topic sentence helps a reader.', { model: 'It introduces the main point so the reader can connect the supporting details to it.' }],
    ['Mathematics', 'ma', 'Counting principles', 'Which of these numbers are prime?', { choices: ['21', '23', '27', '29'], keys: [1, 3] }],
    ['Mathematics', 'tf', 'Area and perimeter', 'Every square is a rectangle.', { choices: ['True', 'False'], answer: 0 }],
    ['Mathematics', 'sa', 'Functions & graphs', 'What is the slope of y = 3x − 2?', { accepted: ['3', '+3'] }],
    ['Mathematics', 'fb', 'Fractions, decimals & percents', 'Complete the two blanks: 0.25 = ___/100 = ___%.', { blanks: [['25'], ['25', '25%']] }],
    ['Mathematics', 'ps', 'Circles: arcs and inscribed angles', 'Find the area of a circle with radius 6 cm. Show your steps.', { model: 'Use A = πr². With r = 6 cm, the area is 36π cm².' }],
    ['Mathematics', 'pr', 'Word problems', 'Write a function that returns the average of two numbers.', { model: 'Example in Python:\ndef average(a, b):\n    return (a + b) / 2' }],
    ['Mathematics', 'dg', 'Angles and triangles', 'Sketch or describe a triangle and label its three vertices and one exterior angle.', { model: 'Draw triangle ABC, extend BC to D, and label angle ACD as the exterior angle at C.' }],
    ['Science', 'ma', 'Energy and work', 'Which of these are renewable energy sources?', { choices: ['Sunlight', 'Coal', 'Wind', 'Natural gas'], keys: [0, 2] }],
    ['Science', 'tf', 'Waves and light', 'Sound can travel through a vacuum.', { choices: ['True', 'False'], answer: 1 }],
    ['Science', 'sa', 'Cells', 'Name the process in which plants use light energy to make sugars.', { accepted: ['photosynthesis'] }],
    ['Science', 'fb', 'Matter and atoms', 'Complete the statement: A solid becomes a liquid through ___.', { blanks: [['melting', 'fusion']] }],
    ['Science', 'de', 'Motion', 'Explain how a controlled experiment can test how the angle of a ramp affects the speed of a toy car.', { model: 'Change the ramp angle while using the same toy car and surface. Measure its speed over the same distance at each angle.' }],
    ['Science', 'ps', 'Motion', 'A runner travels 100 meters in 20 seconds. Find the average speed and show your work.', { model: 'Average speed = distance ÷ time = 100 m ÷ 20 s = 5 m/s.' }],
    ['Science', 'dg', 'Weather and climate', 'Represent the water cycle with labeled arrows between at least three stages.', { model: 'Surface water → evaporation → condensation in clouds → precipitation → collection at the surface.' }],
    ['Reading Comprehension', 'tf', 'Core concepts', 'A passage’s supporting details can help identify its main idea.', { choices: ['True', 'False'], answer: 0 }],
    ['Reading Comprehension', 'de', 'Past-style questions', 'A school opened its library on Saturdays after surveying students. What evidence would help determine whether the longer hours met students’ needs?', { model: 'Compare weekend visits and student feedback before and after the change, while taking the previous opening schedule into account.' }],
    ['Filipino', 'sa', 'Key terms', 'Ano ang kasingkahulugan ng “mabilis”?', { accepted: ['matulin', 'maliksi'] }],
    ['Filipino', 'fb', 'Common question types', 'Kumpletuhin ang salawikain: “Kung may tiyaga, may ___.”', { blanks: [['nilaga']] }],
    ['Abstract Reasoning', 'pr', 'Common question types', 'Write a function that returns the next number in the sequence 2, 4, 8, 16, … given the current number.', { model: 'Return the current number times two. For example: return current * 2.' }],
    ['Abstract Reasoning', 'dg', 'Core concepts', 'Represent the repeating pattern circle, square, triangle with two full cycles.', { model: '○ → □ → △ → ○ → □ → △' }],
    ['Mathematics', 'mp', 'Soil mechanics', 'A triaxial test is performed on a cohesionless soil. The sample fails under a confining pressure σ₃ = 250 kPa and an axial deviator stress Δσd = 400 kPa.', { items: [
      { stem: 'Determine the soil’s angle of internal friction.', choices: ['20°', '26°', '35°', '45°'], answer: 1 },
      { stem: 'Determine the shear stress, in kPa, at the failure plane.', choices: ['179 kPa', '200 kPa', '361 kPa', '450 kPa'], answer: 0 },
      { stem: 'Determine the normal stress, in kPa, on the failure plane.', choices: ['200 kPa', '361 kPa', '450 kPa', '650 kPa'], answer: 1 },
    ] }],
  ];
  const durations = [0, 30, 45, 60, 90, 120];
  const mocksKey = 'rebyu-college-mock-exams';

  function questionsFor(selected = subjects, kinds = initialKinds, lessonQuotas = {}) {
    const regular = subjects.filter(subject => selected.includes(subject)).flatMap(subject =>
      bank[subject].map(([difficulty, lesson, stem, choices, answer], index) => ({
        id: subject + ':' + index, subject, lesson, difficulty, stem, choices, answer, kind: 'mc', type: types.mc,
      }))
    );
    const extras = supplements.map(([subject, kind, lesson, stem, data], index) => ({
      id: 'type:' + index, subject, kind, lesson, stem, type: types[kind], difficulty: 2, ...data,
    }));
    return [...regular, ...extras].filter(({ subject, kind, lesson }) =>
      selected.includes(subject) && kinds.includes(kind) && (!lessonQuotas[subject] || Object.hasOwn(lessonQuotas[subject], lesson)));
  }

  function nextQuestion(pool, served, grade, quotas, lessonQuotas = {}) {
    const seen = new Set(served.map(question => question.id));
    const servedCounts = new Map();
    served.forEach(question => servedCounts.set(question.subject, (servedCounts.get(question.subject) || 0) + 1));
    const underLessonQuota = ({ subject, lesson }) => {
      const lessons = lessonQuotas[subject];
      return !lessons || served.filter(question => question.subject === subject && question.lesson === lesson).length < lessons[lesson];
    };
    const remaining = pool.filter(question => !seen.has(question.id) && underLessonQuota(question)
      && (!quotas || (servedCounts.get(question.subject) || 0) < quotas[question.subject]));
    const seenKinds = new Set(served.map(question => question.kind));
    const untried = remaining.filter(question => !seenKinds.has(question.kind));
    const candidates = untried.length ? untried : remaining;
    const nextSubject = candidates.reduce((least, question) =>
      (servedCounts.get(question.subject) || 0) < (servedCounts.get(least) || 0) ? question.subject : least,
      candidates[0]?.subject);
    const prior = served.findLastIndex(question => question.subject === nextSubject);
    const lastGrade = prior === -1 ? null : grade(prior);
    const step = lastGrade === null ? 0 : lastGrade ? 1 : -1;
    const target = Math.max(1, Math.min(3, prior === -1 ? 2 : served[prior].difficulty + step));
    const used = kind => served.filter(question => question.kind === kind).length;
    return candidates.filter(question => question.subject === nextSubject).sort((a, b) =>
      used(a.kind) - used(b.kind) || Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target)
    )[0];
  }

  function isCorrect(question, state, index) {
    if (written.has(question.kind)) return null;
    const normal = value => String(value ?? '').trim().replace(/\s+/g, ' ').normalize('NFC').toLowerCase();
    if (question.kind === 'mp') return question.items.every((item, itemIndex) => state.subanswers?.[index]?.[itemIndex] === item.answer);
    if (question.kind === 'sa') return question.accepted.some(answer => normal(answer) === normal(state.texts[index]));
    if (question.kind === 'fb') return question.blanks.every((answers, i) =>
      answers.some(answer => normal(answer) === normal(state.blanks?.[index]?.[i])));
    if (question.kind === 'ma') {
      const picked = Object.keys(state.multi[index] || {}).filter(key => state.multi[index][key]).map(Number);
      return picked.length === question.keys.length && picked.every(key => question.keys.includes(key));
    }
    return state.answers[index] === question.answer;
  }

  function fixedQuestions(pool, count, difficulty, quotas) {
    const target = difficulty === 'Easy' ? 1 : difficulty === 'Exam-level' ? 3 : 2;
    const questions = [...pool].sort((a, b) => Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target));
    const slots = quotas ? Object.entries(quotas).flatMap(([subject, size]) => Array(size).fill(subject)) : Array(count).fill(null);
    const selected = Array(slots.length).fill(null);
    const fits = (question, index) => !slots[index] || slots[index] === question.subject;
    const placeKind = (kind, visited) => {
      const empty = slots.findIndex((_, index) => !selected[index] && !visited.has(index)
        && questions.some(question => question.kind === kind && fits(question, index)));
      if (empty !== -1) {
        selected[empty] = questions.find(question => question.kind === kind && fits(question, empty));
        return true;
      }
      for (let i = 0; i < slots.length; i++) {
        if (visited.has(i)) continue;
        const match = questions.find(question => question.kind === kind && fits(question, i));
        if (!match) continue;
        visited.add(i);
        if (selected[i] && placeKind(selected[i].kind, visited)) {
          selected[i] = match;
          return true;
        }
      }
      return false;
    };
    for (const kind of new Set(questions.map(question => question.kind))) placeKind(kind, new Set());
    const used = new Set(selected.filter(Boolean).map(question => question.id));
    for (let i = 0; i < slots.length; i++) {
      if (selected[i]) continue;
      const next = questions.find(question => !used.has(question.id) && fits(question, i));
      if (!next) continue;
      used.add(next.id);
      selected[i] = next;
    }
    return selected.filter(Boolean);
  }

  function specFrom(params, mock) {
    const selected = mock?.selected ?? subjects.filter(subject => params.getAll('subject').includes(subject));
    const count = Number(mock?.count ?? params.get('items'));
    const minutes = Number(mock?.minutes ?? params.get('minutes') ?? 60);
    const difficulty = mock?.difficulty || 'Adaptive';
    const lessonQuotas = mock?.lessonQuotas || {};
    const pool = mock?.questions ?? questionsFor(selected, mock?.kinds, lessonQuotas);
    if (!Number.isInteger(count) || count < 1 || count > pool.length || !durations.includes(minutes)) return null;
    const name = mock?.name || (params.get('name') || '').trim().slice(0, 100) || 'Mock exam';
    const quotas = mock?.quotas;
    if (quotas) {
      const sizes = Object.entries(quotas);
      if (sizes.reduce((sum, [, size]) => sum + size, 0) !== count || sizes.some(([subject, size]) =>
        !Number.isInteger(size) || size < 1 || size > pool.filter(question => question.subject === subject).length)) return null;
    }
    for (const [subject, lessons] of Object.entries(lessonQuotas)) {
      const sizes = Object.entries(lessons);
      if (sizes.reduce((sum, [, size]) => sum + size, 0) !== quotas?.[subject] || sizes.some(([lesson, size]) =>
        !Number.isInteger(size) || size < 1 || size > pool.filter(question => question.subject === subject && question.lesson === lesson).length)) return null;
    }
    const list = difficulty === 'Adaptive' ? null : fixedQuestions(pool, count, difficulty, quotas);
    if (list && list.length !== count) return null;
    if (list && mock?.opt?.shuffle) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    return { name, selected, count, minutes, pool, list, difficulty, quotas, lessonQuotas };
  }

  function attemptHref({ id, name, selected, count, minutes, difficulty, method }) {
    if (difficulty !== 'Adaptive') return 'MockExam.dc.html?' + new URLSearchParams({ mock: id, ...(method && { bank: '1' }) });
    const params = new URLSearchParams({ adaptive: '1', name, items: count, minutes });
    if (id) params.set('mock', id);
    if (method) params.set('bank', '1');
    selected.forEach(subject => params.append('subject', subject));
    return 'MockExam.dc.html?' + params;
  }

  function mocks() {
    try {
      const records = JSON.parse(localStorage.getItem(mocksKey));
      return Array.isArray(records) ? records : [];
    } catch {
      return [];
    }
  }

  function saveMock(spec) {
    const records = mocks();
    const previous = records.find(record => record.id === spec.id);
    const mock = { ...previous, ...spec, id: previous?.id || crypto.randomUUID(), createdAt: previous?.createdAt || Date.now() };
    localStorage.setItem(mocksKey, JSON.stringify([mock, ...records.filter(record => record.id !== mock.id)]));
    return mock;
  }

  function recordScore(id, score) {
    const mock = mocks().find(record => record.id === id);
    if (!mock) return;
    saveMock({
      ...mock, completedAt: Date.now(),
      bestScore: score === null ? mock.bestScore : Math.max(mock.bestScore ?? 0, score),
    });
  }

  window.collegeQuestionBank = { subjects, types, written, initialKinds, questionsFor, nextQuestion, isCorrect, specFrom, attemptHref, mocks, saveMock, recordScore };
})();
