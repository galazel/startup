window.learnerPortrait = {
  avatars: ['🦉', '🐯', '🐢', '🦊', '🐼', '🐬', '🦁', '🐧'],
  read() {
    try {
      const { first, last, avatar } = JSON.parse(localStorage.getItem('rebyu.portrait'));
      if (typeof first === 'string' && typeof last === 'string' && Number.isInteger(avatar) && this.avatars[avatar]) return { first, last, avatar };
    } catch {}
    return { first: 'Juan', last: 'Dela Cruz', avatar: 0 };
  },
  save({ first, last, avatar }) {
    try {
      localStorage.setItem('rebyu.portrait', JSON.stringify({ first, last, avatar }));
      return true;
    } catch { return false; }
  }
};
