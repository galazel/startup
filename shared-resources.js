(() => {
  const video = 'VideoWatch.dc.html';
  const community = 'Community.dc.html';
  const videoCreator = { recipient: 'creator:Sir Migs Math', name: 'Sir Migs Math' };
  const catalog = {
    'upcat-test-day-check': { title: 'UPCAT test-day check', type: 'Quiz', page: 'Assessment.dc.html', source: video + '?v=upcat-checklist', videoId: 'upcat-checklist', creator: { recipient: 'creator:Bituin Review Hub', name: 'Bituin Review Hub' } },
    'circles-quiz': { title: 'Circles & arcs check', type: 'Quiz', page: 'Assessment.dc.html', source: video },
    'arc-length': { title: 'Arc length problems', type: 'Practice set', page: 'Assessment.dc.html', source: video },
    'sector-area': { title: 'Show-your-solution: sector area', type: 'Problem solving', page: 'Assessment.dc.html', source: video },
    'geometry-mock': { title: 'Geometry mini mock', type: 'Timed mock', page: 'MockExam.dc.html', source: video },
    'circle-formulas': { title: 'Circle formulas deck', type: 'Flashcards', page: 'Flashcards.dc.html', source: video },
    'geometry-reviewer': { title: 'Circle geometry reviewer', type: 'Reviewer', page: 'SharedReviewer.dc.html', source: video },
    'stoichiometry-drills': { title: 'Stoichiometry Drills deck', type: 'Flashcards', page: 'Flashcards.dc.html', source: community, creator: { recipient: 'kuya_jun', name: 'u/kuya_jun' } },
    'reading-comprehension-mock': { title: 'Reading Comprehension Mock 1', type: 'Mock exam', page: 'MockExam.dc.html', source: community, creator: { recipient: 'bea_r', name: 'u/bea_r' } },
  };

  function get(id) {
    if (!Object.hasOwn(catalog, id)) return null;
    const resource = catalog[id];
    return resource.source.startsWith(video)
      ? { id, videoId: 'circles-arcs', creator: videoCreator, ...resource, channel: 'Videos' }
      : { id, ...resource, channel: 'Community' };
  }

  const requested = () => get(new URLSearchParams(location.search).get('resource'));
  const contentHref = resource => resource.page + '?resource=' + encodeURIComponent(resource.id);
  const anchorId = resource => 'study-resource-' + resource.id;
  const sourceHref = resource => resource.source + '#' + anchorId(resource);
  const upgradeHref = resource => 'Upgrade.dc.html?product=access&resource=' + encodeURIComponent(resource.id);
  function link(id, action = 'Open') {
    const resource = get(id);
    const allowed = learnerPackages.hasStudyAccess();
    return {
      anchorId: anchorId(resource),
      href: allowed ? contentHref(resource) : upgradeHref(resource),
      cta: allowed ? action : 'Upgrade',
      actionLabel: allowed ? action + ' ' + resource.title : 'Upgrade to access ' + resource.title,
    };
  }

  function redirectResourceRoute() {
    const page = location.pathname.split('/').pop();
    const params = new URLSearchParams(location.search);
    const resource = requested() || (page === 'SharedReviewer.dc.html' && !params.has('resource') ? get('geometry-reviewer') : null);
    const isResourceView = Object.values(catalog).some(item => item.page === page) &&
      (params.has('resource') || page === 'SharedReviewer.dc.html');
    if ((!resource || page !== 'ResourceAccess.dc.html') && !isResourceView) return false;

    if (resource?.page === page && learnerPackages.hasStudyAccess()) {
      window.giftLedger?.recordResourceAccess(resource);
      return false;
    }
    location.replace(!resource ? 'ResourceAccess.dc.html'
      : learnerPackages.hasStudyAccess() ? contentHref(resource) : upgradeHref(resource));
    return true;
  }

  window.sharedResources = { get, requested, link, sourceHref, contentHref, redirectResourceRoute };
})();
