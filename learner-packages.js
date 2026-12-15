(() => {
  const tiers = [
    { id: 'try-it', name: 'Try it', credits: 100, price: 49 },
    { id: 'study', name: 'Study', credits: 400, price: 149 },
    { id: 'review', name: 'Review', credits: 1200, price: 349 },
    { id: 'exam-season', name: 'Exam season', credits: 3000, price: 749 },
  ];
  const monthlyPass = { id: 'month', name: 'Monthly access', days: 30, credits: 200, price: 350 };
  const collegePasses = [
    { id: 'week', name: 'Weekly access', days: 7, credits: 0, price: 100, unlimitedAttempts: false },
    { ...monthlyPass, unlimitedAttempts: true },
  ];
  const boardPasses = [
    monthlyPass,
    { id: 'year', name: 'Yearly access', days: 365, credits: 2400, price: 2990 },
  ];
  const products = {
    access: { label: 'College Prep passes', track: 'College Prep', balanceKey: 'collegePrepUntil', tiers: collegePasses },
    board: { label: 'Board Exam Prep passes', track: 'Board Exam Prep', balanceKey: 'boardPrepUntil', tiers: boardPasses },
    credits: { label: 'AI credit packs', tiers },
  };
  const productsList = Object.entries(products).map(([id, product]) => ({ id, ...product }));
  const storageKey = 'rebyu-learner-wallet';
  const initial = { credits: 146, totalCredits: 420, collegePrepUntil: 0, boardPrepUntil: 0 };
  let wallet = initial;

  function balance() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) wallet = { ...initial, ...JSON.parse(saved) };
    } catch {
      // The demo can still run in memory when storage is unavailable.
    }
    return wallet;
  }

  function save(next) {
    wallet = next;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Keep the new balance visible on the current page.
    }
  }

  function buy(tier, product) {
    const current = balance();
    const passKey = products[product].balanceKey;
    save({
      ...current,
      credits: current.credits + tier.credits,
      totalCredits: current.totalCredits + tier.credits,
      ...(passKey && { [passKey]: Math.max(Date.now(), current[passKey]) + tier.days * 86400000 }),
    });
    if (passKey) ensureWorkspace(product);
  }

  function ensureWorkspace(product) {
    if (!products[product]?.balanceKey) return '';
    const workspaceName = product === 'access' ? 'College Prep' : 'Board Prep';
    const workspaceKey = 'rebyu_ws_' + workspaceName;
    try {
      if (!localStorage.getItem(workspaceKey)) localStorage.setItem(workspaceKey, JSON.stringify({
        for: workspaceName, color: product === 'access' ? '#3B3FD8' : '#0F6B5A', files: [],
      }));
    } catch { /* Keep enrollment intact if workspace storage is unavailable. */ }
    return workspaceName;
  }

  function purchaseQuery(tier, product = 'credits') {
    const query = new URLSearchParams();
    if (tier) query.set('tier', tier.id);
    if (product !== 'credits') query.set('product', product);
    return query;
  }

  function packagesHref(tier, product) {
    const query = purchaseQuery(tier, product);
    return 'Upgrade.dc.html' + (query.size ? '?' + query : '');
  }

  function signInHref(tier, product) {
    const query = purchaseQuery(tier, product);
    return 'SignIn.dc.html' + (query.size ? '?' + query : '');
  }

  const params = new URLSearchParams(location.search);
  const requestedProduct = () => productsList.find(product => product.id === params.get('product'))?.id || 'credits';
  const requestedTier = () => products[requestedProduct()].tiers.find(tier => tier.id === params.get('tier'));
  const passProducts = productsList.filter(product => product.balanceKey);
  const hasPass = (product, current = balance()) => current[product.balanceKey] > Date.now();
  const hasStudyAccess = () => {
    const current = balance();
    return passProducts.some(product => hasPass(product, current));
  };

  window.learnerPackages = {
    tiers, productsList, passProducts, balance, buy, packagesHref, signInHref, requestedTier, requestedProduct, hasStudyAccess,
    hasCollegePrep: () => hasPass(products.access), ensureWorkspace,
  };
})();
