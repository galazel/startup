(() => {
  const bank = {
    English: [
      [2, 'Which word is closest in meaning to “meticulous”?', ['Hasty', 'Very careful', 'Generous', 'Uncertain'], 1],
      [1, 'Which sentence uses the correct present-tense verb?', ['The bird sings.', 'The bird sing.', 'The birds sings.', 'I sings.'], 0],
      [2, 'Complete the sentence: “Neither of the answers ___ correct.”', ['are', 'were being', 'is', 'have been'], 2],
      [3, 'Which sentence clearly identifies who was walking?', ['Walking home, the rain surprised Mara.', 'Walking home, Mara was surprised by the rain.', 'Walking home, there was rain.', 'Walking home, the street flooded.'], 1],
      [3, 'In “If I had known, I would have called,” what does the speaker imply?', ['They knew and called.', 'They will call later.', 'They knew but forgot to call.', 'They did not know and did not call.'], 3],
    ],
    Mathematics: [
      [2, 'An inscribed angle intercepts an arc of 130°. What is the angle?', ['130°', '65°', '260°', '50°'], 1],
      [1, 'What is 20% of 80?', ['4', '8', '16', '20'], 2],
      [2, 'Solve 3x − 7 = 11.', ['x = 4', 'x = 6', 'x = 12', 'x = 18'], 1],
      [3, 'A bag contains 3 red and 2 blue marbles. Two are drawn without replacement. What is the probability that both are red?', ['3/10', '6/25', '9/25', '3/5'], 0],
      [3, 'A rectangle has a perimeter of 34 cm and an area of 60 cm². What are its side lengths?', ['6 cm and 10 cm', '5 cm and 12 cm', '4 cm and 15 cm', '3 cm and 20 cm'], 1],
    ],
    Science: [
      [2, 'Which organelle produces most of the ATP in a typical animal cell?', ['Nucleus', 'Ribosome', 'Mitochondrion', 'Golgi apparatus'], 2],
      [1, 'What is the change from liquid water to water vapor called?', ['Condensation', 'Freezing', 'Melting', 'Evaporation'], 3],
      [2, 'How many moles of O₂ react with 4 mol of H₂ in 2H₂ + O₂ → 2H₂O?', ['1 mol', '2 mol', '4 mol', '8 mol'], 1],
      [3, 'A cart of fixed mass experiences twice the net force it did before. What happens to its acceleration?', ['It halves.', 'It doubles.', 'It stays the same.', 'It quadruples.'], 1],
      [3, 'A learner compares plant growth under two light levels. Which design isolates the effect of light?', ['Change both light and watering.', 'Use different species for each light level.', 'Use the same species and watering at both light levels.', 'Give brighter plants a different fertilizer.'], 2],
    ],
    'Reading Comprehension': [
      [2, '“The library lends books, offers internet access, and hosts evening classes.” What is the main idea?', ['The library lends books only.', 'Evening classes are expensive.', 'The library offers several community services.', 'Internet access is available only at night.'], 2],
      [1, '“The last bus had left, so Lina called for a ride.” Why did Lina call?', ['She wanted to change the bus route.', 'She needed another way home.', 'She had already reached home.', 'She was driving the bus.'], 1],
      [2, '“Although the path was muddy, the team continued hiking.” What does “although” signal?', ['A contrast', 'A cause', 'A definition', 'A time order'], 0],
      [3, '“More residents cycled after the lane opened. Fuel prices also rose that month.” Which conclusion follows from the evidence?', ['The bike lane alone caused the increase.', 'Fuel prices alone caused the increase.', 'Cycling increased, but the evidence does not isolate the cause.', 'The bike lane had no effect.'], 2],
      [3, '“The upgrade took months, but the shorter queues suggest it was worth the wait.” How does the writer view the upgrade?', ['Entirely negatively', 'Favorably despite the delay', 'As a change with no effect', 'As too recent to judge'], 1],
    ],
    Filipino: [
      [2, 'Sino ang sumulat ng “Florante at Laura”?', ['José Rizal', 'Francisco Balagtas', 'Lope K. Santos', 'Apolinario Mabini'], 1],
      [1, 'Alin ang kasingkahulugan ng “masaya”?', ['Malungkot', 'Tahimik', 'Maligaya', 'Mabagal'], 2],
      [2, 'Alin ang pang-abay sa pangungusap na “Mabilis na tumakbo si Ana”?', ['Mabilis', 'Tumakbo', 'Ana', 'Si'], 0],
      [3, 'Aling pangungusap ang wastong gumagamit ng “nang”?', ['Kumain siya nang mangga.', 'Bumili siya nang lapis.', 'Tumakbo siya nang mabilis.', 'May dala siyang nang libro.'], 2],
      [3, 'Anong tayutay ang ginamit sa “Sumasayaw ang mga dahon sa hangin”?', ['Pagtutulad', 'Pagmamalabis', 'Pagwawangis', 'Pagsasatao'], 3],
    ],
    'Abstract Reasoning': [
      [2, 'Continue the pattern: ▲, ■, ▲▲, ■■, ▲▲▲, …', ['■■', '■■■', '▲▲▲▲', '▲■▲'], 1],
      [1, 'Continue the pattern: ○, □, ○, □, …', ['△', '□□', '○', '□'], 2],
      [2, 'Continue the pattern: 2, 6, 12, 20, …', ['26', '28', '30', '32'], 2],
      [3, 'Continue the letter pairs: AZ, BY, CX, DW, …', ['EX', 'EV', 'EU', 'FV'], 1],
      [3, 'Continue the sequence: ↑, →, ←, ↓, ↑, … The turns alternate between 90° and 180° clockwise.', ['←', '↓', '→', '↑'], 2],
    ],
  };
  const subjects = Object.keys(bank);
  const durations = [0, 30, 45, 60, 90, 120];
  const mocksKey = 'rebyu-college-mock-exams';

  function questionsFor(selected) {
    return subjects.filter(subject => selected.includes(subject)).flatMap(subject =>
      bank[subject].map(([difficulty, stem, choices, answer], index) => ({
        id: subject + ':' + index, subject, difficulty, stem, choices, answer, type: 'Multiple choice',
      }))
    );
  }

  function nextQuestion(pool, served, answers) {
    const seen = new Set(served.map(question => question.id));
    const remaining = pool.filter(question => !seen.has(question.id));
    const servedCounts = new Map();
    served.forEach(question => servedCounts.set(question.subject, (servedCounts.get(question.subject) || 0) + 1));
    const nextSubject = remaining.reduce((least, question) =>
      (servedCounts.get(question.subject) || 0) < (servedCounts.get(least) || 0) ? question.subject : least,
    remaining[0]?.subject);
    const prior = served.findLastIndex(question => question.subject === nextSubject);
    const lastAnswer = answers[prior];
    const step = lastAnswer === undefined ? 0 : lastAnswer === served[prior].answer ? 1 : -1;
    const target = Math.max(1, Math.min(3, prior === -1 ? 2 : served[prior].difficulty + step));
    return remaining.filter(question => question.subject === nextSubject).sort((a, b) =>
      Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target)
    )[0];
  }

  function specFrom(params) {
    const selected = subjects.filter(subject => params.getAll('subject').includes(subject));
    const count = Number(params.get('items'));
    const minutes = Number(params.get('minutes') ?? 60);
    const pool = questionsFor(selected);
    if (!Number.isInteger(count) || count < 1 || count > pool.length || !durations.includes(minutes)) return null;
    return { name: (params.get('name') || '').trim().slice(0, 100) || 'Adaptive mock exam', selected, count, minutes, pool };
  }

  function attemptHref({ id, name, selected, count, minutes, difficulty }) {
    if (difficulty !== 'Adaptive') return 'MockExam.dc.html?mock=' + encodeURIComponent(id);
    const params = new URLSearchParams({ adaptive: '1', name, items: count, minutes });
    if (id) params.set('mock', id);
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
    saveMock({ ...mock, bestScore: Math.max(mock.bestScore ?? 0, score) });
  }

  window.collegeQuestionBank = { questionsFor, nextQuestion, specFrom, attemptHref, mocks, saveMock, recordScore };
})();
