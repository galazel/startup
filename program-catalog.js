(function () {
  const list = [
    ['upcat-full','UPCAT Full Review 2027','UPCAT','#ECEDFF','₱4,500','Batch 3 · Jan–Jul · 48 lessons · 8 mock exams · live Q&A','Ma’am Bituin Santos','upcat','Hybrid','Quezon City branch',
      'Review language, mathematics, and science for college entrance exams.',
      [['Language and reading',16,'Main ideas','Vocabulary in context','Inference'],['Mathematics',16,'Ratios','Algebra','Geometry'],['Science',16,'Scientific reasoning','Biology','Physical science']],
      ['Identify the claim that the details of a passage work together to support.','A passage about buses and trains can make a broader point about public transportation.','Which detail supports the claim that shade cools schoolyards?','Temperatures were lower under the trees.','The school opened in June.'],
      ['Online', 'Hybrid']],
    ['acet-math','ACET Math Sprint','ACET','#FFF4D1','₱1,200','6 weeks · 18 lessons · 3 mock exams','Sir Migs Reyes','civil-service','Online','',
      'Build speed and confidence in arithmetic, algebra, and timed problem-solving.',
      [['Arithmetic',6,'Ratios and proportions','Percentages','Fractions'],['Algebra',6,'Linear equations','Word problems'],['Timed practice',6,'Estimation','Mixed problems']],
      ['Keep quantities in the same order. Multiply or divide both sides of a ratio by the same number.','If 2 pens cost ₱30, 4 pens at the same rate cost ₱60.','If 3 notebooks cost ₱90, what do 5 cost?','₱150','₱180']],
    ['dost-science','DOST-SEI Science Intensive','DOST','#DDF5EF','₱3,200','Feb–May · 30 lessons · 4 mock exams','Ma’am Bituin Santos','let-math','Online','',
      'Study scientific reasoning, life and Earth science, and physical science.',
      [['Scientific reasoning',10,'Variables and fair tests','Interpreting findings'],['Life and Earth science',10,'Cells and ecosystems','Earth systems'],['Physical science',10,'Matter','Energy and motion']],
      ['Vary the factor you are testing and keep other conditions the same.','To compare the effect of light on plant growth, give each plant the same amount of water.','In a test of light and plant growth, what should stay the same?','The amount of water','The amount of light']],
    ['reading-bootcamp','Reading Comprehension Bootcamp','READ','#FFEDDF','₱950','4 weeks · 12 lessons','Ma’am Ria Cruz','upcat','Online','',
      'Practise finding main ideas, drawing inferences, and checking evidence.',
      [['Foundations',4,'Main idea and purpose','Supporting details'],['Reading closely',4,'Inference','Tone'],['Exam practice',4,'Timed passages','Answer review']],
      ['Choose the main idea that accounts for the passage as a whole.','A passage about bike lanes and safer crossings may make a broader point about safer streets.','What should a main idea capture?','The point connecting the supporting details','Only the first detail']]
  ].map(([id, name, tag, bg, price, meta, instructor, cover, format, venue, description, outline, sample, formats = [format]]) => ({
    id, name, tag, bg, price, meta, instructor, cover: 'program-covers/' + cover + '.webp', description, sample,
    educatorId: 'bituin', format, formats, venue,
    units: outline.map(([name, count, ...topics]) => ({ name, count, topics }))
  }));

  const enrollmentKey = 'rebyu-program-enrollments';
  function enrollmentRecords() {
    try {
      const records = JSON.parse(localStorage.getItem(enrollmentKey) || '[]');
      return Array.isArray(records) ? records : [];
    } catch {
      return [];
    }
  }

  const enrollmentId = record => typeof record === 'string' ? record : record?.id;
  const delivery = (program, format) => {
    const selected = program.formats.includes(format) ? format : program.format;
    return { format: selected, venue: selected === 'Hybrid' ? program.venue : '' };
  };

  function enrolled() {
    const records = enrollmentRecords();
    return list.flatMap(program => {
      const record = records.find(entry => enrollmentId(entry) === program.id);
      return record ? [{ ...program, ...delivery(program, record.format) }] : [];
    });
  }

  function enroll(id, format) {
    const program = list.find(entry => entry.id === id);
    if (!program || !program.formats.includes(format ?? program.format)) return false;
    const records = enrollmentRecords();
    if (records.some(record => enrollmentId(record) === id)) return false;
    const selectedFormat = format ?? program.format;
    localStorage.setItem(enrollmentKey, JSON.stringify([...records, { id, format: selectedFormat }]));
    const workspaceName = 'Bituin Review Hub · ' + program.name;
    const workspaceKey = 'rebyu_ws_' + workspaceName;
    try {
      if (!localStorage.getItem(workspaceKey)) {
        localStorage.setItem(workspaceKey, JSON.stringify({
          for: 'Review program',
          color: '#3B3FD8',
          files: [],
          programId: program.id,
          programName: program.name,
          educator: 'Bituin Review Hub',
          format: selectedFormat,
          createdFromEnrollment: true
        }));
      }
    } catch {}
    return true;
  }

  function diagnostic(id) {
    const saved = localStorage.getItem('rebyu-program-diagnostic-' + id);
    return saved === null ? null : Number(saved);
  }

  function saveDiagnostic(id, score) {
    localStorage.setItem('rebyu-program-diagnostic-' + id, String(score));
  }

  const forEducator = educatorId => list.filter(program => program.educatorId === educatorId);
  const formatLabel = program => [program.format, program.venue].filter(Boolean).join(' · ');
  const formatBadge = format => format === 'Hybrid' ? 'edu-format edu-format--hybrid' : 'edu-format';

  // Course IDs here correspond to the educator portal's existing course routes.
  const portalDefaults = [
    { format: 'Hybrid', venue: 'Quezon City branch' },
    { format: 'Online', venue: '' },
    { format: 'Online', venue: '' },
    { format: 'Online', venue: '' },
    { format: 'Online', venue: '' },
  ];
  function portalDelivery(courseIndex) {
    const fallback = portalDefaults[courseIndex] ?? portalDefaults[3];
    try {
      const saved = JSON.parse(localStorage.getItem('rebyu-course-delivery-' + courseIndex));
      if (saved && typeof saved.venue === 'string') return { format: 'Online or Hybrid', venue: saved.venue };
    } catch {
      // Unavailable storage or an invalid draft falls back to the sample program.
    }
    return { format: 'Online or Hybrid', venue: fallback.format === 'Hybrid' ? fallback.venue : '' };
  }

  function savePortalDelivery(courseIndex, _format, venue) {
    localStorage.setItem('rebyu-course-delivery-' + courseIndex, JSON.stringify({
      format: 'Both', venue: typeof venue === 'string' ? venue.trim() : '',
    }));
  }

  const portalBasePrices = [6500, 12000, 8000, 3500, 7500];
  function portalPrices(courseIndex, educatorId = 'bituin') {
    const fallback = portalBasePrices[courseIndex] ?? portalBasePrices[3];
    try {
      const saved = JSON.parse(localStorage.getItem('rebyu-course-prices-' + educatorId + '-' + courseIndex));
      if (saved && Number.isFinite(Number(saved.online)) && Number.isFinite(Number(saved.hybrid))) {
        return { online: Number(saved.online), hybrid: Number(saved.hybrid) };
      }
    } catch { /* Use the sample course price when storage is unavailable. */ }
    return { online: fallback, hybrid: fallback };
  }

  function savePortalPrices(courseIndex, online, hybrid, educatorId = 'bituin') {
    const prices = { online: Number(online), hybrid: Number(hybrid) };
    if (!Object.values(prices).every(value => Number.isFinite(value) && value >= 0)) return;
    localStorage.setItem('rebyu-course-prices-' + educatorId + '-' + courseIndex, JSON.stringify(prices));
  }

  function portalCourseDetails(courseIndex, educatorId = 'bituin', fallback = {}) {
    try {
      const saved = JSON.parse(localStorage.getItem('rebyu-course-details-' + educatorId + '-' + courseIndex) || '{}');
      return { ...fallback, ...saved };
    } catch { return { ...fallback }; }
  }

  function savePortalCourseDetails(courseIndex, details, educatorId = 'bituin') {
    const previous = portalCourseDetails(courseIndex,educatorId);
    localStorage.setItem('rebyu-course-details-' + educatorId + '-' + courseIndex, JSON.stringify({...previous,...details}));
  }

  function portalDates(index, educator = 'bituin') {
    const defaults = {0:['2027-01-11','2027-09-26'],3:['2027-01-11','2027-03-07'],100:['2027-02-01','2027-04-30'],101:['2027-03-06','2027-06-26']};
    const [startDate='',endDate=''] = defaults[index] || [];
    const dates = portalCourseDetails(index,educator,{startDate,endDate});
    const display = value => {
      const date = new Date(value+'T12:00:00');
      return Number.isFinite(+date) ? date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : 'Not set';
    };
    const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Manila'}).format(new Date());
    const ended = !!dates.endDate && dates.endDate < today;
    return {ended,run:dates.run || '',today,startDate:dates.startDate,endDate:dates.endDate,start:display(dates.startDate),end:display(dates.endDate)};
  }
  window.programCatalog = { portalDates, list, forEducator, formatLabel, formatBadge, delivery, enrolled, enroll, diagnostic, saveDiagnostic, portalDelivery, savePortalDelivery, portalPrices, savePortalPrices, portalCourseDetails, savePortalCourseDetails };
})();
