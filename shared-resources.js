(() => {
  const video = 'VideoWatch.dc.html';
  const community = 'Community.dc.html';
  const allowances = {
    [community]: { id: 'community', limit: 15 },
  };
  const catalog = {
    'circles-quiz': { title: 'Circles & arcs check', type: 'Quiz', cost: 0, page: 'Quiz.dc.html', source: video },
    'arc-length': { title: 'Arc length problems', type: 'Practice set', cost: 0, page: 'Quiz.dc.html', source: video },
    'sector-area': { title: 'Show-your-solution: sector area', type: 'Problem solving', cost: 0, page: 'Quiz.dc.html', source: video },
    'geometry-mock': { title: 'Geometry mini mock', type: 'Timed mock', cost: 20, page: 'MockExam.dc.html', source: video },
    'circle-formulas': { title: 'Circle formulas deck', type: 'Flashcards', cost: 10, page: 'Flashcards.dc.html', source: video },
    'geometry-reviewer': { title: 'Circle geometry reviewer', type: 'Reviewer', cost: 15, page: 'SharedReviewer.dc.html', source: video },
    'stoichiometry-drills': { title: 'Stoichiometry Drills deck', type: 'Flashcards', cost: 10, page: 'Flashcards.dc.html', source: community },
    'reading-comprehension-mock': { title: 'Reading Comprehension Mock 1', type: 'Mock exam', cost: 20, page: 'MockExam.dc.html', source: community },
  };

  function get(id) {
    if (!Object.hasOwn(catalog, id)) return null;
    const resource = catalog[id];
    return { id, ...resource, allowance: allowances[resource.source] };
  }

  const requested = () => get(new URLSearchParams(location.search).get('resource'));
  const contentHref = resource => resource.page + '?resource=' + encodeURIComponent(resource.id);
  const anchorId = resource => 'study-resource-' + resource.id;
  const sourceHref = resource => resource.source + '#' + anchorId(resource);
  const hasAccess = resource => learnerPackages.ownsResource(resource.id);

  function link(id, action = 'Open') {
    const resource = get(id);
    const owned = hasAccess(resource);
    const current = learnerPackages.balance();
    const free = resource.cost === 0 || (!owned && learnerPackages.freeResourceSlots(resource.allowance, current) > 0);
    const price = resource.cost + ' coins';
    const missing = owned || free ? 0 : Math.max(0, resource.cost - current.coins);
    return {
      anchorId: anchorId(resource),
      href: missing ? 'Upgrade.dc.html?product=coins&resource=' + encodeURIComponent(id)
        : contentHref(resource) + (owned ? '' : free ? '&open=free' : '&open=coins'),
      cta: free ? 'Free' : owned ? action : missing ? 'Buy coins' : price,
      price: free ? '' : owned ? 'Unlocked' : missing ? price : '',
      actionLabel: free ? 'Access ' + resource.title + ' for free'
        : owned ? action + ' ' + resource.title
        : missing ? 'Buy coins for ' + resource.title + ' (need ' + missing + ' more coins)'
        : 'Use ' + price + ' for ' + resource.title,
      missing,
    };
  }

  function allowanceText(source) {
    const allowance = allowances[source];
    const slots = learnerPackages.freeResourceSlots(allowance);
    return slots ? slots + ' of ' + allowance.limit + ' free resources left' : 'Free resources used · additional resources cost coins';
  }

  async function redirectIfLocked() {
    const page = location.pathname.split('/').pop();
    const params = new URLSearchParams(location.search);
    const resource = requested();

    if (page === 'ResourceAccess.dc.html' && resource) {
      location.replace(hasAccess(resource) ? contentHref(resource) : sourceHref(resource));
      return true;
    }
    if (!Object.values(catalog).some(item => item.page === page)) return false;

    const id = params.get('resource') || (page === 'SharedReviewer.dc.html' ? 'geometry-reviewer' : '');
    if (!id) return false;

    const item = get(id);
    if (item?.page === page) {
      const offer = params.get('open');
      const opening = offer === 'free' || offer === 'coins' || offer === '1';
      const unlock = () => learnerPackages.unlockResource(item, offer !== 'free');
      const allowed = hasAccess(item) || (opening && (navigator.locks
        ? await navigator.locks.request('rebyu-study-resource-access', unlock)
        : unlock()));
      if (allowed) {
        if (opening) {
          params.delete('open');
          history.replaceState(history.state, '', location.pathname + '?' + params + location.hash);
        }
        return false;
      }
    }

    location.replace(item ? sourceHref(item) : 'ResourceAccess.dc.html?resource=' + encodeURIComponent(id));
    return true;
  }

  window.sharedResources = { get, requested, sourceHref, link, allowanceText, redirectIfLocked };
})();
