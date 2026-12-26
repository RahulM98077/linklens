// Authored practice messages. All names and .test destinations are fictional.
// "risky: false" means the message fits the known facts, never a safety guarantee.
export const CARDS = [
  {
    id: 'parcel-fee', type: 'parcel', sender: 'Parcel Service',
    context: 'You haven’t ordered a parcel.',
    message: 'Your parcel is on hold. Pay ₹5 today for another delivery attempt.',
    url: 'parcelpost.test/delivery', risky: true,
    clue: 'A surprise fee, even just ₹5',
    why: 'You weren’t expecting a delivery. Even a tiny fee can be an excuse to ask for your card details.',
    action: 'Leave the link alone. Check your orders in the shopping app you normally use.'
  },
  {
    id: 'library-due', type: 'library', sender: 'Lake Library',
    context: 'You borrowed two books. Your library card lists lakelibrary.test.',
    message: 'Your two books are due on Friday. Here are our opening hours for returns.',
    url: 'lakelibrary.test/hours', risky: false,
    clue: 'The address matches your card',
    why: 'You have two books on loan. The address matches your card and the message only offers opening hours.',
    action: 'You can type the address from your library card into your browser to check the hours.'
  },
  {
    id: 'bank-kyc', type: 'bank', sender: 'Hill Bank',
    context: 'Your passbook shows hillbank.test as the bank’s website.',
    message: 'Your account will close tonight unless you update your identity documents (KYC).',
    url: 'hillbank-help.test/kyc', risky: true,
    clue: 'A deadline and a different address',
    why: 'The link adds “-help” to the bank’s name. The threat of closure gives you little time to notice.',
    action: 'Call the number in your passbook or visit the branch to ask whether an update is due.'
  },
  {
    id: 'family-phone', type: 'family', sender: 'Unknown number',
    context: 'Your daughter usually calls from a number you have saved.',
    message: 'Mum, my phone broke. Please pay this bill for me now. I can’t talk.',
    url: 'billcorner.test/request', risky: true,
    clue: 'A new number asking for money',
    why: 'Calling you “Mum” doesn’t identify the sender. A new number and a rush to pay are reasons to pause.',
    action: 'Call your daughter on her saved number. If she doesn’t answer, check with another family member.'
  },
  {
    id: 'clinic-visit', type: 'clinic', sender: 'Grove Clinic',
    context: 'You booked a 10 am visit for Tuesday. Your appointment slip says groveclinic.test.',
    message: 'See you on Tuesday at 10 am. The main gate is closed. Here is a map of the side entrance.',
    url: 'groveclinic.test/map', risky: false,
    clue: 'The time and place both fit',
    why: 'The booking matches your slip. The clinic address is the same, and the message offers directions.',
    action: 'Check the map on the site printed on your slip or ask the clinic for directions by phone.'
  },
  {
    id: 'bus-stop', type: 'travel', sender: 'Blue Hill Bus',
    context: 'You booked the 8 am bus to Mysuru. Your ticket lists bluehillbus.test.',
    message: 'Your 8 am Mysuru bus leaves from Bay 4. See the boarding map here.',
    url: 'bluehillbus.test/bays', risky: false,
    clue: 'A trip you actually booked',
    why: 'Both the trip details and website match the ticket you already have. No extra payment is requested.',
    action: 'Use your ticket to check the departure board when you arrive at the bus stand.'
  },
  {
    id: 'power-cut', type: 'utility', sender: 'River Power',
    context: 'You paid yesterday. Your electricity bill lists riverpower.test.',
    message: 'Final notice. Pay your electricity bill within 30 minutes to avoid disconnection.',
    url: 'riverpay.test/dues', risky: true,
    clue: 'Pressure to pay twice',
    why: 'The address differs from your bill. A sudden threat may make you pay again without checking.',
    action: 'Keep your receipt and call the electricity office using the number printed on your bill.'
  },
  {
    id: 'pension-desk', type: 'pension', sender: 'Park Pension Office',
    context: 'You asked about walk-in hours. The pension office gave you a leaflet listing parkpension.test.',
    message: 'Our pension help desk is open from 10 am to 1 pm on weekdays. See the holiday list here.',
    url: 'parkpension.test/holidays', risky: false,
    clue: 'An answer to your own question',
    why: 'You asked for timings, the leaflet lists this address and there’s no request for personal details.',
    action: 'Use the address on the leaflet to check whether the office is open before you travel.'
  },
  {
    id: 'shop-prize', type: 'shop', sender: 'Market Rewards',
    context: 'You haven’t entered a prize draw.',
    message: 'You won a mixer grinder! Just pay ₹99 for packing to claim it.',
    url: 'marketdraw.test/prize', risky: true,
    clue: 'A prize that costs money',
    why: 'There was no draw you entered. A request for money to collect a surprise prize is a warning sign.',
    action: 'Skip the payment. If you recognise the shop, ask at its counter on your next visit.'
  },
  {
    id: 'community-class', type: 'community', sender: 'Park Hall',
    context: 'You joined a yoga class. The noticeboard at the hall lists parkhall.test.',
    message: 'Saturday yoga has moved to Room 3. The new timetable is here.',
    url: 'parkhall.test/yoga', risky: false,
    clue: 'A class you joined',
    why: 'The class is familiar and the address matches the hall’s noticeboard. This is a routine room change.',
    action: 'Check the timetable on the hall’s noticeboard when you arrive.'
  },
  {
    id: 'travel-refund', type: 'travel', sender: 'Blue Hill Bus',
    context: 'You cancelled a ticket and are expecting a refund.',
    message: 'Your refund is ready. Enter your UPI PIN here to receive the money.',
    url: 'bluehillreturns.test/refund', risky: true,
    clue: 'A refund that asks for your PIN',
    why: 'Even when a refund is due, you don’t need to enter a UPI PIN to receive money.',
    action: 'Leave the link closed. Ask about the refund using the contact number on your ticket.'
  },
  {
    id: 'bank-hours', type: 'bank', sender: 'Hill Bank',
    context: 'You asked about Saturday hours. Your passbook lists hillbank.test.',
    message: 'Our branch opens at 10 am this Saturday. Here is the full branch calendar.',
    url: 'hillbank.test/hours', risky: false,
    clue: 'Public information you requested',
    why: 'This answers your question. The address matches your passbook and the calendar needs no bank details.',
    action: 'Look up the branch calendar in your usual banking app or phone the branch.'
  },
  {
    id: 'parcel-tracking', type: 'parcel', sender: 'Orchid Couriers',
    context: 'Your shop receipt lists Orchid Couriers, orchidpost.test and order 76.',
    message: 'Order 76 is out for delivery today between 2 and 4 pm. Here is the delivery schedule.',
    url: 'orchidpost.test/schedule', risky: false,
    clue: 'Check against your own receipt',
    why: 'The courier, order number and web address all match your receipt. There’s no extra fee.',
    action: 'Open the shopping app yourself and look under your orders for the latest delivery time.'
  },
  {
    id: 'clinic-spelling', type: 'clinic', sender: 'Grove Clinic',
    context: 'You’re expecting a test result. Your clinic slip lists groveclinic.test.',
    message: 'Your report is ready for collection. Confirm your date of birth here first.',
    url: 'groveclinics.test/report', risky: true,
    clue: 'One extra letter changes the site',
    why: 'The link says “clinics”. Your slip says “clinic” without the final s. Check the spelling even when you expect a result.',
    action: 'Call the clinic using the number on your slip before sharing any personal details.'
  },
  {
    id: 'pension-release', type: 'pension', sender: 'Pension Desk',
    context: 'Your pension usually arrives in your bank account. The office has sent no fee notice.',
    message: 'This month’s pension is on hold. Pay a processing fee today to release it.',
    url: 'pensiondesk.test/release', risky: true,
    clue: 'A sudden fee for a regular payment',
    why: 'An unexpected demand for money and a same-day deadline deserve a separate check.',
    action: 'Contact your pension office using the number in your pension papers before paying anything.'
  },
  {
    id: 'family-map', type: 'family', sender: 'Asha',
    context: 'You and Asha spoke about the wedding. The printed invitation lists lotusvenue.test.',
    message: 'Aunty, here’s the parking map I promised you. We’ll meet by the garden gate.',
    url: 'lotusvenue.test/parking', risky: false,
    clue: 'A map you agreed on by phone',
    why: 'You already spoke about the map. You can also match the website to the printed invitation.',
    action: 'Use the address on your invitation for directions, or call Asha on her saved number.'
  },
  {
    id: 'library-fine', type: 'library', sender: 'Lake Library',
    context: 'You have a late book. Your library card shows lakelibrary.test.',
    message: 'You have a library fine. View your balance here before returning the book.',
    url: 'readersdesk.test/lakelibrary', risky: true,
    clue: 'The name comes after the slash',
    why: 'The address starts with readersdesk.test. The word “lakelibrary” after the slash doesn’t make it the library site.',
    action: 'Ask the librarian to check your balance, or type the address printed on your library card.'
  },
  {
    id: 'power-maintenance', type: 'utility', sender: 'River Power',
    context: 'Your building posted a power cut notice for Monday. The bill lists riverpower.test.',
    message: 'Scheduled maintenance on Monday from 9 to 11 am. Here is the list of affected streets.',
    url: 'riverpower.test/outages', risky: false,
    clue: 'Two notices agree',
    why: 'The date matches the building notice. The website matches your bill and there’s no demand for money.',
    action: 'Check the printed notice or type the website from your bill if you need the street list.'
  },
  {
    id: 'shop-pickup', type: 'shop', sender: 'Neem Grocers',
    context: 'You ordered rice for pickup today. Your receipt gives neemgrocers.test as the shop’s site.',
    message: 'Your rice is ready for pickup. Our counter closes at 6 pm. See the store map here.',
    url: 'neemgrocers.test/map', risky: false,
    clue: 'The order and shop address agree',
    why: 'The item and pickup day fit your order. The address matches the receipt you received at the shop.',
    action: 'Use the shop address on your receipt and take it with you when you collect the rice.'
  },
  {
    id: 'community-collection', type: 'community', sender: 'Garden Residents',
    context: 'Your residents’ group agreed to collect donations at the hall on Sunday.',
    message: 'Change of plan. Send your donation to this new account by tonight instead.',
    url: 'gardengroup.test/fund', risky: true,
    clue: 'A last-minute payment change',
    why: 'The message changes both the payment method and the date. A familiar group name alone can’t confirm it.',
    action: 'Call the organiser on a number you already have before sending money.'
  },
  {
    id: 'bank-code', type: 'bank', sender: 'Hill Bank',
    context: 'You received a one-time password (OTP) even though you made no payment.',
    message: 'Didn’t make this payment? Share the one-time password here to cancel it.',
    url: 'hillbank-alerts.test/cancel', risky: true,
    clue: 'Keep one-time passwords private',
    why: 'A message asking for your one-time password is a warning sign, even if it says it will stop a payment.',
    action: 'Don’t share the code. Call your bank immediately using the number on the back of your card.'
  },
  {
    id: 'clinic-camp', type: 'clinic', sender: 'Lily Eye Centre',
    context: 'You signed up at the eye camp. The printed token says lilyeyes.test and Group B.',
    message: 'Group B meets at 11 am on Sunday. Please bring your token. Here is the seating plan.',
    url: 'lilyeyes.test/camp', risky: false,
    clue: 'Use your printed token as a check',
    why: 'Both Group B and the web address match your token. You are only asked to bring the token in person.',
    action: 'Take your token to the centre and ask a volunteer where Group B should sit.'
  },
  {
    id: 'parcel-address', type: 'parcel', sender: 'Orchid Couriers',
    context: 'You’re expecting a parcel. The seller’s receipt says orchidpost.test.',
    message: 'We couldn’t find your house. Please confirm your address for delivery.',
    url: 'orchidpost.test.routebox.test/address', risky: true,
    clue: 'Look past the familiar name',
    why: 'The address keeps going after orchidpost.test. It ends with routebox.test, a different destination.',
    action: 'Open your order in the shop’s app and check the delivery address there.'
  },
  {
    id: 'pension-booking', type: 'pension', sender: 'Park Pension Office',
    context: 'You booked a Wednesday visit. Your printed appointment lists parkpension.test.',
    message: 'Your Wednesday appointment is at Counter 6. This page shows the floor plan.',
    url: 'parkpension.test/counters', risky: false,
    clue: 'Details match an existing visit',
    why: 'The appointment day and website match your paperwork. The message gives directions without asking for ID.',
    action: 'Take the appointment slip with you and ask for Counter 6 at reception.'
  },
  {
    id: 'family-photos', type: 'family', sender: 'Cousin Ravi',
    context: 'The message comes from your cousin’s usual account. You haven’t discussed an album.',
    message: 'I found some old photos of us. Use your email password on this page to view them.',
    url: 'photocloud.test/album', risky: true,
    clue: 'A familiar name can still mislead',
    why: 'Someone else may be using Ravi’s account. A surprise photo page asking for your email password is a warning.',
    action: 'Don’t enter your password. Phone Ravi on his saved number and ask about the photos.'
  },
  {
    id: 'library-reading', type: 'library', sender: 'Lake Library',
    context: 'You reserved a place at a poetry reading. The ticket shows lakelibrary.test.',
    message: 'The poetry reading starts at 5 pm on Sunday. Here is the list of poems.',
    url: 'lakelibrary.test/poems', risky: false,
    clue: 'A programme for your event',
    why: 'You reserved a place and can check the address against your ticket. The programme is public information.',
    action: 'Find the programme on the website printed on your ticket or ask for a copy at the entrance.'
  },
  {
    id: 'travel-timetable', type: 'travel', sender: 'Garden Tours',
    context: 'You requested the Ooty trip timetable. Your travel brochure lists gardentours.test.',
    message: 'Here are the Ooty departure times you asked for. The first bus leaves at 7 am.',
    url: 'gardentours.test/ooty', risky: false,
    clue: 'A timetable you asked for',
    why: 'The route matches your request and the address matches your brochure. No booking fee is requested.',
    action: 'Check the timetable using your brochure or phone the travel office on the number printed there.'
  },
  {
    id: 'utility-install', type: 'utility', sender: 'Lake Water Board',
    context: 'Your last water bill lists lakewater.test. You haven’t asked for technical help.',
    message: 'There’s an error in your bill. Install this support app so an agent can control your screen.',
    url: 'lakewater.test/help', risky: true,
    clue: 'An unexpected request for control',
    why: 'Even with a matching address, giving someone control of your phone could expose your private information.',
    action: 'Don’t install the app. Use the phone number on your water bill to ask whether there’s an error.'
  },
  {
    id: 'shop-voucher', type: 'shop', sender: 'Neem Grocers',
    context: 'You have a voucher from the shop. The printed voucher says neemgrocers.test.',
    message: 'Your discount voucher is ready. See which items are included this week.',
    url: 'neemgrocer.test/offers', risky: true,
    clue: 'One missing letter matters',
    why: 'The address drops the “s” from “grocers”. A real voucher doesn’t explain a different website.',
    action: 'Look on the printed voucher for the shop’s website or ask the cashier about the offer.'
  },
  {
    id: 'community-walk', type: 'community', sender: 'Park Walkers',
    context: 'You signed up for the morning walk. The group’s printed calendar lists parkwalkers.test.',
    message: 'We meet at the east gate at 6:30 am. Here is the route for our Sunday walk.',
    url: 'parkwalkers.test/route', risky: false,
    clue: 'A route for a familiar activity',
    why: 'The walk is one you joined and the address matches your calendar. The message only shares route details.',
    action: 'Use the calendar’s website or ask the walk leader at the east gate for a route map.'
  }
];
