(() => {
  const key = 'rebyu-blog-posts';
  const categories = ['Announcement', 'Article', 'Achievement', 'Other'];
  const guides = [
    {
      id: 'make-an-exam-review-plan',
      category: 'Study guide',
      title: 'Make an exam review plan you can actually follow',
      cover: './blog-review-plan.png',
      alt: 'A learner writing in a weekly planner at her desk',
      excerpt: 'Turn your exam coverage into a weekly plan that fits around your classes, work, and rest.',
      body: 'Start with the published exam coverage. List the topics and take a short diagnostic or sample quiz to see where you hesitate. Pick two weak topics to work on this week, then give a stronger topic a shorter refresh.\n\nPut the sessions on your calendar. Give each one a finish line, such as answering ten ratio problems and reviewing every mistake. Leave a buffer slot for a missed day so one change does not disrupt the whole week.\n\nAt the end of the week, try a short mixed quiz. Use the questions you still miss to choose your next topics. Adjust the plan to fit your progress and the time you have.'
    },
    {
      id: 'after-a-mock-exam',
      category: 'Exam practice',
      title: 'What to do after a mock exam',
      excerpt: 'Use your missed answers to decide what to practice next.',
      body: 'Set aside time to review a mock exam while your reasoning is still fresh. For each missed question, write down whether you misunderstood the concept, missed a detail, or ran short on time. Check the questions you guessed correctly too.\n\nPick a recurring mistake and practice a few similar questions without your notes. Write down a cue to help you spot that mistake next time. Then try a new set a few days later and see if the pattern changes.'
    },
    {
      id: 'make-flashcards',
      category: 'Study skills',
      title: 'Turn your notes into useful flashcards',
      excerpt: 'Write small, specific prompts you can answer from memory.',
      body: 'Give each card a single task. A weak card asks you to list everything about a topic. A stronger card asks when to use one formula, what a term means, or how to recognize an exception.\n\nSay or write your answer before flipping the card. Set the difficult cards aside for another round and mix in examples that test when to apply what you know.'
    },
    {
      id: 'exam-week-checklist',
      category: 'Exam day',
      title: 'An exam-week checklist',
      excerpt: 'Make time for final review and check the details you need on exam day.',
      body: 'Check the official exam instructions for your schedule, venue, identification, allowed materials, and arrival time. Plan your route and pack what you need the day before.\n\nKeep your final sessions focused. Review a handful of recurring mistakes, try a short timed set, and leave room for sleep. If your exam has several sections, read the instructions for each one before using a pacing strategy.'
    }
  ];

  function listSaved() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function write(posts) {
    try {
      localStorage.setItem(key, JSON.stringify(posts));
      return true;
    } catch {
      return false;
    }
  }

  function publish({ category, title, body, cover, alt }) {
    title = title.trim();
    body = body.trim();
    if (!categories.includes(category) || !title || !body || title.length > 120 || body.length > 8000) return false;
    return write([{ id: crypto.randomUUID(), category, title, body, cover, alt, date: new Date().toISOString() }, ...listSaved()]);
  }

  window.rebyuBlog = {
    categories,
    list: () => [...listSaved().map(post => ({ ...post, editable: true })), ...guides],
    publish,
    unpublish: id => write(listSaved().filter(post => post.id !== id))
  };
})();
