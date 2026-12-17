// Topic-specific examples for the bundled reviewers. Free responses are checked
// against a model answer by the learner, so paraphrases and Taglish work too.
(() => {
  const labels = {
    mistake: 'Spot the mistake', teach: 'Teach a confused classmate', apply: 'Apply it',
    order: 'Arrange the steps', compare: 'Compare two ideas', simple: 'Explain it simply',
    review: 'Reviewer question'
  };
  const examples = {
    'mole ratio': {
      mistake: '“In 2H₂ + O₂ → 2H₂O, 4 mol of H₂ makes 2 mol of water with excess oxygen because I divide by 2.”',
      teach: 'I see a 2 in front of H₂ and another little 2 after H. Can I use either one for the mole ratio?',
      why: 'Why can’t I change the little 2 to balance the equation? What would change about the molecule?',
      apply: 'In 2H₂ + O₂ → 2H₂O, you have 4 mol of H₂ and excess oxygen. How many moles of water can you make?',
      number: 4, solution: '4 mol of water. The coefficients give 2 mol H₂O for every 2 mol H₂, so 4 × 2 ÷ 2 = 4.',
      order: 'Find the moles of water produced from 3 mol of oxygen with excess hydrogen.',
      steps: ['Balance the equation as 2H₂ + O₂ → 2H₂O.', 'Read the H₂O to O₂ ratio as 2 to 1.', 'Multiply 3 mol O₂ by 2 mol H₂O per mol O₂.', 'Report the yield as 6 mol H₂O.'],
      compare: 'How is a mole ratio different from a mass ratio?',
      contrast: 'Coefficients compare moles. For a mass ratio, multiply each coefficient by its substance’s molar mass. H₂ and O₂ react in a 2 to 1 mole ratio but roughly a 1 to 8 mass ratio.',
      explanation: 'The numbers in front count molecules or moles. The little numbers tell us which atoms are in each molecule. Changing one changes the substance.',
      simple: 'Parang recipe ang balanced equation. Sinasabi ng malalaking numero sa unahan kung ilang mol ng bawat sangkap ang kailangan.'
    },
    'limiting reactant': {
      mistake: '“The substance with the fewest moles always runs out first.”',
      teach: 'I have more hydrogen than oxygen in moles. Doesn’t that mean oxygen must run out first?',
      why: 'Why does the equation matter if I already know how many moles I have?',
      apply: 'For 2H₂ + O₂ → 2H₂O, you have 6 mol H₂ and 2 mol O₂. How many moles of water can form at most?',
      number: 4, solution: '4 mol of water. The oxygen runs out after reacting with 4 mol of the hydrogen.',
      order: 'Find the limiting reactant for 6 mol H₂ and 2 mol O₂.',
      steps: ['Balance the equation as 2H₂ + O₂ → 2H₂O.', 'Divide each amount by its coefficient. H₂ gives 6 ÷ 2 and O₂ gives 2 ÷ 1.', 'Compare the results. Oxygen allows 2 batches and hydrogen allows 3.', 'Conclude that oxygen runs out first.'],
      compare: 'How do a limiting reactant and an excess reactant differ?',
      contrast: 'The limiting reactant runs out and stops the reaction. Some of the excess reactant is left over.',
      explanation: 'Divide each amount in moles by its coefficient. The smallest result limits how many complete batches can react.',
      simple: 'If each sandwich needs two slices of bread and one egg, four slices and three eggs make only two sandwiches. Bread runs out first.'
    },
    'mole conversion formula': {
      mistake: '“To get moles, I multiply the mass in grams by the molar mass.”',
      teach: 'I know the mass in grams. Isn’t that already the number of moles?',
      why: 'Why can equal masses of different substances have different numbers of moles?',
      apply: 'A sample has a mass of 36 g and a molar mass of 18 g/mol. How many moles are in it?',
      number: 2, solution: '2 mol. Divide 36 g by 18 g/mol.',
      order: 'Convert 36 g to moles using a molar mass of 18 g/mol.',
      steps: ['Write n = mass ÷ molar mass.', 'Substitute 36 g ÷ (18 g/mol).', 'Cancel grams and divide 36 by 18.', 'Report 2 mol.'],
      compare: 'How are mass and molar mass different?',
      contrast: 'Mass measures the whole sample in grams. Molar mass tells us the mass of one mole in grams per mole.',
      explanation: 'Divide the sample mass by the mass of one mole. How heavy one mole is depends on the substance.'
    },
    weathering: {
      mistake: '“A river carrying loose sand downstream is an example of weathering.”',
      teach: 'A rock cracked and the pieces stayed put. How could that count as weathering if nothing moved?',
      why: 'Why would carrying those pieces down a stream have a different name?',
      apply: 'Ice splits a rock. Later, a stream carries the pieces away. Which part is weathering, and why?',
      solution: 'Ice splitting the rock is weathering. The stream moving the pieces is erosion.',
      order: 'Show how freezing water can split a rock.',
      steps: ['Rainwater enters a crack.', 'The trapped water freezes and expands.', 'Repeated freezing widens the crack.', 'A piece of rock breaks off.'],
      compare: 'How can you tell weathering from erosion?',
      contrast: 'Weathering breaks rock down in place. Erosion carries the loose material away.',
      explanation: 'Weathering breaks rock down in place. Erosion carries the loose material away.'
    },
    'main idea': {
      mistake: '“I can always use the first sentence as the main idea, even when the rest of the paragraph is about something else.”',
      teach: 'I picked the most interesting fact in the paragraph. Isn’t that the main idea?',
      why: 'Why should my main idea fit the other details too?',
      apply: 'Trees shade streets, trap dust and give birds a home. Write the main idea in one sentence.',
      solution: 'Trees benefit cities in several ways. That statement covers all three examples.',
      order: 'Find the central point of a paragraph about city trees.',
      steps: ['Read the whole paragraph.', 'List details such as shade and cleaner air.', 'Find what those details have in common.', 'State the point that covers them all.'],
      compare: 'How does the main idea differ from a supporting detail?',
      contrast: 'The main idea is the central point. A detail gives evidence or an example that supports it.',
      explanation: 'The main idea ties the whole passage together. A single fact or first sentence may cover only part of it.'
    },
    'linear equation': {
      mistake: '“To solve 2x + 6 = 14, I subtract 6 on the left and get 2x = 14.”',
      teach: 'I want to get rid of the 6 in 2x + 6 = 14. Can I erase it on the left?',
      why: 'Why do the same thing to both sides if x is only on one side?',
      apply: 'Two tickets plus a ₱30 fee cost ₱150. How many pesos does one ticket cost?',
      number: 60, solution: '₱60. Subtract the ₱30 fee from ₱150, then divide ₱120 by 2.',
      order: 'Solve 2x + 6 = 14.',
      steps: ['Subtract 6 from both sides.', 'Simplify to 2x = 8.', 'Divide both sides by 2 to get x = 4.', 'Check that 2 × 4 + 6 = 14.'],
      compare: 'How is an equation different from an expression?',
      contrast: 'An expression represents a value. An equation says two expressions are equal.',
      explanation: 'Think of a balanced scale. Subtracting 6 from both sides keeps it balanced and leaves 2x = 8.'
    },
    'oral tradition': {
      mistake: '“A story can only survive for generations if someone writes it down first.”',
      teach: 'If my grandparents told me a story from memory, how can it be part of our literature?',
      why: 'Why does it matter that I tell it to someone else?',
      apply: 'Your aunt teaches you a riddle she learned from her mother. How could you keep this tradition going?',
      solution: 'Tell the riddle to someone else so it passes to another person through speech.',
      order: 'Trace how an oral story reaches a new generation.',
      steps: ['A storyteller recites an epic to a child.', 'The child learns the lines by listening.', 'Years later the child retells the epic to a new audience.', 'The new listeners pass it along in turn.'],
      compare: 'How is oral tradition different from written transmission?',
      contrast: 'Oral tradition passes stories through speech and listening. Written transmission uses recorded text.',
      explanation: 'Stories can survive through generations of people listening, remembering and retelling them.'
    },
    'inscribed angle': {
      mistake: '“An inscribed angle has its vertex at the center of a circle and equals its intercepted arc.”',
      teach: 'I drew the corner of my angle at the center. Is it an inscribed angle?',
      why: 'Why would moving the corner onto the circle change the angle for the same intercepted arc?',
      apply: 'A camera sits on a circular track. Its view intercepts a 100° arc on the opposite side. What is the inscribed angle in degrees?',
      number: 50, solution: '50°. An inscribed angle is half the measure of the intercepted arc, so 100° ÷ 2 = 50°.',
      order: 'Find the inscribed angle that intercepts a 100° arc.',
      steps: ['Check that the vertex lies on the circle.', 'Use the inscribed angle rule for that vertex.', 'Substitute 100° and divide by 2.', 'Report the angle as 50°.'],
      compare: 'How does an inscribed angle differ from a central angle on the same arc?',
      explanation: 'The inscribed angle has its vertex on the circle and measures half the arc. The central angle has its vertex at the center and measures the full arc.'
    },
    'central angle': {
      mistake: '“A central angle that intercepts an 80° arc measures 40°.”',
      teach: 'I learned to halve the arc. Can I use that trick at the center too?',
      why: 'Why should I check where the vertex is before choosing the rule?',
      apply: 'A wheel turns through an arc of 110°. How many degrees does a spoke turn about its center?',
      number: 110, solution: '110°. At the center, the angle equals the arc measure.',
      order: 'Find the angle subtended by a 110° arc at the center.',
      steps: ['Draw radii from the center to both endpoints.', 'Identify the angle between those radii as central.', 'Set its measure equal to the arc measure.', 'Report the central angle as 110°.'],
      compare: 'How does a central angle differ from an inscribed angle on the same arc?',
      explanation: 'The vertex of a central angle is at the center, so it measures the full arc. An inscribed angle has its vertex on the circle and measures half the arc.'
    },
    'same intercepted arc': {
      mistake: '“Two inscribed angles on the same arc have different measures because their vertices are in different places.”',
      teach: 'If I slide the vertex along the circle and keep the same intercepted arc, won’t my angle change?',
      why: 'Why does the half-arc rule give both angles the same value?',
      apply: 'Two inscribed angles intercept the same arc. One is 42°. What is the other in degrees?',
      number: 42, solution: '42°. Both angles measure half of the same arc.',
      order: 'Use the intercepted arc to find the second angle if the first is 42°.',
      steps: ['Double the first angle to find its arc.', 'Record the shared arc as 84°.', 'Halve that arc to get the second inscribed angle.', 'Report the second angle as 42°.'],
      compare: 'Compare two inscribed angles intercepting the same arc with two intercepting arcs of different measures.',
      explanation: 'Each inscribed angle measures half its intercepted arc. Equal arc measures give equal angles and different measures give different angles.'
    }
  };
  for (const key of ['vertex on the circle', 'the half-arc rule']) examples[key] = examples['inscribed angle'];
  examples['angles on the same arc'] = examples['same intercepted arc'];

  function build(topic, task) {
    const { title, fact, source, question } = topic;
    const name = title === source ? 'the idea in “' + fact + '”' : title;
    const example = Object.hasOwn(examples, title.toLowerCase()) ? examples[title.toLowerCase()] : {};
    const { kind, followUp } = task;
    const base = { label: labels[kind], source, model: example.explanation || fact };
    switch (kind) {
      case 'mistake':
        return { ...base, prompt: (example.mistake || '“I can explain ' + name + ' just by repeating its name. I don’t need to say what it means.”') + '\nWhat’s wrong here? Give a corrected explanation.' };
      case 'teach':
        return { ...base, prompt: followUp ? example.why || 'Why does that work? Can you walk me through one example?'
          : example.teach || 'I’m confused about ' + name + '. Can you teach it to me without using textbook language?' };
      case 'apply':
        return { ...base, prompt: example.apply || 'Think of a real situation where ' + name + ' matters. What would you do, and why?',
          model: example.solution || fact, number: example.number };
      case 'order':
        return { ...base, prompt: example.order || 'Put this explanation from ' + source + ' back in its original order.',
          steps: example.steps || excerptSteps(fact) };
      case 'compare':
        return { ...base, prompt: example.compare || 'Compare an example of ' + name + ' with a near miss. Which detail makes only one of them fit?',
          model: example.contrast || base.model };
      case 'simple':
        return { ...base, prompt: 'Explain ' + name + ' to a 10-year-old in one sentence. Taglish is welcome.', model: example.simple || fact };
      case 'review':
        return { ...base, prompt: question, model: fact };
      default: throw new Error('Unknown activity.');
    }
  }

  function excerptSteps(fact) {
    const words = fact.trim().split(/\s+/);
    const size = Math.ceil(words.length / 4);
    const parts = [];
    for (let i = 0; i < words.length; i += size) parts.push(words.slice(i, i + size).join(' '));
    return parts;
  }

  function scramble(steps) {
    const order = steps.map((_, i) => i);
    // Sattolo's shuffle moves every step away from its correct position.
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * i);
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  // Leave free prose to the learner. Only grade unambiguous numeric answers.
  function check(activity, reply, order) {
    if (activity.steps) return activity.steps.every((step, i) => activity.steps[order[i]] === step);
    if (activity.number === undefined) return null;
    const numeric = reply.trim().match(/^(?:x\s*=\s*)?₱?\s*([+-]?\d+(?:\.\d+)?)\s*(?:mol(?:es?)?(?:\s+(?:of\s+)?(?:water|H₂O|H2O))?|°|degrees?|pesos?)?[.!]?$/i);
    return numeric ? Number(numeric[1]) === activity.number : null;
  }

  function advance(queue, correct, confidence) {
    const [current, ...rest] = queue;
    if (correct) return rest;
    const position = confidence === 'Sure' ? 0 : confidence === 'Not sure' ? 1 : rest.length;
    rest.splice(position, 0, { index: current.index, kind: current.kind, retry: true });
    return rest;
  }

  window.rebyuDialogueActivities = { labels, build, scramble, check, advance };
})();
