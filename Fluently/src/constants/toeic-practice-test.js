let nextQuestionId = 1;
const makeQuestion = (part, prompt, options, answer, explanation, stimulus = '', audioOptions = false) => {
  const shuffledOptions = options.map((text, originalIndex) => ({ text, originalIndex }));
  for (let index = shuffledOptions.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1));
    [shuffledOptions[index], shuffledOptions[next]] = [shuffledOptions[next], shuffledOptions[index]];
  }
  return {
  id: `toeic-${nextQuestionId++}`,
  part,
  prompt,
  options: shuffledOptions.map(option => option.text),
  answer: shuffledOptions.findIndex(option => option.originalIndex === answer),
  explanation,
  stimulus,
  audioOptions,
  };
};

const partOne = [
  ['🧑‍🌾 🌱 🪴', 'A man is planting a young tree.', ['A man is planting a young tree.', 'A man is washing a car.', 'A man is carrying a ladder.', 'A man is opening a window.'], 0],
  ['👩‍💻 📄 🖨️', 'A woman is collecting documents from a printer.', ['A woman is collecting documents from a printer.', 'A woman is repairing a chair.', 'A woman is serving a meal.', 'A woman is locking a cabinet.'], 0],
  ['🧳 🚉 🧍', 'A traveler is waiting beside a suitcase.', ['A traveler is waiting beside a suitcase.', 'A traveler is boarding a bus.', 'A traveler is reading a menu.', 'A traveler is taking a photograph.'], 0],
  ['🧑‍🍳 ☕ 🍽️', 'A server is placing a cup on a table.', ['A server is placing a cup on a table.', 'A server is sweeping a hallway.', 'A server is washing a bicycle.', 'A server is hanging a picture.'], 0],
  ['👷 🪜 🔧', 'A worker is using a ladder to reach a shelf.', ['A worker is using a ladder to reach a shelf.', 'A worker is planting flowers.', 'A worker is signing a contract.', 'A worker is pushing a cart outdoors.'], 0],
  ['🚲 🌳 🧍', 'A bicycle has been parked near a tree.', ['A bicycle has been parked near a tree.', 'A bicycle is being loaded onto a truck.', 'A tree is being cut down.', 'A person is opening a garage door.'], 0],
];

const partTwo = [
  ['Where can I find the updated schedule?', ['On the shared drive.', 'I found it very useful.', 'At half past nine.'], 0],
  ['Who is leading the afternoon tour?', ['It lasts about an hour.', 'Ms. Chen from the sales team.', 'The tour was interesting.'], 1],
  ['When will the replacement chairs arrive?', ['They ordered twelve.', 'Near the reception desk.', 'Early next week.'], 2],
  ['Would you like me to book a taxi?', ['Yes, that would be helpful.', 'The booking was canceled.', 'It is a short distance.'], 0],
  ['Why was the conference room changed?', ['The meeting begins at noon.', 'The first room is being painted.', 'Room 204 has six chairs.'], 1],
  ['How often does the airport shuttle run?', ['Every thirty minutes.', 'It leaves from the lobby.', 'I took a different flight.'], 0],
  ['Have you sent the invoice to accounting?', ['The account is overdue.', 'Yes, just a few minutes ago.', 'It was an excellent investment.'], 1],
  ['Which printer should I use for these posters?', ['The color printer by the window.', 'I printed the report yesterday.', 'They are advertising a new service.'], 0],
  ['Could we move the interview to Thursday?', ['I interviewed three candidates.', 'Thursday works for me.', 'The office is moving soon.'], 1],
  ['Who is responsible for ordering supplies?', ['The purchasing coordinator.', 'We need more envelopes.', 'The order arrived late.'], 0],
  ['Is the restaurant within walking distance?', ['I usually walk after lunch.', 'Yes, it is just two blocks away.', 'The restaurant serves seafood.'], 1],
  ['What did the client think of our proposal?', ['They asked us to revise the budget.', 'The proposal is on your desk.', 'I met the client last month.'], 0],
  ['Do you want the morning or afternoon appointment?', ['The clinic is near the station.', 'An afternoon appointment, please.', 'I made the appointment online.'], 1],
  ['Why has the delivery been delayed?', ['The driver took a different route.', 'It was delivered to the warehouse.', 'The package is quite small.'], 0],
  ['Where should I leave the signed forms?', ['Before the office closes.', 'In the blue folder on my desk.', 'I signed them yesterday.'], 1],
  ['How was the new training session?', ['It was practical and well organized.', 'The trainer starts at nine.', 'We need a larger training room.'], 0],
  ['When does the museum close on Sundays?', ['The museum has a new exhibit.', 'At five in the afternoon.', 'I visited it with my family.'], 1],
  ['Did you receive my message about the budget?', ['Yes, I will reply this afternoon.', 'The message was very clear.', 'We stayed within the budget.'], 0],
  ['Which file contains the customer survey results?', ['The customers were very satisfied.', 'The spreadsheet named April Results.', 'Please survey the new visitors.'], 1],
  ['Would you prefer to meet online or in person?', ['In person, if that is convenient.', 'The person is our new director.', 'I met them online yesterday.'], 0],
  ['Who approved the travel request?', ['It was approved last Friday.', 'Our department manager did.', 'The traveler missed the train.'], 1],
  ['Why are the lights off in the hallway?', ['The maintenance team is replacing them.', 'The hallway is on the second floor.', 'I turned left at the entrance.'], 0],
  ['How many copies of the brochure should we print?', ['The new brochure looks attractive.', 'About two hundred should be enough.', 'The printer is out of paper.'], 1],
  ['Have you decided which supplier to choose?', ['We are waiting for one more quote.', 'The supplies are in the storage room.', 'I chose a different color.'], 0],
  ['Where can visitors park their cars?', ['The visit was very informative.', 'In the garage behind this building.', 'They parked before the rain.'], 1],
].map(([prompt, options, answer]) => makeQuestion(2, prompt, options, answer, `The best response answers the question directly: “${options[answer]}”`, '', true));

const conversationSets = [
  { place: 'an office', topic: 'a projector that is not working', action: 'bring a spare projector from storage', audio: 'Woman: The projector in the conference room will not turn on. Man: I will bring the spare one from storage before the presentation. Woman: Thanks. The client should arrive in twenty minutes.' },
  { place: 'a hotel', topic: 'a room reservation', action: 'check the reservation under the guest’s company name', audio: 'Man: I have a reservation, but I cannot find the confirmation email. Woman: That is all right. Do you remember the company name? Man: It is Northstar Design. I am checking in for two nights.' },
  { place: 'a train station', topic: 'a delayed train', action: 'take the express train instead', audio: 'Woman: The 10:15 train has been delayed by forty minutes. Man: I have a meeting at eleven. Is there another train? Woman: The express leaves in five minutes and stops downtown.' },
  { place: 'a restaurant', topic: 'a large group booking', action: 'prepare the private dining room', audio: 'Man: A group of twelve just called to reserve a table for seven. Woman: The main dining room is nearly full. Man: I will prepare the private room and update the reservation.' },
  { place: 'a shop', topic: 'a printer that was delivered with a damaged part', action: 'contact the supplier about a replacement', audio: 'Woman: The new printer arrived, but the paper tray is cracked. Man: Did you take a photo of the damage? Woman: Yes. I will send it to the supplier and ask for a replacement.' },
  { place: 'a library', topic: 'a community event', action: 'put the event posters near the entrance', audio: 'Man: The reading event is this Saturday, but registrations are still low. Woman: We have printed more posters. Man: Great. Let us put them near the entrance and the children’s section.' },
  { place: 'an airport', topic: 'a change to a flight gate', action: 'go to the new gate', audio: 'Woman: The display says our flight is leaving from gate 18 now. Man: We are at gate 12. How long do we have? Woman: Boarding starts in ten minutes, so we should head there now.' },
  { place: 'a clinic', topic: 'rescheduling an appointment', action: 'come in on Friday morning', audio: 'Man: I need to change my appointment because I have to work tomorrow. Woman: We have an opening on Friday morning at nine. Man: That is perfect. Please change it to that time.' },
  { place: 'a design studio', topic: 'the color of a brochure', action: 'send the revised proof to the client', audio: 'Woman: The client says the green on the brochure looks too dark. Man: I can make it lighter and send a new proof. Woman: Please do that before the end of the day.' },
  { place: 'a warehouse', topic: 'missing boxes in an order', action: 'check the loading area again', audio: 'Man: The delivery record says there should be eight boxes, but only six are here. Woman: The driver may have left the others near the loading bay. Man: I will check there before calling the supplier.' },
  { place: 'a travel agency', topic: 'a hotel near the conference venue', action: 'email the customer two hotel options', audio: 'Woman: My customer needs a hotel close to the conference center. Man: There are two with rooms available next week. Woman: Please email both options with the nightly prices.' },
  { place: 'a school', topic: 'a substitute teacher', action: 'print the lesson materials', audio: 'Man: Ms. Rivera is sick, so she cannot teach the afternoon class. Woman: I can cover the class if someone prepares the materials. Man: I will print the lesson plan and worksheets now.' },
  { place: 'a bank', topic: 'a card that was declined', action: 'call the cardholder to confirm the transaction', audio: 'Woman: A customer says her card was declined at the hotel. Man: The account looks active. Woman: I will call her to confirm the charge and then contact the hotel.' },
];
const conversationDistractors = ['visit the branch on Monday', 'order additional office furniture', 'cancel the event reservation', 'send a copy to the finance director'];
const partThree = conversationSets.flatMap((set, index) => [
  makeQuestion(3, 'Where are the speakers?', [set.place, ...conversationDistractors.slice(index % 4).concat(conversationDistractors.slice(0, index % 4)).slice(0, 3)], 0, `The conversation takes place at ${set.place}.`, set.audio),
  makeQuestion(3, 'What are the speakers discussing?', [set.topic, ...conversationDistractors.slice((index + 1) % 4).concat(conversationDistractors.slice(0, (index + 1) % 4)).slice(0, 3)], 0, `They discuss ${set.topic}.`, set.audio),
  makeQuestion(3, 'What will one of the speakers do next?', [set.action, ...conversationDistractors.slice((index + 2) % 4).concat(conversationDistractors.slice(0, (index + 2) % 4)).slice(0, 3)], 0, `The speaker says they will ${set.action}.`, set.audio),
]);

const talkSets = [
  { place: 'a company meeting', topic: 'new office access cards', action: 'collect an access card from reception', audio: 'Good morning, everyone. Our building will introduce new access cards next Monday. Please bring your current card to reception this week. The staff there will exchange it for a new one. The old cards will stop working at the end of the month.' },
  { place: 'a train station', topic: 'a platform change', action: 'follow the signs to platform six', audio: 'Attention passengers for the 2:40 service to Brighton. This train will now depart from platform six instead of platform three. Please follow the overhead signs. The departure time has not changed. We apologize for the inconvenience.' },
  { place: 'a staff orientation', topic: 'health insurance enrollment', action: 'complete the online form by Friday', audio: 'Welcome to the company. During today’s orientation, we will explain the health insurance options available to new employees. You will receive an email with the enrollment link this afternoon. Please submit the form by Friday so your coverage can begin next month.' },
  { place: 'a store', topic: 'a weekend sale', action: 'direct customers to the second floor', audio: 'This weekend, all home office furniture is twenty percent off. The sale includes desks, lamps, and ergonomic chairs. These items are displayed on the second floor near the customer service desk. Our staff can help arrange delivery.' },
  { place: 'a project update', topic: 'a construction schedule', action: 'send the revised schedule to the team', audio: 'The renovation is progressing well, but the electrical work will take two additional days. As a result, the opening date will move from the twelfth to the fourteenth. I will send the revised schedule to everyone after this meeting.' },
  { place: 'a museum', topic: 'a guided tour', action: 'meet the guide beside the main entrance', audio: 'The guided tour of the modern art collection begins in fifteen minutes. Visitors who have registered should meet our guide beside the main entrance. Please keep food and drinks in the lobby lockers. Photography is allowed without a flash.' },
  { place: 'an employee newsletter', topic: 'a charity run', action: 'register on the company website', audio: 'The annual charity run will take place in Riverside Park on June eighth. Employees may choose a five-kilometer route or a shorter family walk. The company will donate ten dollars for each person who registers by May twenty-fifth.' },
  { place: 'a delivery announcement', topic: 'a package pickup', action: 'show identification at the service counter', audio: 'A package addressed to Jordan Lee is being held at the front desk. The courier could not leave it because a signature is required. Mr. Lee can collect it from the service counter before six o’clock today. Please bring photo identification.' },
  { place: 'a library announcement', topic: 'the return of borrowed books', action: 'use the drop box outside the library', audio: 'The library will close early today at four for staff training. Books can still be returned using the drop box outside the east entrance. The library will reopen at its regular time tomorrow morning. Thank you for your cooperation.' },
  { place: 'a business presentation', topic: 'a new customer service website', action: 'send feedback to the project team', audio: 'We are pleased to introduce the new customer service website next month. It will allow customers to track orders and request returns online. A preview is available to staff today. Please send any comments to the project team by Wednesday.' },
];
const partFour = talkSets.flatMap((set, index) => [
  makeQuestion(4, 'Where would listeners most likely hear this announcement?', [set.place, ...conversationDistractors.slice(index % 4).concat(conversationDistractors.slice(0, index % 4)).slice(0, 3)], 0, `The details indicate this is ${set.place}.`, set.audio),
  makeQuestion(4, 'What is the main topic of the announcement?', [set.topic, ...conversationDistractors.slice((index + 1) % 4).concat(conversationDistractors.slice(0, (index + 1) % 4)).slice(0, 3)], 0, `The announcement is about ${set.topic}.`, set.audio),
  makeQuestion(4, 'What are listeners asked to do?', [set.action, ...conversationDistractors.slice((index + 2) % 4).concat(conversationDistractors.slice(0, (index + 2) % 4)).slice(0, 3)], 0, `Listeners are asked to ${set.action}.`, set.audio),
]);

const partFiveRows = [
  ['The report must be submitted _____ Friday afternoon.', ['by', 'during', 'while', 'among'], 0, 'By identifies a deadline.'],
  ['Ms. Park _____ the regional office every month.', ['visit', 'visiting', 'visits', 'visitor'], 2, 'A singular subject takes visits in the present simple.'],
  ['The new printer is more _____ than the old model.', ['rely', 'reliable', 'reliably', 'reliability'], 1, 'An adjective follows more.'],
  ['Employees should contact reception if they _____ their access cards.', ['lose', 'lost', 'losing', 'loss'], 0, 'Should is followed by the base form.'],
  ['The conference was postponed _____ the speaker was ill.', ['because', 'despite', 'unless', 'during'], 0, 'Because introduces the reason for the postponement.'],
  ['Please place the signed contract _____ the blue folder.', ['at', 'into', 'on', 'with'], 1, 'Place something into a container or folder.'],
  ['The marketing team worked _____ to finish the campaign.', ['efficient', 'efficiency', 'efficiently', 'more efficient'], 2, 'An adverb modifies worked.'],
  ['Neither the manager nor the assistants _____ available this morning.', ['is', 'are', 'was', 'be'], 1, 'With neither/nor, the verb agrees with the nearer plural subject.'],
  ['The company will open _____ branch near the airport.', ['a', 'an', 'the', 'some'], 0, 'Branch begins with a consonant sound and is not specified.'],
  ['We received the shipment _____ than expected.', ['early', 'earliest', 'earlier', 'more early'], 2, 'Than calls for the comparative form earlier.'],
  ['The instructions were clear, _____ several employees asked for help.', ['so', 'but', 'or', 'unless'], 1, 'But connects two contrasting ideas.'],
  ['All applicants are required _____ a writing sample.', ['submit', 'submitting', 'to submit', 'submitted'], 2, 'Required is followed by an infinitive.'],
  ['The director, _____ office is on the fifth floor, will lead the tour.', ['who', 'whose', 'which', 'where'], 1, 'Whose shows possession before office.'],
  ['We have not received the updated price list _____.', ['already', 'yet', 'still', 'ever'], 1, 'Yet is common in negative present-perfect statements.'],
  ['The museum offers free admission _____ the first Tuesday of each month.', ['in', 'at', 'on', 'by'], 2, 'Use on with a specific day.'],
  ['A copy of the minutes _____ sent to each participant.', ['were', 'have', 'was', 'are'], 2, 'The singular subject copy takes was.'],
  ['Please let us know _____ you need any further information.', ['if', 'although', 'despite', 'during'], 0, 'If introduces an indirect yes/no condition.'],
  ['The new software allows users to _____ appointments online.', ['schedule', 'scheduled', 'scheduler', 'scheduling'], 0, 'To is part of allows users to, followed by the base verb.'],
  ['This year’s conference attracted _____ attendees than last year’s.', ['much', 'many', 'more', 'most'], 2, 'More is the comparative form used with attendees.'],
  ['The manager asked that the application _____ reviewed today.', ['is', 'be', 'was', 'being'], 1, 'Formal request clauses use the base form be.'],
  ['The restaurant is known for its _____ service.', ['friend', 'friendly', 'friendliness', 'befriend'], 1, 'An adjective is needed before service.'],
  ['The bus leaves the terminal _____ every thirty minutes.', ['approximate', 'approximately', 'approximation', 'approximated'], 1, 'An adverb modifies the time expression.'],
  ['Please retain your receipt _____ you need to exchange the item.', ['in case', 'even though', 'as soon', 'so that'], 0, 'In case introduces a possible future need.'],
  ['The files _____ by the accounting department yesterday.', ['review', 'were reviewed', 'reviewing', 'have review'], 1, 'Past-time passive: were reviewed.'],
  ['The new branch is located _____ the station and the post office.', ['between', 'among', 'through', 'across'], 0, 'Between is used for two places.'],
  ['Mr. Allen is the _____ qualified candidate for the position.', ['more', 'most', 'much', 'many'], 1, 'The superlative form most qualified is needed.'],
  ['The committee will announce its decision _____ the end of the week.', ['by', 'at', 'in', 'to'], 0, 'By the end of the week sets a latest time.'],
  ['Customers can return unused items _____ thirty days.', ['within', 'between', 'along', 'beside'], 0, 'Within means before a period of time has passed.'],
  ['The technician repaired the equipment _____ and safely.', ['quick', 'quickly', 'quicker', 'quickness'], 1, 'The adverb quickly parallels safely.'],
  ['If the weather improves, the outdoor event _____ as planned.', ['proceeds', 'proceeded', 'will proceed', 'would proceeded'], 2, 'First conditional uses will in the result clause.'],
].map(([prompt, options, answer, explanation]) => makeQuestion(5, prompt, options, answer, explanation));

const partSixPassages = [
  { text: 'To: All staff\nSubject: Office maintenance\nThe west elevator will be unavailable on Tuesday morning while the control panel is replaced. Please use the central elevator. The work is expected to be completed by noon. We appreciate your patience.', qs: [
    ['What is the purpose of the message?', ['To announce elevator maintenance', 'To invite staff to a meeting', 'To introduce a new employee', 'To report a security problem'], 0],
    ['Which elevator will be unavailable?', ['The central elevator', 'The west elevator', 'The service elevator', 'All elevators'], 1],
    ['When is the work expected to finish?', ['By noon', 'On Wednesday', 'At the end of the week', 'After five o’clock'], 0],
    ['What should employees use instead?', ['The stairs only', 'The east entrance', 'The central elevator', 'The parking garage'], 2],
  ] },
  { text: 'To: Customer\nSubject: Order update\nYour desk lamp is temporarily out of stock. We expect a new shipment on August 14. You may keep your order open or request a full refund. Reply to this email with your preference. Other items in your order have already shipped.', qs: [
    ['Why was this email sent?', ['To confirm a refund', 'To explain an item is unavailable', 'To request a new address', 'To advertise a sale'], 1],
    ['When is the new shipment expected?', ['August 4', 'August 10', 'August 14', 'August 40'], 2],
    ['What can the customer do?', ['Choose to wait or receive a refund', 'Collect the lamp in person', 'Change the color without replying', 'Cancel every past order'], 0],
    ['What has already happened to other items?', ['They were refunded', 'They have shipped', 'They are out of stock', 'They were returned'], 1],
  ] },
  { text: 'Notice: The fourth-floor meeting rooms are reserved for the annual planning workshop on November 3. Staff who need a quiet place to work may use the small rooms on the second floor. Please remove personal items from the fourth-floor rooms by 5 P.M. on November 2.', qs: [
    ['What event will take place on November 3?', ['A product launch', 'A planning workshop', 'A staff celebration', 'A safety inspection'], 1],
    ['Where can staff work quietly?', ['On the second floor', 'In the lobby', 'On the fourth floor', 'At the loading dock'], 0],
    ['What are staff asked to do?', ['Bring personal items upstairs', 'Reserve a room by email', 'Remove belongings by a deadline', 'Arrive before 5 A.M.'], 2],
    ['Who is the notice intended for?', ['Building visitors', 'Company staff', 'Workshop customers', 'Delivery drivers'], 1],
  ] },
  { text: 'Thank you for registering for the Harbor City half marathon. Your race packet can be collected at the Sports Center on Friday from 2 to 7 P.M. or Saturday from 8 to 10 A.M. Bring the confirmation email and photo identification. No packets will be distributed at the starting line.', qs: [
    ['What did the recipient register for?', ['A cycling class', 'A half marathon', 'A sports exhibition', 'A training seminar'], 1],
    ['Where can the packet be collected?', ['At the starting line', 'At the Sports Center', 'At the city hall', 'At a hotel'], 1],
    ['What must participants bring?', ['A printed map and a ticket', 'Photo identification and a confirmation', 'Running shoes and a receipt', 'A medical form only'], 1],
    ['When is one collection period?', ['Friday afternoon', 'Sunday morning', 'Monday evening', 'Thursday at noon'], 0],
  ] },
];
const partSix = partSixPassages.flatMap(({ text, qs }) => qs.map(([prompt, options, answer]) => makeQuestion(6, prompt, options, answer, `The passage states: ${options[answer]}.`, text)));

const singlePassages = [
  { text: 'NORTHLINE CAFE\nWeekend hours: Saturday 8:00 A.M.–6:00 P.M. Sunday 9:00 A.M.–3:00 P.M. A new breakfast menu is available until 11:30 A.M. Free parking is available behind the cafe.', purpose: 'announce weekend hours and services', detail: 'the breakfast menu ends at 11:30 A.M.', action: 'park behind the cafe', time: 'weekends' },
  { text: 'STAFF MEMO\nThe quarterly safety review will be held in Room 5B on April 18 at 10 A.M. Department supervisors should bring the completed inspection checklist. A light lunch will be provided after the review.', purpose: 'announce a safety review', detail: 'supervisors should bring an inspection checklist', action: 'attend the review in Room 5B', time: 'April 18 at 10 A.M.' },
  { text: 'CITY GALLERY\nThe photography exhibition “Along the Coast” opens May 6. Admission is free on opening day. Guided tours will be offered at 11 A.M. and 2 P.M. Visitors may purchase a printed catalog at the information desk.', purpose: 'provide information about an exhibition', detail: 'admission is free on opening day', action: 'join a guided tour', time: 'May 6' },
  { text: 'EMAIL\nHi Priya, The supplier has confirmed that the replacement monitors will arrive Wednesday morning. Please ask Facilities to deliver them to the training room before the afternoon session. I will update the equipment list today. Thanks, Daniel', purpose: 'coordinate delivery of equipment', detail: 'the monitors will arrive Wednesday morning', action: 'ask Facilities to move the monitors', time: 'before the afternoon session' },
  { text: 'RIVERBEND HOTEL\nGuests who book directly through our website receive complimentary breakfast and late checkout until 1 P.M., subject to availability. The airport shuttle runs every hour from 6 A.M. to 10 P.M. Contact reception to reserve a seat.', purpose: 'describe hotel booking benefits', detail: 'late checkout is subject to availability', action: 'contact reception to reserve a shuttle seat', time: 'from 6 A.M. to 10 P.M.' },
  { text: 'JOB OPENING\nBrightway Logistics is seeking a part-time office assistant. Applicants should have basic spreadsheet skills and be available on weekday mornings. Send a résumé and a short cover letter to careers@brightway.example by September 12.', purpose: 'advertise a part-time position', detail: 'applicants need spreadsheet skills', action: 'email a résumé and cover letter', time: 'by September 12' },
  { text: 'PARKING NOTICE\nThe underground garage will close for cleaning from 8 P.M. Friday until 6 A.M. Saturday. Vehicles left inside after 7:30 P.M. will be charged a storage fee. Evening visitors should use the public lot across Maple Street.', purpose: 'notify drivers about a garage closure', detail: 'a storage fee applies to cars left after 7:30 P.M.', action: 'use the public lot across Maple Street', time: 'Friday evening' },
  { text: 'NEWSLETTER\nThe Oak Street branch has extended its weekday hours to 8 P.M. Beginning next month, a financial planning adviser will be available every Tuesday evening. Appointments can be made online or by calling the branch.', purpose: 'announce expanded branch services', detail: 'an adviser will be available Tuesday evenings', action: 'make an appointment online or by phone', time: 'beginning next month' },
  { text: 'ORDER CONFIRMATION\nYour order of office supplies has been received. The paper and folders will ship today, while the desk organizers will be sent separately on Monday. Track both shipments using the order number shown above.', purpose: 'confirm an office supply order', detail: 'the desk organizers will ship separately', action: 'track both shipments online', time: 'Monday for the organizers' },
  { text: 'COMMUNITY CENTER\nRegistration for the spring cooking classes begins March 2. Classes meet on Thursday evenings for six weeks. Participants should bring an apron; ingredients and cooking equipment are provided. Space is limited to twelve people per class.', purpose: 'give details about cooking classes', detail: 'each class is limited to twelve people', action: 'bring an apron', time: 'Thursday evenings for six weeks' },
];
const partSevenSingle = singlePassages.flatMap((passage, index) => {
  const prompts = [
    ['What is the purpose of the notice?', 'purpose'],
    ['What detail is mentioned?', 'detail'],
    ['What are readers asked or advised to do?', 'action'],
  ];
  return prompts.slice(0, index === 9 ? 2 : 3).map(([prompt, field]) => {
    const correct = passage[field];
    const alternatives = singlePassages.filter((_, otherIndex) => otherIndex !== index).map(item => item[field]);
    const offset = index % alternatives.length;
    return makeQuestion(7, prompt, [correct, ...alternatives.slice(offset).concat(alternatives.slice(0, offset)).slice(0, 3)], 0, `The passage states that readers should note ${correct}.`, passage.text);
  });
});

const doublePassages = [
  { text: 'EMAIL\nFrom: Elise Morgan\nSubject: Workshop venue\nThe Cedar Hotel can host our design workshop on July 9. Its meeting room holds thirty people and includes a projector.\n\nREPLY\nFrom: Omar Lee\nThe hotel is convenient, but the community arts center is less expensive and has the same equipment. I will ask whether it is available.', purpose: 'compare two possible workshop venues', date: 'July 9', action: 'check whether the arts center is available', place: 'the Cedar Hotel or the community arts center', contact: 'Omar Lee' },
  { text: 'FLYER\nWESTSIDE FITNESS\nJoin now and pay no enrollment fee through October 15. New members receive a free fitness assessment. Morning and evening classes are available.\n\nEMAIL\nFrom: Nina\nI signed up yesterday and booked my assessment for Tuesday morning. Could you tell me whether the beginner cycling class still has spaces?', purpose: 'promote a fitness membership offer', date: 'through October 15', action: 'ask about space in a cycling class', place: 'Westside Fitness', contact: 'Nina' },
  { text: 'PRODUCT NOTICE\nThe AeroPress 4 coffee maker is recalled because its handle may become loose during use. Stop using the product and visit the manufacturer website to arrange a free replacement.\n\nCUSTOMER MESSAGE\nI purchased this model in March from the downtown branch. I still have my receipt. Should I bring the machine to the store or use the online form?', purpose: 'announce a product recall', date: 'the customer bought it in March', action: 'use the manufacturer website to arrange a replacement', place: 'the downtown branch', contact: 'a customer who bought a coffee maker' },
  { text: 'EVENT PROGRAM\nGreenfield Careers Fair\nSaturday, 10 A.M.–4 P.M.\nResume review: 11 A.M.\nEmployer panel: 1 P.M.\n\nEMAIL\nFrom: Jordan\nI would like to attend the employer panel, but I can only arrive after noon. Is advance registration required, and will resume reviews still be available in the afternoon?', purpose: 'provide a schedule for a careers fair', date: 'Saturday', action: 'arrive after noon to attend the employer panel', place: 'Greenfield Careers Fair', contact: 'Jordan' },
  { text: 'TRAVEL UPDATE\nThe 8:20 train to Lakeside will stop at Central Station instead of North Station this Friday because of track work. Tickets remain valid.\n\nTEXT MESSAGE\nThanks for letting me know. I will meet you at Central Station at 8:05. Please send me a message if the departure time changes again.', purpose: 'inform passengers about a station change', date: 'this Friday', action: 'meet at Central Station at 8:05', place: 'Central Station', contact: 'a traveler meeting a companion' },
];
const partSevenDouble = doublePassages.flatMap((passage, index) => {
  const questions = [
    ['What is the main purpose of the first message?', 'purpose'],
    ['When does the event or change take place?', 'date'],
    ['What does the second writer plan or ask to do?', 'action'],
    ['Which place is mentioned?', 'place'],
    ['Who is the second message most likely from?', 'contact'],
  ];
  return questions.map(([prompt, field]) => {
    const correct = passage[field];
    const alternatives = doublePassages.filter((_, otherIndex) => otherIndex !== index).map(item => item[field]);
    const offset = index % alternatives.length;
    return makeQuestion(7, prompt, [correct, ...alternatives.slice(offset).concat(alternatives.slice(0, offset)).slice(0, 3)], 0, `The messages indicate: ${correct}.`, passage.text);
  });
});

export const TOEIC_PRACTICE_QUESTIONS = [
  ...partOne.map(([visual, transcript, options, answer]) => makeQuestion(1, 'Listen and choose the statement that best describes the picture.', options, answer, `The selected statement matches the picture: ${transcript}`, visual, true)),
  ...partTwo,
  ...partThree,
  ...partFour,
  ...partFiveRows,
  ...partSix,
  ...partSevenSingle,
  ...partSevenDouble,
];

export const TOEIC_PARTS = [
  { part: 1, name: 'Photographs', count: 6 },
  { part: 2, name: 'Question–Response', count: 25 },
  { part: 3, name: 'Conversations', count: 39 },
  { part: 4, name: 'Talks', count: 30 },
  { part: 5, name: 'Incomplete Sentences', count: 30 },
  { part: 6, name: 'Text Completion', count: 16 },
  { part: 7, name: 'Reading Comprehension', count: 54 },
];

if (TOEIC_PARTS.reduce((total, part) => total + part.count, 0) !== 200
  || TOEIC_PARTS.some(part => TOEIC_PRACTICE_QUESTIONS.filter(question => question.part === part.part).length !== part.count)) {
  throw new Error('The TOEIC practice question bank does not match the 200-question test structure.');
}
