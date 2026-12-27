// The learner checks whether this address belongs to the service on the card.
// Genuine homepages are listed in README.md. Simulations use reserved names
// or documentation IP addresses. Never fetch these strings or render anchors.
function pair(site, type, known, other, clue, why) {
  const base = {site, type, known};
  return [
    {...base, id: known + '-unsafe', url: 'https://' + other, risky: true, clue, why},
    {...base, id: known + '-safe', url: 'https://' + known, risky: false}
  ];
}

const pairs = [
  pair('Amazon India', 'parcel', 'www.amazon.in', 'amazon.in.example.com', 'example.com',
    'Keep reading past “amazon.in”. The address ends in “example.com”, so it takes you to a different website.'),
  pair('Flipkart', 'shop', 'www.flipkart.com', 'flipkart-sale.example.org', 'flipkart-sale',
    'Look at the dash and the word “sale”. The full name ends in “example.org”. A sale offer can still lead away from Flipkart.'),
  pair('State Bank of India (SBI)', 'bank', 'sbi.bank.in', 'example.net/sbi.bank.in', 'example.net',
    'Find the first slash after “https://”. The website before it is “example.net”. Anyone can put “sbi.bank.in” after the slash.'),
  pair('India Post', 'parcel', 'www.indiapost.gov.in', 'indiap0st.example.net/track', '0',
    'The “o” in “post” has been replaced with a zero. The website also ends in “example.net”. Check both the spelling and the ending.'),
  pair('Aadhaar (UIDAI)', 'identity', 'www.uidai.gov.in', 'uidai.gov.in.example.org', 'example.org',
    'The government address appears at the start, but there is more after “gov.in”. The website here is “example.org”.'),
  pair('IRCTC', 'train', 'www.irctc.co.in', 'irctc-tickets.example.com', 'example.com',
    'The word “tickets” sounds right for a train booking. Check the ending too. This address ends in “example.com”, outside IRCTC.'),
  pair('LIC of India', 'pension', 'licindia.in', '192.0.2.17/licindia.in', '192.0.2.17',
    'The numbers before the slash are the destination. “licindia.in” comes after the slash, where a page name can go.'),
  pair('Airtel', 'phone', 'www.airtel.in', 'airte1.example.org/recharge', '1',
    'Look at the last character in “airte1”. It is the number 1 in place of the letter L. The address ends in “example.org”.'),
  pair('Jio', 'phone', 'www.jio.com', 'jio.com.example.net', 'example.net',
    'There is another dot after “jio.com”. Read to the end to see the actual site, “example.net”.'),
  pair('PhonePe', 'wallet', 'www.phonepe.com', 'example.com/phonepe/refund', 'example.com',
    'Read the website name before “/phonepe”. It says “example.com”. Seeing “phonepe” in the page name does not make this a PhonePe refund.'),
  pair('HDFC Bank', 'bank', 'www.hdfc.bank.in', 'hdfc.bank.in.example.net', 'example.net',
    'The address continues after “bank.in”. A bank name at the beginning can hide a different website at the end. Here it is “example.net”.'),
  pair('DigiLocker', 'identity', 'www.digilocker.gov.in', 'digil0cker.example.com', '0',
    'Look closely at “l0cker”. It uses the number zero in place of the letter O. The website ends in “example.com” instead of “gov.in”.'),
  pair('Indian Railways', 'train', 'indianrailways.gov.in', 'example.org/indianrailways.gov.in', 'example.org',
    'The railway address comes after a slash. The website before that slash is “example.org”, so this link takes you elsewhere.'),
  pair('BHIM UPI', 'wallet', 'www.bhimupi.org.in', '198.51.100.8/bhimupi', '198.51.100.8',
    'The address starts with a group of numbers after “https://”. Those numbers are the destination. Adding “bhimupi” at the end does not make it BHIM’s website.'),
  pair('SBI Online Banking', 'bank', 'onlinesbi.sbi.bank.in', 'onlinesbi.example.org', 'example.org',
    '“onlinesbi” is only the first part. The ending is “example.org”. Look for the full bank address before signing in.')
];

// Lead with Amazon India, Flipkart and SBI for a learner's first round.
export const CARDS = [pairs[0][0], pairs[1][1], pairs[2][0],
  pairs[0][1], pairs[1][0], pairs[2][1], ...pairs.slice(3).flat()];
