(() => {
  const subjects = {
    Mathematics: {
      hero: '#FFF4D1',
      blurb: 'Arithmetic to geometry and data, the way college entrance and qualifying exams test it.',
      units: [
        ['Numbers & operations', ['Fractions, decimals & percents', 'Ratios and proportions', 'Exponents and radicals', 'Word problems'], 82],
        ['Algebra', ['Linear equations', 'Inequalities', 'Quadratic equations', 'Functions & graphs', 'Systems of equations'], 63],
        ['Geometry', ['Angles and triangles', 'Circles: arcs and inscribed angles', 'Area and perimeter', 'Solid figures', 'Coordinate geometry'], 38],
        ['Data & probability', ['Reading tables and graphs', 'Mean, median, mode', 'Counting principles', 'Probability'], 55],
        ['Problem solving', ['Number patterns', 'Logic puzzles', 'Time, rate and work'], 0],
      ],
    },
    Science: {
      hero: '#DDF5EF',
      blurb: 'Biology, chemistry, physics and earth science at entrance-exam depth.',
      units: [
        ['Biology', ['Cells', 'Genetics', 'Ecology', 'Human body systems'], 71],
        ['Chemistry', ['Matter and atoms', 'Stoichiometry', 'Acids and bases', 'Chemical reactions'], 52],
        ['Physics', ['Motion', 'Forces', 'Energy and work', 'Waves and light'], 60],
        ['Earth science', ['Rocks and minerals', 'Weather and climate', 'The solar system'], 81],
      ],
    },
  };

  const general = {
    hero: '#ECEDFF',
    blurb: 'Every topic the college entrance and qualifying exams cover, in order.',
    units: [
      ['Foundations', ['Core concepts', 'Key terms', 'Common question types'], 74],
      ['Building skills', ['Strategy 1', 'Strategy 2', 'Timed practice'], 58],
      ['Exam practice', ['Past-style questions', 'Trap answers', 'Speed drills'], 44],
    ],
  };

  function completedCount(lessons, mastery) {
    return mastery >= 80 ? lessons.length : Math.floor(lessons.length * mastery / 100);
  }

  function get(subject) {
    const data = Object.hasOwn(subjects, subject) ? subjects[subject] : general;
    const weakest = Math.min(...data.units.map(([, , mastery]) => mastery).filter(mastery => mastery > 0));
    const firstLesson = data.units[0][1][0];
    const nextUnit = data.units.findLast(([, lessons, mastery]) =>
      mastery === weakest && completedCount(lessons, mastery) < lessons.length
    );
    const nextLesson = nextUnit ? nextUnit[1][completedCount(nextUnit[1], nextUnit[2])] : firstLesson;
    return { ...data, weakest, firstLesson, nextLesson };
  }

  window.collegeSubjects = { get, completedCount };
})();
