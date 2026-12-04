(function () {
  const self = 'juan.dc';
  const key = 'rebyu-demo-gift-ledger';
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

  function summary(recipient, ledger = read()) {
    const gifts = [...ledger.gifts, ...samples].filter(gift => gift.recipient === recipient);
    const payouts = ledger.payouts.filter(payout => payout.recipient === recipient);
    const total = gifts.reduce((sum, gift) => sum + gift.centavos, 0);
    const pending = payouts.reduce((sum, payout) => sum + payout.centavos, 0);
    return { gifts, payouts, total, pending, available: Math.max(0, total - pending), name: gifts[0]?.name };
  }

  function send(target, giftId) {
    const option = options.find(gift => gift.id === giftId);
    if (!option || !target.recipient || target.recipient === self) throw new Error('Invalid gift');
    const ledger = read();
    ledger.gifts.unshift({ recipient: target.recipient, name: target.name, sender: self,
      source: target.source, gift: giftId, centavos: option.centavos });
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
  window.giftLedger = { self, options, format, send, summary, requestPayout };
})();
