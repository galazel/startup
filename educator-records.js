(function () {
  const KEY = 'rebyu-educator-enrollment-records-v1';
  const seed = [
    { id: 'ENR-1001', course: 0, name: 'Juan Dela Cruz', email: 'juan.dc@email.ph', enrolled: '2026-11-03', activity: 'Today', format: 'Online', status: 'Paid', amount: 6500, progress: 42, attendancePercent: 86, assessmentScore: 72 },
    { id: 'ENR-1002', course: 0, name: 'Bea Ramos', email: 'bea.r@email.ph', enrolled: '2026-11-05', activity: 'Yesterday', format: 'Hybrid', status: 'Paid', amount: 6500, progress: 67, attendancePercent: 92, assessmentScore: 81 },
    { id: 'ENR-1003', course: 0, name: 'Paolo Reyes', email: 'paolo.r@email.ph', enrolled: '2026-11-14', activity: 'Nov 14', format: 'Hybrid', status: 'Refunded', amount: 6500, progress: 5, attendancePercent: 58, assessmentScore: 44 },
    { id: 'ENR-1004', course: 0, name: 'Rico Bautista', email: 'rico.b@email.ph', enrolled: '2026-11-25', activity: 'Nov 25', format: 'Online', status: 'Paid', amount: 6500, progress: 12, attendancePercent: 63, assessmentScore: 56 },
    { id: 'ENR-2001', course: 1, name: 'Ana Lim', email: 'ana.lim@email.ph', enrolled: '2026-11-12', activity: 'Nov 12', format: 'Online', status: 'Paid', amount: 12000, progress: 21, attendancePercent: 88, assessmentScore: 70 },
    { id: 'ENR-2002', course: 1, name: 'Lia Mendoza', email: 'lia.m@email.ph', enrolled: '2026-11-20', activity: 'Nov 20', format: 'Hybrid', status: 'Paid', amount: 12000, progress: 33, attendancePercent: 95, assessmentScore: 76 },
    { id: 'ENR-3001', course: 2, name: 'Marco Villanueva', email: 'marco.v@email.ph', enrolled: '2026-10-28', activity: 'Oct 28', format: 'Online', status: 'Paid', amount: 8000, progress: 88, attendancePercent: 96, assessmentScore: 88 },
    { id: 'ENR-3002', course: 2, name: 'Kim Santos', email: 'kim.s@email.ph', enrolled: '2026-11-18', activity: 'Nov 18', format: 'Hybrid', status: 'Paid', amount: 8000, progress: 54, attendancePercent: 90, assessmentScore: 79 }
  ];
  const labels = ['LET Full Review 2027', 'Nursing Licensure (NLE) Review', 'Criminologist Licensure (CLE) Review', 'LET Secondary Math Major', 'Psychometrician Board Review'];
  // Demo assessment percentages by enrollment. Keep these independent of overall scores.
  const sampleTopics = [
    [['ENR-1001', 'ENR-1002', 'ENR-1004'], [
      ['Test construction and item analysis', 38, 52, 24],
      ['Circles: arcs and inscribed angles', 44, 78, 10],
      ['Literature: Philippine and world', 80, 48, 25],
      ['Quadratic functions', 63, 81, 27],
      ['Reading comprehension strategies', 88, 94, 71]
    ]],
    [['ENR-2001', 'ENR-2002'], [
      ['Medication calculations', 55, 65],
      ['Patient prioritization', 60, 85],
      ['Vital signs interpretation', 80, 70]
    ]],
    [['ENR-3001', 'ENR-3002'], [
      ['Evidence classification', 70, 55],
      ['Criminal procedure', 85, 65],
      ['Forensic science', 95, 70]
    ]]
  ];
  for (const [ids, topics] of sampleTopics) {
    ids.forEach((id, index) => {
      const row = seed.find(s => s.id === id);
      row.topicScores = Object.fromEntries(topics.map(([topic, ...scores]) => [topic, scores[index]]));
    });
  }
  function all() {
    try {
      const stored = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(stored)) return stored;
    } catch { /* Use the demo enrollment records if browser storage is unavailable. */ }
    return seed.map(row => ({ ...row }));
  }
  function save(rows) {
    try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch { /* The pages still work with in-memory demo data. */ }
  }
  function money(value) { return '₱' + Number(value || 0).toLocaleString('en-PH'); }
  function summary(rows) {
    return rows.reduce((s, row) => {
      if (row.status === 'Paid') { s.paidCount++; s.gross += Number(row.amount || 0); if (row.format === 'Online') s.online += Number(row.amount || 0); if (row.format === 'Hybrid') s.hybrid += Number(row.amount || 0);
        s.progressTotal += Number(row.progress || 0); s.attendanceTotal += Number(row.attendancePercent || 0); s.assessmentTotal += Number(row.assessmentScore || 0); s.metricCount++;
        if (Number(row.progress || 0) >= 100) s.completed++;
      }
      if (row.status === 'Refunded') s.refunds += Number(row.amount || 0);
      s.count++;
      return s;
    }, { count: 0, paidCount: 0, gross: 0, online: 0, hybrid: 0, refunds: 0, completed: 0, metricCount: 0, progressTotal: 0, attendanceTotal: 0, assessmentTotal: 0 });
  }
  function averages(s) { const n = s.metricCount || 1; return { completionRate: Math.round(s.completed * 100 / n), avgProgress: s.metricCount ? Math.round(s.progressTotal / n) : 0, attendanceRate: s.metricCount ? Math.round(s.attendanceTotal / n) : 0, avgAssessment: s.metricCount ? Math.round(s.assessmentTotal / n) : 0 }; }
  function courseNames() { return labels.slice(); }
  window.educatorRecords = { all, save, summary, averages, money, courseNames, storageKey: KEY };
})();
