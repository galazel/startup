(function () {
  const enrollmentFee = 150;
  const seatFee = 150;
  const sample = { enrollments: 20, coAdmins: 1, instructors: 3 };
  const amount = (counts = sample) => counts.enrollments * enrollmentFee + (counts.coAdmins + counts.instructors) * seatFee;
  const peso = value => '₱' + value.toLocaleString('en-PH');
  const month = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit' }).format(new Date());
  const key = 'rebyu-demo-center-bill:' + month;
  window.educatorBilling = {
    enrollmentFee, seatFee, sample, amount, peso,
    paid: () => localStorage.getItem(key) === 'paid',
    pay: () => localStorage.setItem(key, 'paid'),
  };
})();
