// Shared preview storage. Keep learner submissions separate from instructor writes.
window.hybridWork = (() => {
  const learner = 'juan.dc@email.ph';
  const key = program => 'rebyu-instructor-tools-ana-' + program;
  const submissionKey = (program,task,id) => 'rebyu-work-' + JSON.stringify([String(program),task,id]);
  const safeLink = value => {
    try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
    catch { return ''; }
  };
  function read(program) {
    const saved = JSON.parse(localStorage.getItem(key(program)) || 'null');
    if (saved) return saved;
    const tasks = String(program)==='0' ? [{id:'let-reflection',title:'Design a reading check',due:'2027-01-25',points:10,
      note:'Write a short passage and two questions that check understanding. Explain what each question measures.',grades:{}}] : [];
    return {tasks,links:[]};
  }
  function work(program,task,id) {
    const saved = JSON.parse(localStorage.getItem(submissionKey(program,task,id)) || 'null');
    return saved && {...saved,url:safeLink(saved.url),stamp:new Date(saved.time).toLocaleString('en-PH',{dateStyle:'medium',timeStyle:'short'})};
  }
  function submit(program,task,text,url,files=[]) {
    if (/^\d+$/.test(program)) {
      const dates=programCatalog.portalDates(Number(program));
      if(dates.ended || dates.run) throw Error('Ended');
    }
    const current = read(program).tasks.find(t=>t.id===task);
    if (!current || Number.isFinite(current.grades[learner]?.score)) throw Error('Assignment closed');
    localStorage.setItem(submissionKey(program,task,learner),JSON.stringify({text,url:safeLink(url),files,time:Date.now()}));
  }
const samples = [
['Bea Ramos', 'BR', '#ECEDFF', 'LET', 78, '82%', 'today', 'Item analysis', 'On track', 96, 'Nov 12'],
['Paolo Reyes', 'PR', '#FFEDDF', 'LET', 41, '49%', 'yesterday', 'Test construction and item analysis', 'At risk', 70, 'Nov 12'],
['Liza Mendoza', 'LM', '#FFF4D1', 'LET', 55, '0% · forfeited', '2 days ago', 'Literature: Philippine and world', 'Integrity', 81, 'Nov 14'],
['Kim Santos', 'KS', '#F0F2F7', 'MATH', 22, '—', '9 days ago', 'Quadratic functions', 'Inactive', 40, 'Nov 20'],
['Jon Dela Paz', 'JD', '#FFEDDF', 'LET', 36, '52%', 'today', 'Assessment of Learning', 'At risk', 88, 'Nov 12'],
['Mara Villanueva', 'MV', '#DDF5EF', 'MATH', 64, '71%', 'today', 'Circles: arcs and inscribed angles', 'On track', 92, 'Nov 20']
];

  const extra = {
    3:[['Nina Cruz','NC','#DDF5EF','nina.c',5,'54%','Linear equations']],
    100:[['Eli Ramos','ER','#DDF5EF','eli.r',6,'48%','Grammar and usage'],['Mia Flores','MF','#FFEDDF','mia.f',4,'51%','Algebra essentials']],
    101:[['Jade Tan','JT','#ECEDFF','jade.t',4,'47%','Principles of assessment'],['Leo Garcia','LG','#FFF4D1','leo.g',5,'55%','Item analysis'],['Ana Yu','AY','#DDF5EF','ana.y',3,'45%','Test construction']]
  };
  function progressSample(person) {
    return samples.find(r=>r[0]===person.name);
  }
  for(const rows of Object.values(extra)) for(const [name,ini,bg,,lessons,mock,weak] of rows)
    samples.push([name,ini,bg,'',Math.round(lessons/15*100),mock,'yesterday',weak,'At risk',70,'Nov 20']);
  function roster(index) {
    const additional=(extra[index]||[]).map(([name,ini,bg,id,lessons,mock])=>[name,ini,bg,id+'@[EMAIL]','Batch A','Nov 20','yesterday',lessons,mock]);
    if (index!==0 && index!==3) return additional.length && !programCatalog.portalDates(index).run ? additional : [];
    const BASE_LEARNERS = index === 0 ? [
    ['Bea Ramos', 'BR', '#ECEDFF', 'bea.ramos@[EMAIL]', 'Batch A · Weekday', 'Nov 12', 'today', 12, '82%'],
    ['Paolo Reyes', 'PR', '#FFEDDF', 'paolo.reyes@[EMAIL]', 'Batch A · Weekday', 'Nov 12', 'yesterday', 6, '49%'],
    ['Liza Mendoza', 'LM', '#FFF4D1', 'liza.m@[EMAIL]', 'Batch A · Weekday', 'Nov 14', '2 days ago', 8, 'Forfeited'],
    ['Jon Dela Paz', 'JD', '#FFEDDF', 'jon.dp@[EMAIL]', 'Batch B · Weekend', 'Nov 15', 'today', 5, '52%'],
    ['Carla Uy', 'CU', '#DDF5EF', 'carla.uy@[EMAIL]', 'Batch B · Weekend', 'Nov 15', '3 days ago', 9, '—']] : [
    ['Mara Villanueva', 'MV', '#DDF5EF', 'mara.v@[EMAIL]', 'Batch A', 'Nov 20', 'today', 3, '71%'],
    ['Kim Santos', 'KS', '#F0F2F7', 'kim.s@[EMAIL]', 'Batch A', 'Nov 20', '9 days ago', 1, '—']];
    BASE_LEARNERS.push(...additional);
    if (index===0 || localStorage.getItem('rebyu-let-math-joined')==='yes') {
      BASE_LEARNERS.push(['Juan Dela Cruz','JD','#ECEDFF',learner,index===0?'Batch A · Weekday':'Batch A','Dec 1','today',0,'—']);
    }
    if(programCatalog.portalDates(index).run) BASE_LEARNERS.length=0;
    return BASE_LEARNERS;
  }
  function person(l,batch=l[4]) {
    return {id:l[3],name:l[0],ini:l[1],bg:l[2],progress:Math.round(l[7]/15*100),mock:l[8],active:l[6],joined:l[5],batch};
  }
  return {learner,key,read,work,submit,safeLink,roster,person,progressSample};
})();
