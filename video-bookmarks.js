(function () {
  const videos = [
  ['main-idea', 'Main idea in 5 minutes', 'Main idea', 'Ma’am Ria Reads', 'MR', '5:12', '12k', '2 days ago', '#ECEDFF', 'Reading'],
  ['circles-arcs', 'Circles & arcs: full walkthrough', 'Circles & arcs', 'Sir Migs Math', 'SM', '18:40', '8.4k', '1 week ago', '#FFF4D1', 'Math'],
  ['stoichiometry', 'Stoichiometry without the panic', 'Moles 101', 'Kuya Jun Chem', 'KJ', '22:05', '6.1k', '3 days ago', '#DDF5EF', 'Science'],
  ['upcat-checklist', 'UPCAT test-day checklist', 'Test day', 'Bituin Review Hub', 'BR', '9:30', '21k', '1 month ago', '#FFEDDF', 'Test tips'],
  ['subject-verb', 'Subject–verb agreement traps', 'Grammar traps', 'Ma’am Ria Reads', 'MR', '11:02', '4.7k', '5 days ago', '#ECEDFF', 'English'],
  ['linear-equations', 'Linear equations speed drills', 'Speed drills', 'Sir Migs Math', 'SM', '14:18', '9.9k', '2 weeks ago', '#FFF4D1', 'Math'],
  ['earth-science', 'Earth science in 20 minutes', 'Earth science', 'Agham Academy', 'AA', '20:00', '5.2k', '4 days ago', '#DDF5EF', 'Science'],
  ['inference', 'Inference questions explained', 'Inference', 'Bituin Review Hub', 'BR', '12:45', '7.3k', '6 days ago', '#FFEDDF', 'Reading']
  ].map(([id, t, thumb, by, ini, len, views, when, bg, cat]) => ({
    id, t, thumb, by, ini, len, views, when, bg, cat, href: 'VideoWatch.dc.html?v=' + id
  }));
  const featured = videos.find(video => video.id === 'circles-arcs');
  const key = 'rebyu-saved-videos';

  function savedIds() {
    try {
      const ids = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  }

  function toggle(id) {
    const ids = savedIds();
    const wasSaved = ids.includes(id);
    const next = wasSaved ? ids.filter(saved => saved !== id) : [id, ...ids];
    localStorage.setItem(key, JSON.stringify(next));
    return !wasSaved;
  }

  window.videoBookmarks = {
    videos,
    open: id => videos.find(video => video.id === id) || featured,
    saved: () => savedIds().map(id => videos.find(video => video.id === id)).filter(Boolean),
    has: id => savedIds().includes(id),
    toggle
  };
})();
