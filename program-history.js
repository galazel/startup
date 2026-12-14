window.programHistory = (() => {
  const removedKey = 'rebyu-archived-assignments-ana-bituin';
  function snapshot(index, educator='bituin') {
    const dates=programCatalog.portalDates(index,educator);
    const details=programCatalog.portalCourseDetails(index,educator);
    const records=educatorRecords.all().filter(r=>r.course===index && (r.run||'')===dates.run);
    const key=String(index)+dates.run;
    const tools=hybridWork.read(key);
    const tasks=tools.tasks.map(t=>({...t,work:hybridWork.work(key,t.id,hybridWork.learner)}));
    return {index,id:key,dates,records,tasks,links:tools.links,roster:hybridWork.roster(index).map(l=>hybridWork.person(l)),
      name:details.programTitle || educatorRecords.courseNames()[index],
      enrolled:dates.run?records.length:[812,426,655,0,0][index],prices:programCatalog.portalPrices(index,educator)};
  }
  function list(instructor) {
    const removed=instructor ? JSON.parse(localStorage.getItem(removedKey)||'[]') : [];
    return (instructor?[0,3]:[0,1,2,3,4]).flatMap(index=>{
      const details=programCatalog.portalCourseDetails(index);
      const history=details.history||[];
      return programCatalog.portalDates(index).ended ? [snapshot(index),...history] : history;
    }).filter(item=>!removed.includes(item.id)).sort((a,b)=>b.dates.endDate.localeCompare(a.dates.endDate));
  }
  function renew(index,startDate,endDate,educator='bituin') {
    const previous=snapshot(index,educator);
    if (!previous.dates.ended || !startDate || startDate<=previous.dates.endDate || endDate<startDate || endDate<previous.dates.today)
      throw Error('Invalid batch dates');
    const details=programCatalog.portalCourseDetails(index,educator);
    programCatalog.savePortalCourseDetails(index,{startDate,endDate,run:'-'+Date.now(),history:[previous,...(details.history||[])]},educator);
  }
  function remove(id) {
    const removed=JSON.parse(localStorage.getItem(removedKey)||'[]');
    localStorage.setItem(removedKey,JSON.stringify([...new Set([...removed,id])]));
  }
  return {list,renew,remove};
})();
