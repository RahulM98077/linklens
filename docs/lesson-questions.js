// Short follow-up checks for each practice card. The choices describe clues, not live links.
export const CHECKS = {
  'parcel-fee': {
    question: 'Another courier asks for ₹10. What should you check first?',
    right: 'Was I expecting a delivery?',
    wrong: 'Is the fee small?',
    tip: 'Even a tiny fee can lead to a request for card details. Check your orders in your usual shopping app.'
  },
  'library-due': {
    question: 'A reminder lists booklane.test/hours. Which detail helps you check the website?',
    right: 'My library card says booklane.test.',
    wrong: 'The link ends in “hours”.',
    tip: 'Compare the part before the slash with the site printed on your card. You can type that site yourself.'
  },
  'bank-kyc': {
    question: 'Your passbook says hillbank.test. A text says hillbank-care.test. What changed?',
    right: 'The website name has an extra “-care”.',
    wrong: 'Only the name of a page changed.',
    tip: 'The extra word comes before .test, so it changes the website. Call the branch using your passbook.'
  },
  'family-phone': {
    question: 'Someone on a new number says “Dad, I need money.” What helps confirm who it is?',
    right: 'A call to my child’s saved number',
    wrong: 'The sender calling me “Dad”',
    tip: 'A family greeting is easy to copy. Use a number you had before the message arrived.'
  },
  'clinic-visit': {
    question: 'A message says your Friday visit is at Gate 2. What can you compare with your slip?',
    right: 'The appointment date and website',
    wrong: 'The colour of the clinic logo',
    tip: 'Match the booking and the website on your slip. Call the clinic on the printed number if you’re unsure.'
  },
  'bus-stop': {
    question: 'A text moves your bus to Bay 7. Where can you check the change in person?',
    right: 'The departure board at the bus stand',
    wrong: 'The name at the top of the text',
    tip: 'Find the route and time from your ticket on the board. Then check the bay listed beside them.'
  },
  'power-cut': {
    question: 'You just paid your bill. A text gives you 15 minutes to pay again. What helps most?',
    right: 'My receipt and the number on my bill',
    wrong: 'The words “final warning”',
    tip: 'A deadline can make you rush. Call the office using your bill and ask it to check your receipt.'
  },
  'pension-desk': {
    question: 'You asked when the pension desk opens. Which reply fits that request?',
    right: 'Office hours on the site in your leaflet',
    wrong: 'A request for your bank details',
    tip: 'You only asked for hours. Use the address in the office leaflet to look up the timetable yourself.'
  },
  'shop-prize': {
    question: 'A shop says you won a fan in a draw you never entered. Which clue adds concern?',
    right: 'There’s a fee to collect the prize.',
    wrong: 'The message has a picture of the fan.',
    tip: 'An unexpected prize that costs money is a warning sign. Ask at the shop before paying anything.'
  },
  'community-class': {
    question: 'A text moves your music class to Room 5. How can you check the new room?',
    right: 'Read the timetable posted at the hall.',
    wrong: 'See if the text uses the hall’s usual greeting.',
    tip: 'Use a source outside the message. The hall’s timetable or a staff member can confirm the change.'
  },
  'travel-refund': {
    question: 'A shop owes you a refund. Which request should make you pause?',
    right: 'A request for my UPI PIN to get a refund',
    wrong: 'A reminder to keep my receipt',
    tip: 'You don’t need to enter a UPI PIN to receive a refund. Check with the shop using your receipt.'
  },
  'bank-hours': {
    question: 'You asked about holiday hours. Your passbook says hillbank.test. Which site matches?',
    right: 'hillbank.test/holidays',
    wrong: 'hillbank-holidays.test',
    tip: 'Compare the text before the slash. Open your usual banking app yourself to check the dates.'
  },
  'parcel-tracking': {
    question: 'A text says order 84 will arrive today. What gives you a separate way to check?',
    right: 'Order 84 in my shopping app',
    wrong: 'A delivery van in the sender’s picture',
    tip: 'Open your app yourself. Match the order number, courier and delivery date with the message.'
  },
  'clinic-spelling': {
    question: 'Your slip lists greencare.test. Which website name has an extra letter before the dot?',
    right: 'greencares.test/report',
    wrong: 'greencare.test/reports',
    tip: 'Look just before .test. The extra “s” in “cares” changes the site. The “s” in “reports” is after the slash.'
  },
  'pension-release': {
    question: 'A message says your pension needs a new fee by 5 pm. Who can confirm the fee?',
    right: 'The office listed in my pension papers',
    wrong: 'A “manager” named only in the message',
    tip: 'Take your time. Use the number in your pension papers to ask the office about the fee.'
  },
  'family-map': {
    question: 'A cousin sends a wedding map. What can you check without opening the link?',
    right: 'Does the site match the printed invitation?',
    wrong: 'Does my cousin use that flower emoji?',
    tip: 'Compare the website with the invitation. You can also call your cousin on a number you already have.'
  },
  'library-fine': {
    question: 'In bookdesk.test/lakelibrary, which part names the website?',
    right: 'bookdesk.test',
    wrong: 'lakelibrary',
    tip: 'Look before the first slash in this example. A library name after it can appear on someone else’s site.'
  },
  'power-maintenance': {
    question: 'A text lists a power cut on Friday. Which matching detail carries more weight?',
    right: 'The date on my building’s noticeboard',
    wrong: 'The power company’s usual sign-off',
    tip: 'Compare the date with the posted notice and the website with your electricity bill.'
  },
  'shop-pickup': {
    question: 'A message says your tea is ready for pickup. What should you check on your receipt?',
    right: 'The item, pickup day and shop website',
    wrong: 'The shop’s slogan and logo',
    tip: 'Match the order details and website against the receipt you got at the shop. Logos can be copied.'
  },
  'community-collection': {
    question: 'Your club suddenly changes its payment account. Which check is more useful?',
    right: 'Calling the organiser on a saved number',
    wrong: 'Recognising the club’s group photo',
    tip: 'Use a number you had before the change. Ask the organiser to confirm where the money should go.'
  },
  'bank-code': {
    question: 'A caller knows your name and offers to stop a card payment. Which clue signals danger?',
    right: 'The caller asks for my one-time password (OTP).',
    wrong: 'The caller knows my name.',
    tip: 'Keep the code to yourself, even if the caller sounds helpful. Call the number on your bank card.'
  },
  'clinic-camp': {
    question: 'Your eye camp token says Group A and lilyeyes.test. Which notice fits both details?',
    right: 'Group A at lilyeyes.test/seats',
    wrong: 'Group A at lilyeye.test/seats',
    tip: 'The group is the same in both. The site on your token has an “s” after “eye”. Check with staff if unsure.'
  },
  'parcel-address': {
    question: 'In orchidpost.test.boxroad.test/track, which site comes just before the slash?',
    right: 'boxroad.test',
    wrong: 'orchidpost.test',
    tip: 'The familiar name at the start can distract you. Check the delivery in your usual shopping app.'
  },
  'pension-booking': {
    question: 'A text gives you a new pension counter number. What can confirm the change on arrival?',
    right: 'The reception desk at the pension office',
    wrong: 'The official-looking heading in the text',
    tip: 'Take your appointment slip to reception and ask which counter handles your booking.'
  },
  'family-photos': {
    question: 'A friend sends a surprise photo album. Which clue matters most?',
    right: 'The album asks for my email password.',
    wrong: 'The sender has my friend’s profile photo.',
    tip: 'A familiar account can be misused. Keep your password private and call your friend to check.'
  },
  'library-reading': {
    question: 'You booked a music recital. Which clue helps you check the programme link?',
    right: 'The website matches my recital ticket.',
    wrong: 'The link contains the word “music”.',
    tip: 'Look at the website printed on your ticket. You can use that address to find the programme yourself.'
  },
  'travel-timetable': {
    question: 'You requested bus times to Kochi. Which reply best fits what you asked for?',
    right: 'Kochi times on the site in my brochure',
    wrong: 'A fee to keep a seat I never booked',
    tip: 'Match the route and website with your brochure. You asked for a timetable and made no reservation.'
  },
  'utility-install': {
    question: 'The website matches your gas bill. Which request is still a warning sign?',
    right: 'An agent wants control of your phone.',
    wrong: 'A notice lists the office’s opening hours.',
    tip: 'A matching address isn’t enough. Decline remote access and call the number on your gas bill.'
  },
  'shop-voucher': {
    question: 'Your coupon says gardenfoods.test. Which address is missing a letter in the site name?',
    right: 'gardenfood.test/offers',
    wrong: 'gardenfoods.test/offer',
    tip: 'Check the “s” just before .test. A change after the slash can mean a different page on the same site.'
  },
  'community-walk': {
    question: 'Your walking group sends a new route. What helps you check it before you go?',
    right: 'The website on the group’s printed calendar',
    wrong: 'A picture of your usual meeting spot',
    tip: 'Use the address printed on the calendar or call the walk leader using a number you already know.'
  }
};
