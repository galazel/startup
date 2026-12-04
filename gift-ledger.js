(function () {
  const self = 'juan.dc';
  const key = 'rebyu-demo-gift-ledger';
  const accessPrefix = 'rebyu-demo-resource-access:';
  const accessValue = 100;
  const options = [
    { id: 'star', name: 'Star', icon: '⭐', centavos: 2500 },
    { id: 'coffee', name: 'Coffee', icon: '☕', centavos: 5000 },
    { id: 'trophy', name: 'Trophy', icon: '🏆', centavos: 10000 }
  ];
  const samples = [
    { recipient: self, name: 'Juan Dela Cruz', sender: 'bea_r', source: 'The circle trick that saved my UPCAT math', gift: 'coffee', centavos: 5000 },
    { recipient: self, name: 'Juan Dela Cruz', sender: 'ana.studies', source: 'My reading review tips', gift: 'star', centavos: 2500 }
  ];

  function read() {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || 'null');
      if (Array.isArray(stored?.gifts) && Array.isArray(stored?.payouts)) return stored;
    } catch {
      // The prototype can still display sample receipts if storage is unavailable.
    }
    return { gifts: [], payouts: [] };
  }

  const sampleAccess = { recipient: self, name: 'Juan Dela Cruz', source: 'Reading review notes', channel: 'Community', centavos: accessValue, sample: true };

  function recordedAccess() {
    const entries = [];
    try {
      for (const storageKey of Object.keys(localStorage)) {
        if (!storageKey.startsWith(accessPrefix)) continue;
        const entry = JSON.parse(localStorage.getItem(storageKey));
        if (entry?.recipient && entry.centavos === accessValue) entries.push(entry);
      }
    } catch {
      // Resource access still works when browser storage is unavailable.
    }
    return entries.sort((a, b) => b.openedAt - a.openedAt);
  }

  function recordResourceAccess(resource) {
    if (!resource.creator || resource.creator.recipient === self) return;
    const storageKey = accessPrefix + self + ':' + resource.id;
    try {
      if (localStorage.getItem(storageKey)) return;
      localStorage.setItem(storageKey, JSON.stringify({
        ...resource.creator,
        source: resource.title,
        channel: resource.channel,
        videoId: resource.videoId,
        centavos: accessValue,
        openedAt: Date.now(),
      }));
    } catch {
      // The content stays available if demo earnings could not be stored.
    }
  }

  function resourceEarners() {
    const creators = new Map();
    for (const entry of recordedAccess()) {
      if (!creators.has(entry.recipient)) creators.set(entry.recipient, entry.name);
    }
    return Array.from(creators, ([recipient, name]) => ({ recipient, name }));
  }

  function summary(recipient, ledger = read()) {
    const gifts = [...ledger.gifts, ...samples].filter(gift => gift.recipient === recipient);
    const payouts = ledger.payouts.filter(payout => payout.recipient === recipient);
    const resourceAccess = [...recordedAccess(), sampleAccess].filter(entry => entry.recipient === recipient);
    const resourceTotal = resourceAccess.reduce((sum, entry) => sum + entry.centavos, 0);
    const total = gifts.reduce((sum, gift) => sum + gift.centavos, resourceTotal);
    const pending = payouts.reduce((sum, payout) => sum + payout.centavos, 0);
    return { gifts, resourceAccess, resourceTotal, payouts, total, pending, available: Math.max(0, total - pending), name: resourceAccess[0]?.name || gifts[0]?.name };
  }

  function send(target, giftId) {
    const option = options.find(gift => gift.id === giftId);
    if (!option || !target.recipient || target.recipient === self) throw new Error('Invalid gift');
    const ledger = read();
    ledger.gifts.unshift({ recipient: target.recipient, name: target.name, sender: self,
      source: target.source, videoId: target.videoId, gift: giftId, centavos: option.centavos });
    localStorage.setItem(key, JSON.stringify(ledger));
  }

  function requestPayout(recipient) {
    const ledger = read();
    const { available } = summary(recipient, ledger);
    if (available === 0) return false;
    ledger.payouts.unshift({ recipient, centavos: available });
    localStorage.setItem(key, JSON.stringify(ledger));
    return true;
  }

  const format = centavos => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(centavos / 100);
  window.giftLedger = { self, options, format, send, summary, requestPayout, recordResourceAccess, resourceEarners, accessValue };
})();
