(() => {
  const tiers = [
    { id: 'try-it', name: 'Try it', credits: 100, coins: 50, price: 99 },
    { id: 'study', name: 'Study', credits: 400, coins: 120, price: 259 },
    { id: 'review', name: 'Review', credits: 1200, coins: 300, price: 609 },
    { id: 'exam-season', name: 'Exam season', credits: 3000, coins: 700, price: 1309 },
  ];
  const creditPrices = [49, 149, 349, 749];
  const coinPrices = [50, 110, 260, 560];
  const passes = [
    { id: 'week', name: 'Weekly access', days: 7, credits: 50, coins: 25, price: 100 },
    { id: 'month', name: 'Monthly access', days: 30, credits: 200, coins: 100, price: 299 },
  ];
  const products = {
    access: { label: 'College Prep passes', tiers: passes },
    bundle: { label: 'AI credits + coins', tiers },
    credits: {
      label: 'AI credits only',
      tiers: tiers.map((tier, index) => ({
        ...tier, name: tier.credits.toLocaleString('en-US') + ' AI credits', price: creditPrices[index], coins: 0,
      })),
    },
    coins: {
      label: 'Coins only',
      tiers: tiers.map((tier, index) => ({
        ...tier, name: tier.coins.toLocaleString('en-US') + ' Rebyu coins', price: coinPrices[index], credits: 0,
      })),
    },
  };
  const productsList = Object.entries(products).map(([id, product]) => ({ id, ...product }));
  const storageKey = 'rebyu-learner-wallet';
  const initial = { credits: 146, totalCredits: 420, coins: 620, collegePrepUntil: 0, items: {}, freeResourceUses: {} };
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

  function buy(tier) {
    const current = balance();
    save({
      ...current,
      credits: current.credits + tier.credits,
      totalCredits: current.totalCredits + tier.credits,
      coins: current.coins + tier.coins,
      collegePrepUntil: tier.days
        ? Math.max(Date.now(), current.collegePrepUntil) + tier.days * 24 * 60 * 60 * 1000
        : current.collegePrepUntil,
    });
  }

  function spendCoins(amount, item) {
    const current = balance();
    if (current.coins < amount || (item && current.items[item])) return false;
    save({
      ...current,
      coins: current.coins - amount,
      items: item ? { ...current.items, [item]: 1 } : current.items,
    });
    return true;
  }

  function ownsResource(id) {
    return Boolean(balance().items['study:' + id]);
  }

  function freeResourceSlots(allowance, current = balance()) {
    return allowance ? Math.max(0, allowance.limit - (current.freeResourceUses[allowance.id] || 0)) : 0;
  }

  function unlockResource({ id, cost, allowance }, canSpendCoins) {
    const current = balance();
    const key = 'study:' + id;
    if (current.items[key]) return true;

    const takeFreeSlot = cost > 0 && freeResourceSlots(allowance, current) > 0;
    const price = takeFreeSlot ? 0 : cost;
    if (price > 0 && (!canSpendCoins || current.coins < price)) return false;

    save({
      ...current,
      coins: current.coins - price,
      items: { ...current.items, [key]: 1 },
      freeResourceUses: takeFreeSlot
        ? { ...current.freeResourceUses, [allowance.id]: (current.freeResourceUses[allowance.id] || 0) + 1 }
        : current.freeResourceUses,
    });
    return true;
  }

  function purchaseQuery(tier, product = 'bundle') {
    const query = new URLSearchParams();
    if (tier) query.set('tier', tier.id);
    if (product !== 'bundle') query.set('product', product);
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
  const requestedProduct = () => productsList.find(product => product.id === params.get('product'))?.id || 'bundle';
  const requestedTier = () => products[requestedProduct()].tiers.find(tier => tier.id === params.get('tier'));
  const topUps = productsList.filter(product => product.id === 'credits' || product.id === 'coins').map(({ id, label, tiers }) => ({
    label, price: tiers[0].price, href: signInHref(null, id),
  }));
  window.learnerPackages = { tiers, passes, productsList, topUps, balance, hasCollegePrep: () => balance().collegePrepUntil > Date.now(), buy, spendCoins, ownsResource, freeResourceSlots, unlockResource, packagesHref, signInHref, requestedTier, requestedProduct };
})();
