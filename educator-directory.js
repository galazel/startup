(() => {
  const list = [
    ['bituin', 'Bituin Review Hub', 'BR', 'Review Center', 'Quezon City', ['Nursing', 'Engineering', 'LET', 'CPA'], 6, 2400, true, '#ECEDFF', 'about-study-group.webp',
      'Board exam reviews for nursing, civil and electrical engineering, the LET, criminology and CPA, with live Q&A and full mock boards.'],
    ['migs', 'Summit Math Review Center', 'SM', 'Review Center', '', ['Engineering Math', 'EE'], 3, 1100, true, '#FFF4D1', 'program-covers/let-math.webp',
      'Work through engineering math step by step, then practise with timed drills for the civil and electrical engineering boards.'],
    ['lakas', 'Lakas Board Prep', 'LB', 'Review Center', 'Cebu City', ['LET', 'Criminology'], 9, 3800, true, '#DDF5EF', 'program-covers/let.webp',
      'Review for the LET or criminology board exam with study materials, practice questions, and mock exams.'],
    ['ria', 'Rizal Reading Review Center', 'RR', 'Review Center', '', ['LET', 'English Major'], 2, 640, false, '#FFEDDF', 'program-covers/let.webp',
      'Review English and literature for the LET specialization, with practice sets after every lesson.'],
    ['agham', 'Agham Academy', 'AA', 'Review Center', 'Davao City', ['Nursing', 'Medical Technology'], 5, 1900, true, '#ECEDFF', 'program-covers/nursing.webp',
      'Board exam reviews for nursing and medical technology, with case questions, rationales and mock boards.'],
    ['jun', 'Keystone Chemistry Review Center', 'KC', 'Review Center', '', ['Chemical Engineering', 'Chemistry'], 4, 980, true, '#FFF4D1', 'program-covers/civil-engineering.webp',
      'Review chemistry and stoichiometry for the chemical engineering and chemist boards, with worked problems.'],
  ].map(([id, name, initials, kind, place, tags, programs, learners, verified, color, cover, description]) => ({
    id, name, initials, kind, place, tags, programs, learners, verified, color, cover, description,
    location: [kind, place].filter(Boolean).join(' · '),
    learnerLabel: learners >= 1000 ? (learners / 1000) + 'k' : String(learners),
    href: id === 'bituin' ? 'EducatorProfile.dc.html' : 'EducatorProfile.dc.html?educator=' + id,
  }));

  window.educatorDirectory = { list, get: id => list.find(educator => educator.id === id) || list[0] };
})();
