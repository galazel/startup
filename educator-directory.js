(() => {
  const list = [
    ['bituin', 'Bituin Review Hub', 'BR', 'Review Center', 'Quezon City', ['Online', 'Hybrid'], ['UPCAT', 'DOST-SEI', 'ACET'], 6, 2400, true, '#ECEDFF', 'about-study-group.webp',
      'Prepare for college entrance and scholarship exams with recorded lessons, live Q&A, and timed mock exams.'],
    ['migs', 'Sir Migs Math', 'SM', 'Independent Creator', '', ['Online'], ['Math', 'Civil Service'], 3, 1100, true, '#FFF4D1', 'program-covers/let-math.webp',
      'Work through math problems step by step, then practise with timed drills for entrance and civil service exams.'],
    ['lakas', 'Lakas Board Prep', 'LB', 'Review Center', 'Cebu City', ['Hybrid'], ['LET', 'Criminology'], 9, 3800, true, '#DDF5EF', 'program-covers/let.webp',
      'Review for the LET or criminology board exam with online study materials and in-person review sessions.'],
    ['ria', 'Ma’am Ria Reads', 'RR', 'Independent Creator', '', ['Online'], ['Reading', 'English'], 2, 640, false, '#FFEDDF', 'program-covers/upcat.webp',
      'Practise finding main ideas, making inferences, and spotting common grammar mistakes.'],
    ['agham', 'Agham Academy', 'AA', 'Review Center', 'Davao City', ['Online'], ['DOST-SEI', 'Science'], 5, 1900, true, '#ECEDFF', 'program-covers/nursing.webp',
      'Build a foundation in science and work through practice questions for the DOST-SEI scholarship exam.'],
    ['jun', 'Kuya Jun Chem', 'KJ', 'Independent Creator', '', ['Online'], ['Chemistry', 'Nursing'], 4, 980, true, '#FFF4D1', 'program-covers/civil-service.webp',
      'Review chemistry fundamentals and solve worked problems on moles, reactions, and stoichiometry.'],
  ].map(([id, name, initials, kind, place, formats, tags, programs, learners, verified, color, cover, description]) => ({
    id, name, initials, kind, place, formats, tags, programs, learners, verified, color, cover, description,
    location: [kind, place].filter(Boolean).join(' · '),
    formatBadges: formats.map(label => ({ label, className: label === 'Hybrid' ? 'edu-format edu-format--hybrid' : 'edu-format' })),
    learnerLabel: learners >= 1000 ? (learners / 1000) + 'k' : String(learners),
    href: id === 'bituin' ? 'EducatorProfile.dc.html' : 'EducatorProfile.dc.html?educator=' + id,
  }));

  window.educatorDirectory = { list, get: id => list.find(educator => educator.id === id) || list[0] };
})();
