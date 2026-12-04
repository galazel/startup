(() => {
  const activities = [
    ['Myth or fact', 'recall', '✓', 'Spot facts and misconceptions.', 'A statement appears; swipe or tap Myth or Fact. Wrong calls show why.'],
    ['Sorting & categorizing', 'organize', '▦', 'Drag items into the right groups.', 'Terms from your files are dropped into two to four labelled buckets.'],
    ['Sequencing', 'organize', '⇅', 'Put steps or events in the correct order.', 'Drag the cards into order; correct positions lock in green.'],
    ['Fill in the blank', 'recall', '✎', 'Complete missing terms and ideas.', 'Key terms are blanked from a passage; pick from a word list.'],
    ['Crossword puzzle', 'words', '#', 'Use lesson clues to fill an interlocking word grid.', 'Clues come from definitions in your files.'],
    ['Hangman', 'words', '?', 'Guess a keyword from its definition.', 'Six wrong letters and the round ends. The definition is the hint.'],
    ['Unscramble', 'words', '⤨', 'Rearrange letters to reveal a term.', 'Tap letters in order; a hint shows after two tries.'],
    ['Matching pairs', 'organize', '⇄', 'Connect lesson terms with their definitions.', 'Draw lines between two columns, or flip cards to find pairs.'],
    ['Branching story', 'decision', 'Y', 'Make choices and explore different outcomes.', 'A short scenario; each choice leads to a new step and feedback.'],
    ['Simulation / role-play', 'decision', '◎', 'Make decisions within a budget and other constraints.', 'You play a role and spend limited resources; the outcome is scored.'],
    ['Two truths and a lie', 'decision', '!', 'Find the false statement in each group of three.', 'Three statements per round; pick the lie and see the explanation.']
  ];
  const categories = { recall: ['Recall', '#2F5BD8', '#E7EEFF'], organize: ['Organize', '#7C4DDB', '#F1EAFF'], words: ['Word games', '#B07800', '#FFF4D1'], decision: ['Decision & scenario', '#C2185B', '#FFE4EE'], timed: ['Timed recall', '#D9561A', '#FFEDDF'] };
  window.rebyuStudyActivities = { activities, categories };
})();
