// In this exercise the known address is the name on the card, joined together,
// plus .test. All examples are fictional, non-clickable and independent of ML.
function pair(site, type, path, other, clue, why) {
  const name = site.toLowerCase().replaceAll(' ', '');
  const known = name + '.test';
  const base = {site, type, known};
  return [
    {...base, id: name + '-unsafe', url: 'https://' + other, risky: true, clue, why},
    {...base, id: name + '-safe', url: 'https://' + known + path, risky: false}
  ];
}

const pairs = [
  pair('Hill Bank', 'bank', '/login', 'hillbank-help.test/login', '-help',
    'The extra “-help” changes the website name. The word “login” at the end doesn’t make it the bank’s site.'),
  pair('Lake Library', 'library', '/books', 'lakelibrary.test.bookbox.test', 'bookbox.test',
    'The address continues after “lakelibrary.test”. The website here belongs to bookbox.test.'),
  pair('Grove Clinic', 'clinic', '/report', 'groveclinics.test/report', 's',
    'There’s an extra “s” after “clinic”. Even one extra letter can send you to a different website.'),
  pair('Orchid Post', 'parcel', '/track', 'routebox.test/orchidpost.test', 'routebox.test',
    'The site is routebox.test. The name after the slash is just part of a page address.'),
  pair('River Power', 'utility', '/bill', 'riverp0wer.test/bill', '0',
    'The word “power” has a zero in place of the letter O. That small change takes you to a different site.'),
  pair('Neem Grocers', 'shop', '/offers', 'neemgrocer.test/offers', 'grocer',
    'The final “s” is missing from “grocers”. Compare the spelling just before the dot.'),
  pair('Park Pension', 'pension', '/dates', 'parkpension.test.paydesk.test', 'paydesk.test',
    'The first part looks familiar, but the address ends in paydesk.test. That is a different site.'),
  pair('Blue Bus', 'travel', '/tickets', 'blue-bus.test/tickets', '-',
    'A dash separates “blue” and “bus”. Blue Bus uses one word in its address, so this goes somewhere else.'),
  pair('Green Hall', 'community', '/events', 'greenhalltest.test/events', 'halltest',
    'The word “test” has been added after “hall” before the dot. Read the full name before .test.'),
  pair('Family Album', 'family', '/photos', 'photozone.test/familyalbum', 'photozone.test',
    'The website is photozone.test. Anyone can put “familyalbum” in a page name after the slash.'),
  pair('Garden Tours', 'travel', '/trips', 'gardentours-pay.test/trips', '-pay',
    'The extra “-pay” appears before the dot, so it changes the site, even though “Garden Tours” is there.'),
  pair('Oak Bank', 'bank', '/account', 'oakbank.test.webbox.test', 'webbox.test',
    'Read to the end of the website name. Oak Bank appears first, but this link goes to webbox.test.'),
  pair('Sun Clinic', 'clinic', '/visit', 'sunclinnic.test/visit', 'nn',
    'There are two letters “n” together in “clinnic”. The clinic’s address has just one there.'),
  pair('Rose Market', 'shop', '/shop', 'rosemarket.test-sale.test/shop', 'test-sale.test',
    'The name keeps going after “rosemarket.test”. The actual site here is test-sale.test.'),
  pair('City Books', 'library', '/hours', 'cityb00ks.test/hours', '00',
    'The two letters O in “books” have been replaced with zeros. This is a different address.')
];

// First-time learners see one unsafe example and one safe example from
// different sites before the rest of the balanced sets are shuffled.
export const CARDS = [pairs[0][0], pairs[1][1], pairs[0][1], pairs[1][0], ...pairs.slice(2).flat()];
