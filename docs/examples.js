// These are scanner inputs, independent of the Training arena answer key.
export const examples = {
  simple: [
    'https://www.amazon.in',
    'https://www.flipkart.com',
    'https://sbi.bank.in',
    'https://www.indiapost.gov.in',
    'https://www.uidai.gov.in',
    'https://www.irctc.co.in',
    'https://licindia.in',
    'https://www.airtel.in',
    'https://www.jio.com',
    'https://www.phonepe.com',
    'https://www.hdfc.bank.in',
    'https://www.digilocker.gov.in',
    'https://indianrailways.gov.in',
    'https://www.bhimupi.org.in',
    'https://onlinesbi.sbi.bank.in'
  ],
  fictional: [
    'https://parcels.example.org/track?id=18429',
    'http://account-check.example.com/login?ref=241',
    'https://recharge.example.net/plans?days=28',
    'https://shop.example.org/sale?coupon=SAVE20',
    'http://delivery-update.example.net/confirm?box=92',
    'https://rail.example.com/tickets/booking?seat=14',
    'https://mobile.example.org/bill?month=may',
    'https://help.example.net/account/reset?id=734',
    'http://prize-draw.example.com/claim?ticket=861',
    'https://pay.example.org/wallet/history?page=2',
    'https://clinic.example.com/visit?slot=11',
    'http://verify-card.example.net/update?code=62',
    'https://bus.example.org/routes?from=BLR',
    'https://market.example.net/order/return?id=506',
    'http://rewards.example.com/gift?offer=summer'
  ]
};

// Draw without replacement. Keep the last result across refills so that a
// new round cannot start with the URL just shown by this button.
export function examplePicker(urls, random = Math.random) {
  let remaining = [], last;
  return function pick(current) {
    // A user can also type the last undrawn example into the field.
    if (!remaining.length || (remaining.length === 1 && remaining[0] === current)) {
      remaining = [...urls];
    }
    const candidates = remaining.filter(url => url !== last && url !== current);
    const pool = candidates.length ? candidates : remaining;
    last = pool[Math.floor(random() * pool.length)];
    remaining.splice(remaining.indexOf(last), 1);
    return last;
  };
}
