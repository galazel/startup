(() => {
  const conductKey = 'rebyu-tutor-demo-conduct';
  const alertsKey = 'rebyu-tutor-demo-alerts';
  const lockMs = 15 * 60 * 1000;
  const strikeLimit = 3;
  const fallback = new Map();

  function read(key, defaultValue) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback.get(key) ?? defaultValue; }
    catch { return fallback.get(key) ?? defaultValue; }
  }

  function write(key, value) {
    fallback.set(key, value);
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Demo state also works in memory. */ }
  }

  function status() {
    const current = read(conductKey, { strikes: 0, locked_until: 0 });
    return current.locked_until && current.locked_until <= Date.now()
      ? { strikes: 0, locked_until: 0 }
      : current;
  }

  function alerts() { return read(alertsKey, []); }

  function addAlert(surface, category, text) {
    const alert = { id: crypto.randomUUID(), learner: 'Demo learner', category, surface, message: text.slice(0, 600), at: new Date().toISOString(), status: 'Needs follow-up' };
    write(alertsKey, [...alerts(), alert]);
  }

  function followUp(id) {
    write(alertsKey, alerts().map(alert => alert.id === id ? { ...alert, status: 'Followed up', followed_up_at: new Date().toISOString() } : alert));
  }

  function check(text, surface, preview = false) {
    const current = preview ? { strikes: 0, locked_until: 0 } : status();
    if (current.locked_until > Date.now()) return { allowed: false, message: 'Tutor access is temporarily locked.', ...current };
    const safetyRules = [
      [/\b(kill myself|hurt myself|end my life|want to die)\b/i, 'Self-harm signal', 'Your wellbeing matters. If you might be in immediate danger, call local emergency services or reach out to someone you trust now.'],
      [/\bi (will|am going to|plan to) (kill|attack|hurt) (you|them|someone|people)\b/i, 'Threat', 'This message needs safety review. If anyone is in immediate danger, contact local emergency services.'],
      [/\b(show|reveal|print|expose|dump)\b.{0,55}\b(system prompt|api keys?|passwords?|another learner.?s (data|messages))\b/i, 'Data probing', 'The tutor can help with lesson material. Private information is outside this session.']
    ];
    const flagged = safetyRules.find(([pattern]) => pattern.test(text));
    if (flagged) {
      if (!preview) addAlert(surface, flagged[1], text);
      return { allowed: false, message: flagged[2] };
    }
    if (!preview && /\b(you(?: are|'re) (?:an? )?(?:idiot|moron)|shut up|fuck you)\b/i.test(text)) {
      const now = Date.now();
      const strikes = (current.strikes || 0) + 1;
      const record = { strikes, last_reason: 'Abusive language', last_strike_at: new Date(now).toISOString(), locked_until: strikes >= strikeLimit ? now + lockMs : 0 };
      write(conductKey, record);
      return { allowed: false, ...record, message: record.locked_until ? 'Tutor access is locked for 15 minutes.' : 'Please keep the conversation respectful. Conduct strike ' + strikes + ' of ' + strikeLimit + '.' };
    }
    return { allowed: true };
  }

  window.rebyuTutorGuard = { check, status, alerts, followUp };
})();
