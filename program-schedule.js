window.programSchedule = (() => {
  const key = id => 'rebyu-live-bituin-' + id;
  const seeds = {
    '0': [
      ['Reading comprehension strategies','2027-01-11','18:00','19:30','Batch A · Weekday','Zoom'],
      ['Test construction and item analysis','2027-01-16','09:00','10:30','Batch B · Weekend','Google Meet']
    ],
    '3': [['Quadratic functions','2027-01-16','09:00','11:00','Batch A','Google Meet']]
  };
  function read(id) {
    const raw=localStorage.getItem(key(id));
    if (raw) return JSON.parse(raw);
    return (seeds[id]||[]).map(([title,date,start,end,batch,platform],i)=>({
      id:'sample-'+i,title,date,start,end,batch,platform,meeting:'',lesson:title
    }));
  }
  function save(id,item) {
    const rows=read(id).filter(s=>s.id!==item.id);
    localStorage.setItem(key(id),JSON.stringify([...rows,item]));
  }
  function sessions(id) {
    let rows;
    try { rows=read(id); } catch { return []; }
    return rows.map(s=>{
      const day=new Date(s.date+'T12:00:00');
      const past=Date.now()>=Date.parse(s.date+'T'+s.end+':00+08:00');
      const live=!past && Date.now()>=Date.parse(s.date+'T'+s.start+':00+08:00');
      const stamp=day.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
      return {...s,past,live,when:stamp+' · '+s.start+'–'+s.end,sort:s.date+s.start,
        day:day.toLocaleDateString('en-US',{month:'short'}),number:day.getDate()};
    }).sort((a,b)=>a.sort.localeCompare(b.sort));
  }
  function upcoming(programs) {
    return (programs ? programs.map(p=>p.portalCourse) : [0,3]).flatMap((index,i)=>{
      const dates=programCatalog.portalDates(index);
      const name=programCatalog.portalCourseDetails(index).programTitle || programs?.[i]?.name || ['LET Full Review 2027','LET Secondary Math Major'][i];
      return dates.ended?[]:sessions(String(index)+dates.run).filter(s=>!s.past).map(s=>({
        ...s,index,name,href:'InstCourses.dc.html?course='+i+'&tab=schedule'
      }));
    }).sort((a,b)=>a.sort.localeCompare(b.sort));
  }
  return {sessions,save,upcoming};
})();
