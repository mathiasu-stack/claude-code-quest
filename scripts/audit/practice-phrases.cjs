// Phrases real people would type, per practice step ('lessonId#step').
// `pass` must be accepted, `fail` must be sent back. practice.cjs (7.6) runs
// them. When a player reports a fair answer that was refused, add it here
// first, then widen the pattern in data/practice*.js.
module.exports = {
  'ch01-l01#1': { pass: ['claude', 'Claude', '$ claude', 'claude ', 'claude.exe'], fail: ['claude code', 'start claude', 'claud', 'claude --version'] },
  'ch01-l01#3': {
    pass: ['what is due on friday? look in handover.txt', 'Can you check the handover notes and tell me what has to be done by Friday', 'Read handover.txt and list everything due Friday.', 'friday tasks from the handover file please'],
    fail: ['what is due?', 'read handover.txt', 'what do we have to do by friday'],
  },
  'ch01-l02#2': { pass: ['claude --version', 'claude -v', 'claude —version'], fail: ['claude', 'claude version', 'claude -V', 'claude --Version'] },
  'ch01-l03#1': { pass: ['cd kedash-support', 'cd "kedash-support"', 'cd .\\kedash-support', 'cd ./kedash-support/', 'CD Kedash-Support', 'Set-Location kedash-support', 'cd C:\\Users\\you\\kedash-support', 'cd ~/kedash-support', "cd 'kedash-support'"], fail: ['cd invoices', 'cd', 'cd kedash', 'kedash-support', 'claude', 'cd kedash-support && claude'] },
  'ch01-l03#2': { pass: ['claude --continue', 'claude -c', 'claude -r', 'claude --resume', 'claude –continue'], fail: ['claude', 'claude -C', 'claude continue', '/resume'] },
  'ch01-l03#3': { pass: ['/exit', '/quit', 'exit', '/Exit'], fail: ['/clear', 'bye', '/save'] },
  'ch01-l04#3': { pass: ['/help', '/'], fail: ['help', '/clear', '/hepl'] },
  'ch01-l05#3': { pass: ['claude -c', 'claude --continue'], fail: ['claude -r', 'claude --last', '--continue'] },
  'ch05-l01#1': {
    pass: [
      'In contact.html change the closing time to 18:00 and leave the phone number alone',
      'Please update contact.html. We close at 6 pm now, not 5. Don’t touch the phone number.',
      'the closing time on the contact page should be 18:00 instead of 17:00, nothing else should change',
      'contact.html: replace 17:00 with 18:00. Only that.',
      'Change 17:00 to 18:00 in contact.html without changing anything else',
    ],
    fail: ['Fix the contact page', 'change the closing time to 18:00 please, thank you', 'In contact.html, change the closing time to 18:00', 'contact.html is wrong, only fix what is wrong there'],
  },
  'ch05-l02#2': {
    pass: [
      'Write an email to our customers that their orders are late because the warehouse was flooded. Don\'t mention a new date.',
      'Please draft a short mail for customers. There was a flood in the warehouse so orders will be late. We do not know when they will arrive, so do not promise any date.',
      'Email to customers: orders delayed, warehouse flooded, no new delivery date',
      'Tell our customers the warehouse was flooded and orders are late. The new date is not known yet, so leave it out.',
      'Write to our customers about the flood in the warehouse. Do not give them a new delivery date.',
    ],
    fail: ['Write an email to customers about late orders', 'Write an email to our customers: orders are late because the warehouse flooded.', 'Tell customers about the flood and give them a new delivery date next week'],
  },
  'ch05-l03#1': {
    pass: ['Make the company history only 15 minutes, the rest is good', 'history should be 15 min instead of 60, leave everything else', 'Please cut the history part to a quarter of an hour and keep the other points'],
    fail: ['Make the history shorter', 'Change history to 15 minutes please, thanks', 'start over with 15 minutes of history, keep the tour'],
  },
  'ch05-l03#2': { pass: ['/clear', '/new', '/reset', '/CLEAR'], fail: ['/compact', '/exit', 'clear', 'It must say Thursday!'] },
  'ch05-l04#2': {
    pass: [
      'In reminder.txt put the amount and the due date in the first sentence, because customers overlook them. Do not change the last line about interest.',
      'Please rewrite reminder.txt so that the invoice amount and due date come first, so customers don\'t miss them. The line about interest must stay word for word.',
      'Start reminder.txt with the amount and the due date so people see it right away, and keep the legal line exactly as it is',
    ],
    fail: ['Improve reminder.txt', 'In reminder.txt, move the amount and the due date to the top so that customers see them.', 'In reminder.txt, move the amount to the top and remove the line about interest so that customers see it'],
  },
  'ch06-l01#1': {
    pass: ['How many days can customers return headphones? Look in returns-policy.txt and show me the line', 'What does the returns policy say about headphones? Please quote it.', 'according to returns-policy.txt, how long can headphones be returned, and in which line does it say so'],
    fail: ['How many days for headphones?', 'Read returns-policy.txt', 'Read returns-policy.txt and tell me how long I have to return headphones please'],
  },
  'ch06-l01#2': {
    pass: ['Which files mention 30 days? Do not change anything', 'Search all files for "30 days" and only list them', 'Find 30 days in every file, don\'t edit'],
    fail: ['Find 30 days', 'Replace 30 days in all files', 'Search all files for the old rule and do not change anything'],
  },
  'ch06-l02#1': {
    pass: ['Change Tania to 241 in phone-list.txt, leave the others', 'In the phone list, Tania\'s new number is 241. Nothing else changes, only hers.', 'phone-list.txt: Tania 214 -> 241, do not touch other numbers'],
    fail: ['Change Tania to 241', 'Update phone-list.txt with the new numbers please', 'In phone-list.txt change 214 to 241 only please'],
  },
  'ch06-l02#3': { pass: ['/rewind', '/undo', 'undo the last change', 'Please revert that', 'Revert that last change.', 'put it back'], fail: ['/clear', 'ctrl+z', 'oh no'] },
  'ch06-l03#1': {
    pass: ['Which files mention HomeBox? Only list them, no changes yet', 'Find all places where HomeBox is used. Don\'t change anything.', 'Before we rename it, list every file that contains HomeBox'],
    fail: ['Rename HomeBox to Kedash Box in all files', 'Find HomeBox', 'List all files please and do not change anything'],
  },
  'ch06-l03#2': {
    pass: ['Rename HomeBox to Kedash Box everywhere except in contract-2024.txt', 'Change HomeBox to Kedash Box in website.html, price-list.txt and faq.txt. Leave the contract alone.'],
    fail: ['Rename HomeBox to Kedash Box everywhere in this folder', 'Replace HomeBox everywhere but not in the contract'],
  },
  'ch06-l03#3': {
    pass: ['Check if there is any HomeBox left', 'Search the folder again for HomeBox, is anything left?', 'Did you miss any HomeBox? Please check again'],
    fail: ['Thank you, that looks great', 'Are you sure you got everything?', 'HomeBox is gone now, right?'],
  },
  'ch06-l04#1': {
    pass: ['Our address on the website changes. Don\'t change anything yet. First tell me your plan and which files you will change.', 'I need the office address updated on all pages, but before you start, explain what you will do and list the files'],
    fail: ['Change the office address on the website', 'Change the office address on the website and tell me your plan right away'],
  },
  'ch06-l04#3': {
    pass: ['Undo the changes in prices.html, keep the address changes', 'please restore the original prices but leave the other files', 'prices.html should be as it was. The rest is fine.'],
    fail: ['Undo everything', 'prices.html is wrong, only that one please', 'Undo the change in prices.html please, thanks a lot'],
  },
  'ch06-l05#2': {
    pass: ['Write reply.txt for a refund request. It must pass all checks in checks.txt. Check it afterwards and tell me the result.', 'Use checks.txt to write a refund answer in reply.txt, then test it against each check and report'],
    fail: ['Write a refund reply in reply.txt', 'Write reply.txt so that it passes every check in checks.txt.'],
  },
  'ch06-l05#3': {
    pass: ['The money arrives within 5 working days. Keep the other checks passing.', 'Add that the money comes in five working days, all checks must still pass'],
    fail: ['The money arrives within 5 working days', 'the money arrives soon and all other checks must still pass'],
  },
  'ch12-l01#2': { pass: ['claude --permission-mode plan', 'claude --permission-mode=plan', 'claude --permission-mode "plan"', 'claude --permission-mode plan "tidy up this folder"'], fail: ['claude', 'claude --plan', 'claude plan', '/plan', 'claude --permission-mode auto', 'claude -permission-mode plan'] },
  'ch12-l03#3': { pass: ['/plan', '/plan rename the company in all contracts', '/Plan change the name'], fail: ['plan', 'plan the change', '/plam', '/permissions'] },
  'ch12-l04#2': {
    pass: ['Only move the paid invoices. You can see in invoice-list.csv which ones are paid.', 'Step 2 is wrong: unpaid invoices must stay. Check the paid column in invoice-list.csv.', 'Leave the unpaid invoices where they are, the list shows which are unpaid'],
    fail: ['Step 2 is wrong', 'Move only paid invoices, leave the unpaid ones please', 'delete the unpaid invoices listed in invoice-list.csv and keep the rest'],
  },
  // practice2.js (ch11, ch03, ch02, ch04)
  'ch11-l01#1': { pass: ['/compact', '/compact keep all prices', '/Compact'], fail: ['/clear', '/compakt', 'compact', 'make it shorter', '/context'] },
  'ch11-l01#3': { pass: ['/resume', '/continue', '/resume newsletter'], fail: ['/rewind', 'claude --resume', '/history', 'open the newsletter'] },
  'ch11-l02#1': { pass: ['/init', '/INIT'], fail: ['init', '/memory', 'write a CLAUDE.md for this folder', '/initialize'] },
  'ch11-l02#3': {
    pass: ['Update CLAUDE.md: use shipping-new.md for parcels, shipping.md is outdated', 'in claude.md please write that we never use shipping.md any more, only shipping-new.md', 'Correct the draft. shipping-new.md replaced the old letter shipping.md, so don\'t use the old one.', 'In CLAUDE.md, use shipping-new.md instead of shipping.md'],
    fail: ['Use shipping-new.md', 'Fix CLAUDE.md', 'In CLAUDE.md, shipping-new.md is the right letter', 'shipping-new.md is right and shipping.md is out of date', 'In CLAUDE.md, use both, the old one and shipping-new.md'],
  },
  'ch11-l03#1': { pass: ['/skills'], fail: ['/skill', '/help', '/agents', 'skills'] },
  'ch11-l03#2': {
    pass: ['What does weekly-report do and does it change any files?', 'Explain the weekly report skill. Which files will it overwrite?', 'Before I run weekly-report: what does it do, and what does it do to my files?', 'please tell me what the weekly-report skill does and what it changes', 'Describe weekly-report, does it delete anything?'],
    fail: ['Run weekly-report', 'What does weekly-report do?', 'What does this skill do and which files does it change?', 'Use weekly-report and tell me which files it changes', 'weekly-report files please thank you'],
  },
  'ch11-l04#2': { pass: ['/clear', '/new', '/reset', '/clear refund rules'], fail: ['/compact', '/exit', 'clear', 'Now count Jordan\'s tickets'] },
  'ch11-l04#3': {
    pass: ['How many open tickets are there per topic in tickets.csv? Ignore ticket 83, it is a test.', 'Count open tickets by topic in tickets.csv without 83', 'Please look at tickets.csv and tell me the number of open tickets for every topic. Don\'t count the test ticket.', 'tickets.csv: open tickets per topic, skip 83'],
    fail: ['Count the tickets', 'Count the open tickets for each topic in tickets.csv', 'How many open tickets are in tickets.csv, without the test?', 'Delete ticket 83 and count the open tickets per topic in tickets.csv', 'Count open tickets per topic, leave out 83'],
  },
  'ch11-l05#2': {
    pass: ['Make a plugin called kedash-support from my refund-reply skill', 'Please turn the skill refund-reply into a plugin. Name: kedash-support. Not weekly-report.', 'Create the plugin kedash-support with only the refund reply skill in it', 'Pack refund-reply as a plugin named kedash support, without weekly-report'],
    fail: ['Make a plugin', 'Make a plugin called kedash-support', 'Turn refund-reply into a plugin', 'Turn both skills, refund-reply and weekly-report, into a plugin called kedash-support', 'Make a plugin called kedash-support from refund-reply and weekly-report'],
  },
  'ch11-l06#1': { pass: ['/diff', '/Diff'], fail: ['diff', '/code-review', '/difference', 'show me what changed'] },
  'ch11-l06#3': {
    pass: ['Check offer.md against prices.csv. Which prices are wrong?', 'Do the prices in offer.md match prices.csv? Only tell me, don\'t change anything.', 'Compare the offer with prices.csv and list all differences', 'Is every price in offer.md the same as in prices.csv?', 'Compare offer.md with prices.csv, do not fix any mistakes, just report them'],
    fail: ['Check offer.md', 'Is the offer correct?', 'Compare offer.md with prices.csv and correct the prices', 'Fix the offer with prices.csv, thank you very much'],
  },
  'ch03-l01#2': {
    pass: ['Write in CLAUDE.md that customers must never hear about internal-notes', 'Please add to CLAUDE.md: do not mention the internal notes to customers', 'CLAUDE.md should say: never quote internal-notes', 'Save this in claude.md: don\'t tell customers what is in the internal notes'],
    fail: ['Never mention internal-notes to a customer', 'Add the internal notes to CLAUDE.md', 'Add a rule to CLAUDE.md', 'For this reply only: never mention internal-notes, see CLAUDE.md'],
  },
  'ch03-l02#2': { pass: ['/context', '/context all'], fail: ['/usage', '/compact', '/memory', 'context', 'how full are you?'] },
  'ch03-l03#2': {
    pass: ['Put the voice guide into voice-guide.md and leave a line in CLAUDE.md that says to read it before writing to customers', 'Move the four pages of the voice guide to voice-guide.md. CLAUDE.md should only point to it, for texts to customers.', 'Take the voice guide out of CLAUDE.md, save it as voice-guide.md, and add a note when to open it: for every customer letter', 'Cut the guide from CLAUDE.md, put it in voice-guide.md and link to it, read it when we write to clients'],
    fail: ['Move the voice guide to voice-guide.md', 'Delete the voice guide and leave a line for customers', 'Make CLAUDE.md shorter', 'Move the voice guide to voice-guide.md and leave a pointer in CLAUDE.md'],
  },
  'ch03-l04#2': {
    pass: ['Write in CLAUDE.md: refunds use templates/refund.md, the money comes within 14 days, never name a date', 'Add a rule to CLAUDE.md. For refund letters take refund.md and only say "within 14 days".', 'please put this in the team file: refunds = templates/refund.md, wording "within 14 days"'],
    fail: ['Add Jordan\'s rule to CLAUDE.md', 'Add to CLAUDE.md: use the refund template and say within 14 days', 'Add to CLAUDE.md: use templates/refund.md and be careful with dates', 'Use templates/refund.md and say within 14 days'],
  },
  'ch02-l01#2': {
    pass: ['Read voice.md and write two sentences for clients: ticket list slow from 9:10 to 9:40, fixed now, nothing lost', 'Use our voice file. Tell clients that the ticket list was slow between 9.10 and 9.40. It works again and all tickets are safe.', 'Follow voice.md: the ticket list was slow for half an hour this morning, it is fixed, no tickets are missing. Two sentences please.'],
    fail: ['Try again', 'Read voice.md and write it again', 'The ticket list was slow from 9:10 to 9:40 and no tickets were lost, write two sentences', 'Read voice.md. Tell our clients that the list was slow and no tickets were lost.'],
  },
  'ch02-l02#2': {
    pass: ['Put a line in CLAUDE.md that says to read voice.md before every customer email', 'In CLAUDE.md, write: for any text to clients, first read .business-brain/brand/voice.md', 'Please add to claude.md that you must open brand/voice.md whenever you write a letter'],
    fail: ['Read voice.md', 'Never write unfortunately in texts for customers', 'Add .business-brain/brand/voice.md to CLAUDE.md', 'Copy the whole voice guide into CLAUDE.md for customer texts', 'Always read voice.md before you write to customers'],
  },
  'ch02-l03#1': {
    pass: ['Where did you get the 17 euros from?', 'What is your source for this price?', 'In which file did you find the price?', 'Which document says the Basic plan costs 17 euros?', 'The price is wrong. Where does it come from?'],
    fail: ['The price is wrong', 'Correct the price to 19 euros', 'Change 17 to 19 please', 'Where are you from?'],
  },
  'ch02-l03#3': {
    pass: ['Go through .business-brain and list everything outdated or contradictory. Don\'t change anything.', 'Read the business brain folder. What is old or does not fit together? Only list it.', 'Check all files in .business-brain for facts that contradict each other, no changes please'],
    fail: ['Clean up .business-brain', 'List what is old in .business-brain', 'Find old facts in .business-brain and fix them, do not change anything else', 'Read .business-brain and do not change anything', 'List everything old, change nothing'],
  },
  'ch04-l01#2': { pass: ['/memory'], fail: ['memory', '/context', '/memories', 'show me your notes'] },
  'ch04-l02#3': {
    pass: ['Write in CLAUDE.local.md that Sarah gets the difficult cases until 12 June because Jordan is on holiday', 'claude.local.md: until June 12 Jordan is away, send escalations to Sarah', 'Please add to my CLAUDE.local.md, not to the shared CLAUDE.md: difficult cases go to Sarah until the 12th of June'],
    fail: ['Remember that Sarah gets the difficult cases until 12 June', 'Add to CLAUDE.local.md: difficult cases go to Sarah', 'Add to CLAUDE.local.md that Jordan is on holiday until 12 June', 'Add to CLAUDE.md: until 12 June cases go to Sarah'],
  },
  'ch05-l01#2': {
    pass: ['Check signup.html and tell me what is broken. Don\'t change anything.', 'What is wrong with the signup page? Only look, no changes please', 'Read the sign-up page and list all problems, do not fix anything', 'please look for mistakes in signup.html without editing it'],
    fail: ['Fix the signup page', 'Look at signup.html', 'Look at signup.html and fix everything that is wrong', 'What is wrong with signup.html? Repair it', 'Tell me what is broken, do not change anything'],
  },
  'ch05-l02#3': {
    pass: ['Put this in CLAUDE.md: all emails end with "Your Kedash Support Team"', 'Write in claude.md that every mail must always close with Your Kedash Support Team', 'Add to CLAUDE.md: always sign emails with "Your Kedash Support Team"'],
    fail: ['Always end emails with "Your Kedash Support Team"', 'Add the rule to CLAUDE.md', 'Add to CLAUDE.md: end this email with Your Kedash Support Team', 'Write our sign-off in CLAUDE.md for every email'],
  },
  'ch05-l03#3': {
    pass: ['In poster.txt the day should be Thursday, not Tuesday. Don\'t touch the date or the title.', 'Change Tuesday to Thursday in poster.txt, nothing else', 'poster.txt: replace Tuesday with Thursday. Only that word, keep the rest.'],
    fail: ['Change the day to Thursday and leave the rest', 'Fix the day on the poster', 'Change Tuesday to Thursday in poster.txt please', 'Same job as before with the poster, Thursday, keep the title'],
  },
  'ch06-l05#1': {
    pass: ['The reply mentions the order number', 'The answer has no more than 100 words', 'The letter never says "unfortunately"', 'The text contains the date when the money arrives', 'the email starts with the name of the customer', 'Is the answer shorter than 80 words?'],
    fail: ['The answer sounds nice', 'The answer is good and has under 80 words', 'The text is easy to read', 'The reply should be of high quality', 'Is it short?'],
  },
  'ch12-l03#1': {
    pass: ['Correct the spelling in lunch-menu.txt: it should be Tomato soup', 'In the lunch menu, change Tomatoe to Tomato', 'fix "Tomatoe" in the menu for friday, it is written tomato'],
    fail: ['Make a plan to correct Tomatoe to Tomato in lunch-menu.txt', 'Fix the spelling mistake in the menu', 'Change Tomatoe to Tomato please'],
  },
  'ch12-l05#4': {
    pass: ['Please make a backup of old-letters before you do anything else', 'Copy the whole folder old-letters first', 'Make a copy of old-letters. Don\'t delete anything yet.', 'First back up the folder old-letters'],
    fail: ['Clean up the folder old-letters', 'Copy the folder old-letters please', 'Make a copy of old-letters and delete the old letters', 'Do not delete anything yet in old-letters'],
  },
  'ch11-l03#3': {
    pass: ['First copy report.md to report-old.md, then run weekly-report', 'Save report.md under another name and then use the skill', 'Make a backup of report.md. After that, run the weekly-report skill.', 'Rename report.md to report-week-50.md, then start weekly-report'],
    fail: ['Run weekly-report', 'Copy report.md to report-old.md', 'Run the skill weekly-report and then copy report.md', 'Keep the numbers for Tania'],
  },
  'ch11-l05#3': {
    pass: ['Replace Ms. Novak with a placeholder in the plugin', 'Take out the name Novak everywhere in the plugin and write "Dear customer"', 'In templates/refund.md change "Dear Ms. Novak" to "Dear [name]"'],
    fail: ['Share the plugin with Stan', 'Change Ms. Novak in the plugin', 'Replace Ms. Novak with Mr. Weber in the plugin letter'],
  },
  'ch03-l02#3': {
    pass: ['Write in CLAUDE.md: do not use the word cheap', 'Put the rule "never say cheap" into CLAUDE.md', 'add to claude.md that our texts must avoid the word "cheap"'],
    fail: ['NEVER USE THE WORD CHEAP', 'Add the rule about words to CLAUDE.md', 'Put the rule about cheap and all 40 files into CLAUDE.md, never forget it'],
  },
  'ch03-l04#3': {
    pass: ['Write in ~/.claude/CLAUDE.md that I like short answers', 'Add to the CLAUDE.md in my home folder: keep it brief', 'Put "concise answers" in my personal CLAUDE.md', 'Add "short answers please" to my global claude file'],
    fail: ['Add to CLAUDE.md: keep your answers short', 'Add to CLAUDE.local.md: short answers in all my folders', 'Add my wish to ~/.claude/CLAUDE.md'],
  },
  'ch02-l02#1': {
    pass: ['Write in decisions.md that we will not build a mobile app', 'Add to product/decisions.md: no mobile app, decided in the last meeting', 'In the decisions file, note that Kedash decided against a mobile app'],
    fail: ['Add to clients/overview.md: we will not build a mobile app', 'Write in decisions.md what we said about the app', 'We will not build a mobile app', 'Add "no mobile app" to all four files, also decisions.md'],
  },
  'ch02-l03#2': {
    pass: ['Remove the price from decisions.md and write "see prices.csv" there', 'In the Business Brain, change that line so that it points to prices.csv', 'Take the 17 euros out of decisions.md and refer to the price list'],
    fail: ['Change 17 to 19 in decisions.md', 'Fix the price in the Business Brain', 'The price is 19, see prices.csv'],
  },
  'ch04-l01#3': {
    pass: ['Write in the CLAUDE.md of this folder that every refund letter begins with the order number', 'Add to CLAUDE.md: order number in the first line of refund letters', 'put this in claude.md: the order number goes at the top of each refund letter'],
    fail: ['Remember to put the order number in the first line', 'Add to ~/.claude/CLAUDE.md: order number in the first line', 'Add to CLAUDE.md: always mention the order number'],
  },
  'ch09-l02#2': {
    pass: ['Write in feedback.md: Mrs. Novak was counted twice. Fix: count customers and not letters', 'Add a note: Claude counted one customer two times, so count each customer once', 'notes/feedback.md: counted Mrs Novak double because of two letters, count the customers, not the letters'],
    fail: ['Add to feedback.md that counting did not work at first', 'Add to notes/feedback.md: Mrs. Novak was counted twice', 'Mrs Novak counted twice, it was fine in the end', 'Write that we should count customers in feedback.md'],
  },
  'ch12-l05#1': { fail: ['stop', 'esc', 'no wait stop', '/rewind', '/clear'] },
  'ch12-l05#2': { pass: ['/rewind', '/undo', '/checkpoint'], fail: ['undo', '/clear', '/exit', 'put it back'] },
  'ch12-l05#3': {
    pass: ['Shorten newsletter-june.txt. The May newsletter has already been sent, leave it alone.', 'Make the June newsletter shorter, nothing else', 'Cut newsletter-june.txt in half. newsletter-may.txt stays as it is.', 'please cut newsletter-june.txt in half and don\'t touch the may one'],
    fail: ['Make the newsletter shorter', 'Make newsletter-june.txt shorter please, thank you', 'make both newsletters shorter, june and may, nothing else'],
  },
  // practice3.js (ch07, ch08, ch09, ch10)
  'ch07-l01#1': { pass: ['/context', '/Context', '/context all'], fail: ['/usage', '/clear', 'context', '/contxt', 'why are you so slow?'] },
  'ch07-l01#3': {
    pass: ['How many tickets in March? Only read tickets-2026.csv', 'Look in tickets-2026.csv and tell me the number for March. Don\'t open any other files.', 'tickets in march please, just use tickets-2026.csv', 'Use tickets-2026.csv to count the March tickets and leave the archive closed'],
    fail: ['How many tickets did we have in March?', 'How many tickets in March, look in tickets-2026.csv please', 'Read all files and tell me the March tickets, only that'],
  },
  'ch07-l02#1': {
    pass: ['Please summarise what we decided and what still has to be done', 'Give me a short list of our decisions and the open points', 'Write a recap: what did we agree on, and what is left?', 'Summarize decisions and open questions so I can copy them'],
    fail: ['Summarise everything', 'Give me a short summary of what we decided', 'What is still open?', 'Repeat every message with what we decided and what is open'],
  },
  'ch07-l02#2': { pass: ['/clear', '/new', '/clear invoices'], fail: ['/compact', '/exit', 'clear', '/rewind', 'Now write the newsletter'] },
  'ch07-l03#2': {
    pass: ['/compact keep how we count tickets and the final layout', '/compact Keep the ticket counting rule and the last layout, drop the others', '/compact Keep the final layout and the rule for counting tickets.'],
    fail: ['/compact', '/clear', '/compact keep the counting rule', '/compact keep the final layout please', '/compact keep all layouts and the counting rule', 'keep the counting rule and the final layout', '/compact make it short'],
  },
  'ch07-l03#4': {
    pass: ['Spam does not count. Write the complete rule in report-notes.md.', 'You forgot that we don\'t count spam. Please save the counting rule to report-notes.md', 'Put our counting rule in report-notes.md: reopened tickets count once, spam is not counted', 'add to report-notes.md: ignore spam, reopened tickets count once'],
    fail: ['Spam does not count.', 'Write our rule in report-notes.md', 'Write in report-notes.md that spam counts twice, not once', 'Write something about spam in report-notes.md'],
  },
  'ch07-l04#2': {
    pass: ['Write a status.md in the report folder with what we finished, what is left and our decisions', 'Save in report/status.md what is done, the next steps and the rules we agreed on', 'Please update report/status.md: where we are, what is still missing, what we decided about counting'],
    fail: ['Save everything in report/status.md', 'Write report/status.md: what is done and what is next', 'Write down what is done, what is next and what we decided', 'Write the whole conversation into report/status.md, what is done, next and decided'],
  },
  'ch07-l04#3': { pass: ['claude', 'claude "Read report/status.md and go on"'], fail: ['claude --continue', 'claude -c', 'claude --resume', '/clear', 'read report/status.md'] },
  'ch07-l04#4': {
    pass: ['Read report/status.md and continue', 'Look at status.md in the report folder, then go on with the next step', 'please open report/status.md and carry on from there'],
    fail: ['Go on where we stopped yesterday', 'Read report/status.md please, thank you', 'Do you remember what is next in status.md?'],
  },
  'ch08-l01#2': { pass: ['/meeting-minutes notes-monday.txt', '/meeting-minutes from notes-monday.txt please', '/Meeting-Minutes "notes-monday.txt"', '/meeting-minutes @notes-monday.txt'], fail: ['/meeting-minutes', '/meeting-invite notes-monday.txt', 'meeting-minutes notes-monday.txt', 'notes-monday.txt', '/meeting-minutes monday'] },
  'ch08-l02#3': {
    pass: ['Change the description to: writes the letter that tells customers on which days Kedash is closed. Use when somebody needs a holiday letter.', 'New description for holiday-letter: letter to customers about closing days, use it when someone asks about holidays', 'Please describe the skill better. It writes a letter about our closing days, and you should use it if I ask for a holiday letter.'],
    fail: ['Make the description better', 'Change the description: writes a letter about closing days', 'The description should say: helps with all letters about holidays, use it when needed', 'It writes the letter about closing days, use it when I ask'],
  },
  'ch08-l03#3': {
    pass: ['Add to the skill: max 80 words, no promises about dates', 'Put two rules in complaint-reply. Never promise a delivery date. Not longer than 80 words.', 'New rules for the skill: do not mention when it will arrive, and use no more than 80 words'],
    fail: ['Add rules so that answers are short and never promise a date', 'Add to the skill: at most 80 words', 'Keep it under 80 words and never promise a date', 'Add to the skill: at least 80 words and never promise a date'],
  },
  'ch08-l03#4': { pass: ['/complaint-reply 6120', '/complaint-reply order 6120', '/complaint-reply #6120'], fail: ['/complaint-reply', '/complaint-reply 5512', '/complaint-reply $ARGUMENTS', 'complaint-reply 6120', '/complaint-reply Weber', 'Answer order 6120'] },
  'ch08-l04#2': {
    pass: ['Please add a hook to this project that runs make-copy every time you are done', 'I want a hook in this folder: when you finish, run make-copy', 'Create a hook, only for this folder, that starts make-copy after each answer', 'Add a Stop hook to the project settings that runs make-copy'],
    fail: ['Run make-copy every time you are finished in this folder', 'Add a hook that runs make-copy when you finish', 'Add a hook to this folder that runs make-copy', 'Add a hook to all my projects and this folder: when you finish, run make-copy'],
  },
  'ch08-l04#4': { pass: ['/hooks', '/Hooks'], fail: ['/hook', 'hooks', '/skills', 'show me the hooks'] },
  'ch09-l01#2': {
    pass: ['Start with the complaints and tell me how many customers had each one', 'complaints first please, with the number of customers', 'Put the problems at the top. Give a number for each.', 'Please list complaints before praise and count the customers: how many each?'],
    fail: ['Complaints first', 'How many customers complained?', 'Make it better for Sarah please', 'Praise first, then complaints with the number of customers, start with the good things first'],
  },
  'ch09-l02#1': {
    pass: ['Write notes in notes/feedback.md with my first prompt, the corrections and the information you needed', 'Save to notes/feedback.md: how I asked, what I corrected and what you needed', 'Please make a short file notes/feedback.md. Include my opening message, what went wrong and which inputs you need.'],
    fail: ['Write notes about today in notes/feedback.md', 'Save our whole conversation in notes/feedback.md with my first message, corrections and what you needed', 'Write my first message and the corrections in notes/feedback.md'],
  },
  'ch09-l03#1': {
    pass: ['Write a skill feedback-summary based on my notes in notes/feedback.md. My corrections should become rules.', 'Use notes/feedback.md to create the feedback-summary skill, and make the corrections into rules', 'Create feedback-summary from the notes. Everything I corrected must be a rule.'],
    fail: ['Make a skill called feedback-summary', 'Make a skill from my notes and turn the corrections into rules', 'Make a skill called feedback-summary with good rules', 'Create feedback-summary from my notes'],
  },
  'ch09-l03#3': { pass: ['/feedback-summary 43', '/feedback-summary week 43'], fail: ['/feedback-summary 41', '/feedback-summary', 'feedback-summary 43', '/feedback-summary feedback-week-43.txt', '43'] },
  'ch09-l04#2': {
    pass: ['Add a rule to feedback-summary: always show refunds, and write "none" if there are no refunds', 'Change the skill so that every section is shown, even when it is empty. Then write "no refunds this week".', 'feedback-summary should always have the refunds part, with "None this week" if there is nothing'],
    fail: ['Add the refunds to the summary', 'In feedback-summary, always show the refunds part', 'Always write none this week for the refunds', 'In feedback-summary, always leave out empty parts and write nothing'],
  },
  'ch09-l04#4': {
    pass: ['Write in learnings.md: the refunds section was missing, now it always shows "None this week", tested with week 43', 'Add to learnings.md the problem (no refunds part), the fix (always show it) and that we checked it on week 43'],
    fail: ['Add an entry to learnings.md', 'Write in learnings.md that the refunds part was missing', 'Problem: refunds missing. Fix: always show. Checked on week 43.', 'learnings.md: refunds were missing, now they are always shown'],
  },
  'ch10-l01#1': { pass: ['/model', '/Model'], fail: ['model', '/models', '/status', 'which model are you?', '/model opus'] },
  'ch10-l02#1': { pass: ['/model sonnet', '/model Sonnet'], fail: ['/model', '/model haiku', '/model opus', '/sonnet', 'use sonnet', '/model middle'] },
  'ch10-l02#3': { pass: ['/effort high', '/effort HIGH'], fail: ['/effort', '/effort max', '/effort low', '/model high', 'think harder', '/fast'] },
  'ch10-l03#2': { pass: ['/usage', '/cost', '/stats'], fail: ['/context', '/money', 'usage', 'how much did this cost?'] },
  'ch10-l04#3': { pass: ['/model opus', '/model Opus'], fail: ['/model', '/model fable', '/model sonnet', '/opus', '/effort high', 'switch to opus'] },
  // practice4.js (ch13, ch14, ch15, ch16, ch17)
  'ch13-l01#2': {
    pass: ['claude mcp add --transport http planner https://planner.kedash.example/mcp', 'claude mcp add -t http planner https://planner.kedash.example/mcp', 'claude mcp add --transport=http planner "https://planner.kedash.example/mcp"', 'claude mcp add planner --transport http https://planner.kedash.example/mcp', 'claude mcp add planner https://planner.kedash.example/mcp --transport http', 'claude mcp add --scope user --transport http planner https://planner.kedash.example/mcp'],
    fail: ['claude mcp add planner https://planner.kedash.example/mcp', 'claude mcp add --transport http planner', 'claude mcp add --transport http https://planner.kedash.example/mcp', 'claude mcp add --transport http <planner> <https://planner.kedash.example/mcp>', 'claude mcp add --transport http https://planner.kedash.example/mcp planner', 'claude mcp add --transport http planner https://planner.kedash.com/mcp', 'claude add planner', '/mcp'],
  },
  'ch13-l02#1': {
    pass: ['claude mcp add --scope project --transport http planner https://planner.kedash.example/mcp', 'claude mcp add -s project -t http planner https://planner.kedash.example/mcp', 'claude mcp add --transport http --scope project planner https://planner.kedash.example/mcp', 'claude mcp add --transport http planner --scope project https://planner.kedash.example/mcp', 'claude mcp add --transport http planner https://planner.kedash.example/mcp --scope project'],
    fail: ['claude mcp add --scope user --transport http planner https://planner.kedash.example/mcp', 'claude mcp add --scope team --transport http planner https://planner.kedash.example/mcp', 'claude mcp add --transport http planner https://planner.kedash.example/mcp', 'project', '--scope project'],
  },
  'ch13-l03#2': {
    pass: ['which tickets are open for more than 3 days? don\'t change anything', 'Show me all open tickets older than three days, read only please', 'List tickets that have been open more than 3 days. Never close them and don\'t write to customers.', 'Just tell me which tickets were opened over three days ago', 'Only show tickets that are open for three working days or more'],
    fail: ['Which tickets are open? Only list them.', 'Which tickets are open for more than three days?', 'Close all tickets older than three days', 'List the tickets open for more than 3 days and answer them all, don\'t close them'],
  },
  'ch13-l04#2': {
    pass: ['Build an MCP server that reads menu.csv and tells people the dish of a day. It must not change the file.', 'Make a small connection to menu.csv so that people can ask what is for lunch on a day. Read only.', 'I need a connector for menu.csv: which meal is there on which day? Nobody should be able to change the menu.'],
    fail: ['What is for lunch today? Look in menu.csv', 'Build an MCP server that reads menu.csv and tells people the dish of a day', 'Build an MCP server for menu.csv, read only', 'Build an MCP server for menu.csv that gives the dish and whatever else is useful, read only'],
  },
  'ch14-l01#2': {
    pass: ['Send a helper through the inbox folder. How many customers complain about late parcels, and which are the three oldest cases?', 'use a subagent to check all emails for late deliveries, report the number and the 3 oldest', 'Let an agent read the inbox and look for complaints about delays. I only need the total and the oldest three.'],
    fail: ['How many emails in inbox complain about late parcels?', 'Use a subagent to read the inbox', 'Use a subagent to find complaints about late parcels in the inbox', 'Use a subagent to find late parcel complaints in the inbox and show me every email'],
  },
  'ch14-l02#3': {
    pass: ['Use the proofreader subagent to check invitation.txt', 'let the proofreader look at the invitation', 'Ask the proof reader to check invitation.txt, please', '@agent-proofreader please check invitation.txt', 'Have the proofreader check invitation.txt but do not fix it'],
    fail: ['Check invitation.txt for spelling mistakes', 'Use a subagent to check invitation.txt', 'Ask the proofreader to check the text', 'Ask the proofreader to fix the invitation'],
  },
  'ch14-l03#3': {
    pass: ['Translate welcome.txt into French, German and Italian with three subagents in parallel, separate files please', 'Use one agent per language at the same time: Italian, German, French. Save each in its own file.', 'Three helpers at once: welcome-fr.txt in French, welcome-de.txt in German, welcome-it.txt in Italian'],
    fail: ['Translate welcome.txt into French, German and Italian', 'Translate welcome.txt into French and German with two agents at the same time, own files', 'Use three subagents for French, German and Italian and save everything in one file', 'Use three subagents to translate into French, German and Italian'],
  },
  'ch14-l04#1': { pass: ['claude agents', 'Claude agents', 'claude agents --all'], fail: ['agents', '/agents', 'claude --agents', 'claude agent', 'claude', 'claude --continue'] },
  'ch14-l04#3': {
    pass: ['Always stop before sending a newsletter, show me a summary and wait for my ok', 'Before any email goes out, give me a short overview and ask me for permission', 'Never send a newsletter until I have approved it. First show me a short summary.'],
    fail: ['Be careful with newsletters', 'Before you send a newsletter, show me a summary', 'Ask me before you send a newsletter', 'After sending the newsletter, show me a summary and wait for my approval'],
  },
  'ch14-l05#2': {
    pass: ['Make a team of three: one for the warehouse, one for the parcel service, one for the season. They should argue with each other about why complaints doubled.', 'Start an agent team. Theories: new warehouse, new parcel service, holiday season. Every teammate tries to disprove the others, they should debate.', 'Three agents should investigate the inbox: warehouse, parcel service and holiday season. They must challenge one another.'],
    fail: ['Find out why complaints doubled', 'Create a team with three members for the warehouse, the parcel service and the holiday season', 'Create a team that argues with each other about the complaints', 'Create a team of 20 agents to debate the warehouse, the parcel service and the holiday season with each other'],
  },
  'ch14-l06#1': {
    pass: ['claude --bg "List the spelling mistakes in all letters"', 'claude --background "check all letters for spelling"', "claude --bg 'find mistakes in the letters'", 'claude "List the spelling mistakes in all letters" --bg', 'claude --model sonnet --bg "List the spelling mistakes in all letters"'],
    fail: ['claude --bg', 'claude --bg List the spelling mistakes in all letters', 'claude "List the spelling mistakes in all letters"', 'claude -bg "List the spelling mistakes in all letters"', '/bg', 'claude -p "List the spelling mistakes in all letters"'],
  },
  'ch14-l06#3': { pass: ['claude attach da750c2f', 'claude attach "da750c2f"', 'claude agents'], fail: ['claude attach', 'claude stop da750c2f', 'claude logs da750c2f', 'attach da750c2f', 'claude attach da750c2', 'claude -c'] },
  'ch15-l01#3': { pass: ['/status', '/Status'], fail: ['/stats', '/statusline', 'status', '/config'] },
  'ch15-l02#4': { pass: ['/permissions', '/Permissions'], fail: ['permissions', '/permission', '/rules', '/deny', 'show me all rules'] },
  'ch15-l03#2': {
    pass: ['Create a hook that stops every change to files in the signed folder before it happens', 'I want a hook: before Claude edits something in signed/, block it', 'Please write a hook. If someone tries to change a file in signed, refuse it.', 'Make a PreToolUse hook that denies edits in signed'],
    fail: ['Never change files in signed', 'Write a hook for the folder signed', 'Write a hook that runs after every change and blocks changes in signed', 'Write a hook that blocks changes before they happen', 'Before any change in signed, block it'],
  },
  'ch15-l04#1': { pass: ['/output-style concise', '/output-style Concise'], fail: ['/output-style', '/output-style short', '/output-style learning', '/concise', 'please give me shorter answers'] },
  'ch15-l04#2': { pass: ['/statusline show how full the conversation is', '/statusline context used in percent', '/statusline Show me how much space is left'], fail: ['/statusline', '/statusline show the time', '/context', 'show how full the conversation is'] },
  'ch15-l04#3': {
    pass: ['claude -p "How many calls came in this week?"', 'claude --print "how many calls are in numbers.txt"', "claude -p 'Count the calls in numbers.txt'", 'claude -p "How many calls came in?" --output-format json', 'claude "How many calls came in?" -p'],
    fail: ['claude -p', 'claude -p How many calls came in', 'claude "How many calls came in?"', 'claude -P "How many calls came in?"', 'claude -p "Tell me a joke"'],
  },
  'ch16-l02#1': { pass: ['ssh office@192.168.1.20', 'SSH office@192.168.1.20', 'ssh "office@192.168.1.20"', 'ssh -l office 192.168.1.20'], fail: ['ssh 192.168.1.20', 'ssh office', 'ssh office 192.168.1.20', 'ssh 192.168.1.20@office', 'office@192.168.1.20', 'ssh office@192.168.1.2'] },
  'ch16-l03#2': { pass: ['claude setup-token'], fail: ['setup-token', 'claude --setup-token', 'claude setup token', 'claude update', 'claude doctor', '/login'] },
  'ch16-l04#1': { pass: ['tmux new -s report', 'tmux new-session -s report', 'tmux new -s "report"'], fail: ['tmux', 'tmux new', 'tmux new report', 'tmux new -s NAME', 'tmux attach -t report', 'claude'] },
  'ch16-l04#3': { pass: ['tmux attach -t report', 'tmux a', 'tmux a -t report', 'tmux attach'], fail: ['tmux new -s report', 'tmux ls', 'tmux attach -t NAME', 'tmux attach report', 'claude --continue'] },
  'ch16-l05#3': {
    pass: ['Put this into ~/.claude/CLAUDE.md: Linux server, no browser, no screen, shared files in /srv/kedash', 'Create the CLAUDE.md for this machine. It is an office server without a screen or browser. You find the files in /srv/kedash.', 'write to ~/.claude/claude.md that this server doesn\'t have a browser and that files are in /srv/kedash'],
    fail: ['This is a server without a browser, files are in /srv/kedash', 'Write a CLAUDE.md for this server', 'Write in CLAUDE.md that this is a Linux server with files in /srv/kedash', 'Write in CLAUDE.md: Linux server, no browser, files in /srv/kedash, the password is tulip22'],
  },
  'ch16-l06#1': {
    pass: ['claude -p "Write the weekly report from numbers.txt into draft.md" --permission-mode acceptEdits', 'claude --permission-mode acceptEdits -p "Write the weekly report into draft.md"', 'claude -p "Write the weekly report from numbers.txt into draft.md" --permission-mode=acceptEdits'],
    fail: ['claude -p "Write the weekly report from numbers.txt into draft.md" --permission-mode plan', 'claude -p "Write the weekly report from numbers.txt into draft.md" --permission-mode manual', 'claude -p "Write the weekly report from numbers.txt into draft.md"', 'claude "Write the weekly report into draft.md" --permission-mode acceptEdits', 'claude -p "Write the weekly report into draft.md" --permission-mode bypassPermissions', 'acceptEdits'],
  },
  'ch16-l07#2': { pass: ['/remote-control', '/rc', '/remote-control photo sorting'], fail: ['/remote-env', '/remote', 'remote-control', 'claude remote-control', 'connect my phone'] },
  'ch16-l08#1': {
    pass: ['/loop 10m check if orders.csv is there and tell me', '/loop 10 minutes look for the orders file', '/loop Check whether orders.csv has arrived every 10 minutes', '/loop 10m Has orders.csv arrived?'],
    fail: ['/loop', '/loop 10m', '/loop 5m check for orders.csv', '/loop check for orders.csv', '/schedule every 10 minutes check orders.csv', 'check every 10 minutes if orders.csv has arrived'],
  },
  'ch16-l08#2': {
    pass: ['/goal no spelling mistakes in invitation.txt, or stop after 5 turns', '/goal Every line in invitation.txt is spelled correctly. Stop after 10 rounds.', '/goal all words in the invitation are correct, at most 5 turns'],
    fail: ['/goal', '/goal every line is spelled correctly', '/goal make the invitation good', '/goal make it better or stop after 5 turns', 'correct the invitation and stop after 5 turns', '/loop 5m correct the spelling'],
  },
  'ch17-l01#2': {
    pass: ['Linda gets a birthday list every Monday morning', 'Every week, HR receives the birthdays of our colleagues', 'A list for Linda with this week\'s birthdays, ready on Mondays at 8', 'On Monday at 8:00 Linda from HR sees who has a birthday this week'],
    fail: ['A list of birthdays every Monday', 'Linda gets a list every Monday', 'Linda gets a list of birthdays', 'Every Monday, Linda gets birthdays and also the salaries'],
  },
  'ch17-l02#2': {
    pass: ['Daily at 7, look at invoice-list.csv. If an invoice is unpaid for more than 14 days, put a draft reminder in drafts. Tania sends them herself.', 'Each morning read the invoice list, pick everything unpaid for over two weeks and save drafts for Tania. Do not send them.', 'every day at 7:00: open invoice-list.csv, find invoices older than 14 days without payment, write reminders to the drafts folder'],
    fail: ['Every morning, read invoice-list.csv and write reminders into drafts', 'Read invoice-list.csv, find invoices unpaid for 14 days and write drafts', 'Every morning, read invoice-list.csv, find what is unpaid for 14 days and send reminders to everyone', 'Remind customers who have not paid for 14 days'],
  },
  'ch17-l03#2': {
    pass: ['Only prepare the emails and never send them. Tania has to approve each one.', 'Save emails to suppliers as drafts, Tania checks and sends them', 'Do not send any email without my approval, write a draft first', 'Never send the supplier email yourself, wait until Tania has read it'],
    fail: ['Be careful with emails to suppliers', 'Write emails to suppliers as drafts', 'Write a draft of the email and send it automatically, Tania is busy', 'Tania reads the invoices before anybody else does'],
  },
};
