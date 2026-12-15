(() => {
  if (window.rebyuCart) return;

  const roles = ['learner', 'educator', 'instructor'];
  const changed = 'rebyu-cart-changed';
  const roleOf = role => roles.includes(role) ? role : 'learner';
  const storageKey = role => 'rebyu-cart-' + roleOf(role);
  const cartHref = role => 'Cart.dc.html?role=' + roleOf(role);
  const money = amount => '₱' + amount.toLocaleString('en-PH');

  function items(role) {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey(role)));
      return Array.isArray(saved) ? saved.filter(item =>
        item && typeof item.id === 'string' && typeof item.title === 'string' && Number.isFinite(item.price) &&
        item.price > 0 && /^(?:Upgrade|EducatorProfile|AICredits)\.dc\.html\?/.test(item.href)
      ) : [];
    } catch {
      return [];
    }
  }

  function replace(role, next) {
    localStorage.setItem(storageKey(role), JSON.stringify(next));
    window.dispatchEvent(new Event(changed));
  }

  function remove(role, id) {
    const current = items(role);
    const next = current.filter(item => item.id !== id);
    if (next.length !== current.length) replace(role, next);
  }

  const has = (role, id) => items(role).some(item => item.id === id);
  const checkoutHref = item => item.href + '&cart=' + encodeURIComponent(item.id);
  const requested = (role, id) => new URLSearchParams(location.search).get('cart') === id && has(role, id);

  function status(instance, role, item) {
    try {
      const current = items(role);
      const existing = current.find(entry => entry.id === item.id);
      const title = item.delivery ? item.title + ' (' + item.delivery + ')' : item.title;
      let cartMessage = title + ' is already in your cart.';
      if (!existing) {
        replace(role, [...current, item]);
        cartMessage = title + ' added to cart.';
      } else if (item.delivery && existing.delivery !== item.delivery) {
        replace(role, current.map(entry => entry.id === item.id ? item : entry));
        cartMessage = 'Cart updated to ' + title + '.';
      }
      instance.setState({ cartMessage });
    } catch {
      instance.setState({ cartMessage: 'Couldn’t save this item to your cart. Try again.' });
    }
  }

  const staffBalanceKey = role => 'rebyu-ai-credit-balance-' + roleOf(role);
  function staffBalance(role) {
    try {
      const value = localStorage.getItem(staffBalanceKey(role));
      if (value !== null && Number.isFinite(Number(value))) return Number(value);
    } catch {}
    return role === 'instructor' ? 0 : 1250;
  }

  function addCredits(role, credits) {
    localStorage.setItem(staffBalanceKey(role), String(staffBalance(role) + credits));
  }

  window.rebyuCart = { roleOf, changed, storageKey, cartHref, money, items, has, remove, requested, checkoutHref, status, staffBalance, addCredits };
})();
