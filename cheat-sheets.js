(() => {
  const key = workspace => 'rebyu_cheat_sheet_' + workspace;
  const workspacePrefix = 'rebyu_ws_';
  const defaults = ['UPCAT Prep', 'Chemistry finals', 'Geometry'];
  const examples = {
    'UPCAT Prep': {
      title: 'Algebra essentials',
      concepts: 'Isolate the variable by doing the same operation to both sides.\nDistribute before combining like terms.\nCheck the result in the original equation.',
      rules: 'a(b + c) = ab + ac\nSlope = (y₂ − y₁) / (x₂ − x₁), when x₂ ≠ x₁\ny = mx + b, where m is the slope and b is the y-intercept',
      example: 'Solve 2x + 6 = 14.\nSubtract 6 from both sides: 2x = 8.\nDivide by 2: x = 4.\nCheck: 2(4) + 6 = 14.'
    },
    'Chemistry finals': {
      title: 'Stoichiometry essentials',
      concepts: 'Balance the equation before calculating amounts.\nUse coefficients as mole ratios.\nThe limiting reactant determines how much product can form.',
      rules: 'Moles = mass ÷ molar mass\nMoles of product = moles of reactant × (product coefficient ÷ reactant coefficient)',
      example: '2H₂ + O₂ → 2H₂O\nWith excess oxygen, 3 mol of H₂ yields 3 mol of H₂O. The H₂-to-H₂O mole ratio is 2:2.'
    },
    'Geometry': {
      title: 'Circle geometry essentials',
      concepts: 'A central angle has its vertex at the center.\nAn inscribed angle has its vertex on the circle.\nAn angle inscribed in a semicircle is a right angle.',
      rules: 'Inscribed angle = ½ × intercepted arc measure\nArc length = (θ / 360°) × 2πr\nSector area = (θ / 360°) × πr²',
      example: 'An inscribed angle intercepts an arc of 130°.\nIts measure is 130° ÷ 2 = 65°.'
    }
  };

  const url = workspace => 'CheatSheet.dc.html' + (workspace ? '?ws=' + encodeURIComponent(workspace) : '');

  function names() {
    try {
      return [...new Set([...defaults, ...Object.keys(localStorage)
        .filter(name => name.startsWith(workspacePrefix) && name.length > workspacePrefix.length)
        .map(name => name.slice(workspacePrefix.length))])];
    } catch {
      return [...defaults];
    }
  }

  function read(workspace) {
    try {
      const sheet = JSON.parse(localStorage.getItem(key(workspace)));
      if (!sheet || !['title', 'concepts', 'rules', 'example'].every(field => typeof sheet[field] === 'string')) return null;
      return sheet;
    } catch {
      return null;
    }
  }

  function save(workspace, sheet) {
    try {
      localStorage.setItem(key(workspace), JSON.stringify(sheet));
      return true;
    } catch {
      return false;
    }
  }

  function starter(workspace) {
    return Object.hasOwn(examples, workspace)
      ? { ...examples[workspace] }
      : { title: workspace + ' cheat sheet', concepts: '', rules: '', example: '' };
  }

  function item(workspace) {
    const sheet = read(workspace);
    return sheet && { t: sheet.title, kind: 'CHEAT SHEET', thumb: 'Quick study reference', meta: 'Saved on this device', bg: '#F1EAFF', href: url(workspace), ws: workspace };
  }

  window.rebyuCheatSheets = { names, read, save, starter, item, url };
})();
