(function () {
  const list = [
    ["nle-review","Nursing Licensure Exam (NLE) Review","NLE","#DDF5EF","₱12,000","Batch 1 · May–Nov · 60 lessons · 6 mock exams · live Q&A","Ma’am Joy Santos","nursing","Hybrid","Quezon City branch","Review the five nursing practice areas with case-based questions, rationales and full-length mock boards.",[["Fundamentals of nursing",12,"Vital signs","Infection control","Medication administration"],["Community health nursing",12,"Epidemiology","Family health care"],["Care of mother and child",12,"Prenatal care","Pediatric nursing"],["Medical-surgical nursing",14,"Fluids and electrolytes","Perioperative care"],["Psychiatric nursing",10,"Therapeutic communication","Mental health disorders"]],["Open-ended responses invite the client to say more about their concern.","“What would you like to talk about first?” lets the client lead.","Which response is therapeutic?","“Tell me more about what worries you.”","“Don’t worry, you’ll be fine.”"],["Online","Hybrid"]],
    ["cele-review","Civil Engineering Licensure Exam Review","CE","#ECEDFF","₱15,000","Rolling enrollment · 72 lessons · 6 mock exams","Engr. Miguel Reyes","civil-engineering","Online","","Cover mathematics, hydraulics and structural design with worked solutions and timed board-style sets.",[["Mathematics, surveying and transportation",24,"Trigonometry","Surveying","Highway engineering"],["Hydraulics and geotechnical engineering",24,"Fluid mechanics","Soil mechanics"],["Structural design and construction",24,"Statics","Reinforced concrete","Steel design"]],["A simply supported beam with a load P at midspan has a maximum moment of PL/4.","For P = 20 kN and L = 6 m, the maximum moment is 30 kN·m.","What is the maximum moment for P = 40 kN and L = 4 m?","40 kN·m","80 kN·m"]],
    ["ee-review","Electrical Engineering Licensure Exam Review","EE","#FFF4D1","₱13,500","Batch 2 · Jun–Oct · 60 lessons · 5 mock exams","Engr. Carlo Mendoza","let-math","Online","","Review mathematics, engineering sciences and electrical engineering professional subjects with drills.",[["Mathematics",20,"Calculus","Differential equations"],["Engineering sciences and allied subjects",20,"Physics","Engineering economics"],["Electrical engineering professional subjects",20,"Circuits","Power systems","Machines"]],["Resistors in series add: the total resistance is the sum of each one.","A 4 Ω and a 6 Ω resistor in series give 10 Ω.","What is the total of 3 Ω, 5 Ω and 2 Ω in series?","10 Ω","1 Ω"]],
    ["let-review","LET Full Review (Secondary)","LET","#FFEDDF","₱6,500","Batch 3 · Jan–Sep · 54 lessons · 5 mock exams","Ana Santos","let","Hybrid","Cebu City branch","Prepare for General Education, Professional Education and your specialization with mock LETs.",[["General Education",20,"English and Filipino","Mathematics","Science"],["Professional Education",20,"Principles of teaching","Assessment of learning"],["Specialization",14,"Major subject review","Practice sets"]],["A table of specifications matches test items to learning objectives.","If 30% of the lessons cover fractions, about 30% of the items should too.","What does a table of specifications help a teacher do?","Match test items to the objectives taught","Decide which students passed"],["Online","Hybrid"]],
    ["cle-review","Criminologist Licensure Exam (CLE) Review","CLE","#ECEDFF","₱8,000","Rolling enrollment · 40 lessons · 4 mock exams","Sir Leo Cruz","civil-service","Online","","Study criminal law, law enforcement, criminalistics and investigation with case questions.",[["Criminal jurisprudence",10,"Criminal law","Rules of evidence"],["Law enforcement administration",10,"Police organization","Patrol operations"],["Criminalistics",10,"Fingerprint identification","Forensic ballistics"],["Crime detection and investigation",10,"Investigation basics","Interviewing"]],["Fingerprints are unique and do not change over a person’s life.","That is why prints found at a scene can identify a specific person.","Why are fingerprints useful for identification?","They are unique and permanent","They change with age"]],
    ["cpa-review","CPA Licensure Exam Review","CPA","#DDF5EF","₱14,000","Batch 1 · Jan–May · 64 lessons · 6 mock exams","Ma’am Ria Cruz","mock-exam-lessons","Online","","Work through financial accounting, auditing, taxation and law with problem sets and mock boards.",[["Financial accounting and reporting",16,"Conceptual framework","Inventories"],["Advanced financial accounting",16,"Business combinations","Consolidation"],["Auditing",16,"Audit evidence","Internal control"],["Taxation and business law",16,"Income tax","Contracts"]],["Inventories are measured at the lower of cost and net realizable value.","If cost is ₱500 and net realizable value is ₱450, the inventory is reported at ₱450.","Cost is ₱800 and net realizable value is ₱900. What amount is reported?","₱800","₱900"]]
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
