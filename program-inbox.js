window.programInbox = (() => {
  const questions = {
    '0': [
      ['Difference between item difficulty and discrimination?', 'paolo.r', 'PR', 'Test construction and item analysis', 'LET Full Review · Batch A', '5 hrs ago', 'I keep mixing up p-value and D-index. Which one tells me if a question is too easy?'],
      ['Where is the Literature reviewer PDF?', 'liza.m', 'LM', 'Literature: Philippine and world', 'LET Full Review · Batch A', '2 days ago', 'The lesson says download the reviewer, but I can’t find the file.']
    ],
    '3': [
      ['How do I find the inscribed angle if only the arc is given?', 'kim.s', 'KS', 'Circles: arcs and inscribed angles', 'LET Math Major · Batch A', '1 hr ago', 'In the practice set, Q4 gives a 130° arc. Is the inscribed angle 130° or 65°? The lesson example only shows the central angle.'],
      ['Is the vertex form required in the LET?', 'mara.v', 'MV', 'Quadratic functions', 'LET Math Major · Batch A', 'yesterday', 'Will they ask us to convert standard form to vertex form, or just find the vertex?'],
    ]
  };
  const ANN0 = [['📌 ', 'Mock board exam moved to Saturday', 'LET Full Review 2027 · Batch A', 'Dec 1', 'The Module 2 mock board is now Saturday, Dec 6 at 8 AM. Same link, same 3-hour limit. Review Assessment of Learning first.', '186 of 212'], ['', 'New replay: Linear equations', 'LET Secondary Math Major · Batch A', 'Nov 29', 'Missed Saturday’s class? The replay is up under Algebra. Try the 10 practice items after watching.', '51 of 64', '']];
  const key = program => 'rebyu-inbox-bituin-' + program;
  function read(program) {
    const data = { replies:{}, resolved:{}, posted:[] };
    try { Object.assign(data, JSON.parse(localStorage.getItem(key(program)))); }
    catch { data.error='Unable to read messages in this browser.'; }
    const threads = questions[program] || [];
    const isOpen = i => !data.resolved[i] && !data.replies[i]?.length;
    const openCount = threads.filter((_,i)=>isOpen(i)).length;
    const sample = {'0':ANN0[0], '3':ANN0[1]}[program];
    const announcements = data.posted.concat(sample ? [sample] : [])
      .map(([pin,t,to,when,body,seen])=>({pin,t,to,when,body,seen}))
      .sort((a,b)=>Number(!!b.pin)-Number(!!a.pin));
    return {...data,threads,isOpen,openCount,announcements};
  }
  function save(program,changes) {
    const {replies,resolved,posted,error}=read(program);
    if(error) throw Error(error);
    localStorage.setItem(key(program),JSON.stringify({replies,resolved,posted,...changes}));
  }
  return {read,save};
})();
