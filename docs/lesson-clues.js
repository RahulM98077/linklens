// Literal excerpts are tied to the authored examples. A learner sees the
// emphasis only after answering. Never apply these rules to a scanned URL.
export const CLUES = {
  'parcel-fee': {
    method: 'Check whether you ordered anything.',
    message: 'Pay ₹5 today', context: 'haven’t ordered a parcel'
  },
  'library-due': {
    method: 'Compare the website with your library card.',
    message: 'two books', url: 'lakelibrary.test', context: 'lakelibrary.test'
  },
  'bank-kyc': {
    method: 'Look for extra words in the website name.',
    message: 'close tonight', url: '-help', context: 'hillbank.test'
  },
  'family-phone': {
    method: 'Check who is asking for money.',
    message: 'pay this bill for me now', context: 'a number you have saved', sender: 'Unknown number'
  },
  'clinic-visit': {
    method: 'Check the appointment time and the website.',
    message: 'Tuesday at 10 am', url: 'groveclinic.test', context: 'groveclinic.test'
  },
  'bus-stop': {
    method: 'Compare the trip with the ticket you bought.',
    message: '8 am Mysuru bus', url: 'bluehillbus.test', context: 'bluehillbus.test'
  },
  'power-cut': {
    method: 'Pause when a payment has a short deadline.',
    message: 'within 30 minutes', url: 'riverpay.test', context: 'riverpower.test'
  },
  'pension-desk': {
    method: 'Compare the answer with what you asked.',
    message: 'open from 10 am to 1 pm', url: 'parkpension.test', context: 'parkpension.test'
  },
  'shop-prize': {
    method: 'Ask whether you entered the draw.',
    message: 'pay ₹99 for packing', context: 'haven’t entered a prize draw'
  },
  'community-class': {
    method: 'Match the event and the website to the noticeboard.',
    message: 'Saturday yoga', url: 'parkhall.test', context: 'parkhall.test'
  },
  'travel-refund': {
    method: 'Look at what the sender asks you to enter.',
    message: 'Enter your UPI PIN', context: 'expecting a refund'
  },
  'bank-hours': {
    method: 'Check what information the message asks for.',
    message: 'opens at 10 am this Saturday', url: 'hillbank.test', context: 'hillbank.test'
  },
  'parcel-tracking': {
    method: 'Match the order number and website to your receipt.',
    message: 'Order 76', url: 'orchidpost.test', context: 'orchidpost.test and order 76'
  },
  'clinic-spelling': {
    method: 'Compare the two names letter by letter.',
    url: 's', context: 'groveclinic.test'
  },
  'pension-release': {
    method: 'Check whether you were told about a fee.',
    message: 'Pay a processing fee today', context: 'no fee notice'
  },
  'family-map': {
    method: 'Check the details against your invitation.',
    message: 'parking map', url: 'lotusvenue.test', context: 'lotusvenue.test'
  },
  'library-fine': {
    method: 'Look at the website name before the first slash.',
    url: 'readersdesk.test', context: 'lakelibrary.test'
  },
  'power-maintenance': {
    method: 'Compare the date and address with your notices.',
    message: 'Monday', url: 'riverpower.test', context: 'riverpower.test'
  },
  'shop-pickup': {
    method: 'Compare the order with your receipt.',
    message: 'rice is ready for pickup', url: 'neemgrocers.test', context: 'neemgrocers.test'
  },
  'community-collection': {
    method: 'Look for a sudden change in where to pay.',
    message: 'new account by tonight', context: 'at the hall on Sunday'
  },
  'bank-code': {
    method: 'Spot requests for a secret code.',
    message: 'Share the one-time password', context: 'you made no payment'
  },
  'clinic-camp': {
    method: 'Check the group and website against your token.',
    message: 'Group B', url: 'lilyeyes.test', context: 'lilyeyes.test and Group B'
  },
  'parcel-address': {
    method: 'Read the whole website name up to the first slash.',
    url: 'routebox.test', context: 'orchidpost.test'
  },
  'pension-booking': {
    method: 'Check the date and address on your appointment slip.',
    message: 'Wednesday appointment', url: 'parkpension.test', context: 'parkpension.test'
  },
  'family-photos': {
    method: 'Check what the link wants from you.',
    message: 'Use your email password', context: 'haven’t discussed an album'
  },
  'library-reading': {
    method: 'Match the event and website to your ticket.',
    message: 'poetry reading', url: 'lakelibrary.test', context: 'lakelibrary.test'
  },
  'travel-timetable': {
    method: 'Compare the trip with the printed brochure.',
    message: 'Ooty departure times', url: 'gardentours.test', context: 'gardentours.test'
  },
  'utility-install': {
    method: 'Look for a request to take control of your device.',
    message: 'control your screen', context: 'haven’t asked for technical help'
  },
  'shop-voucher': {
    method: 'Check the last letters before the dot.',
    url: 'grocer.test', context: 'grocers.test'
  },
  'community-walk': {
    method: 'Match the activity and website to your calendar.',
    message: 'Sunday walk', url: 'parkwalkers.test', context: 'parkwalkers.test'
  }
};

// Return plain text rather than HTML so rendering can escape every fragment.
export function splitClue(card, field) {
  const text = card[field];
  const clue = CLUES[card.id]?.[field];
  const start = clue ? text.indexOf(clue) : -1;
  if (start === -1) return [text, '', ''];
  return [text.slice(0, start), clue, text.slice(start + clue.length)];
}
