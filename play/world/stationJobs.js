// stationJobs.js: what the player does at each hands-on station. Pure data.
//
// One station per chapter. Its steps ARE steps of that chapter's practice
// exercises (data/practice1.js … practice4.js), judged by the same checker
// (window.Practice.check). Here is only what a room needs on top:
//   lesson   the lesson whose practice this is: doing the station counts as it
//   after    the station opens when this lesson has been read (default: lesson)
//   floor, at [x, z], turn (degrees; 0 looks toward +z)
//   name     as on the sign; todo: the compass text
//   steps    { from: 'lesson-id:index', say, good? } `say` replaces the text of
//            the exercise, because at a station the evidence stands in the room
//   teacher  [when it is done, when the player comes back later]
// The rig with the same chapter id (stationRigs*.js) acts every step out.
// scripts/audit/stations.mjs checks this file against the exercises.
// No sentence here is spoken aloud.

export const JOBS = {
  ch01: {
    name: 'The answer desk', lesson: 'ch01-l01', floor: 1, at: [5.4, 10.3], turn: 180,
    steps: [
      { from: 'ch01-l01:0', say: 'Linda needs to know what is due by Friday. It is in your notes, but the machine that can read them is asleep. Wake it: start Claude Code.' },
      { from: 'ch01-l01:1', say: 'It is awake, and it asks before it opens the folder in front of it. You made that folder yourself and know every file in it.' },
      { from: 'ch01-l01:2', say: 'The folder is open. Ask what Linda wants to know. The notes are in the file `handover.txt`. Use your own words.' },
      { from: 'ch01-l01:3', say: 'A slip came out with two points for Linda. She is waiting.' },
    ],
    teacher: ['Two points, and you compared them with the note first. That is all I need from anybody.', 'It is awake whenever you are. I still say good morning to it. You never know.'],
  },
  ch05: {
    name: 'The message press', lesson: 'ch05-l04', floor: 1, at: [-29, -11.75], turn: 180,
    steps: [
      { from: 'ch05-l04:0', say: 'A note from Tania: "Customers overlook the amount in our payment reminder, please fix that. Oh, and find a date for the summer party."' },
      { from: 'ch05-l04:1', say: 'The reminder is on the board: `reminder.txt`. The amount and the due date should come first, because customers overlook them. The last line is a legal text and must stay word for word. Fill the four slots with one message.' },
      { from: 'ch05-l01:0', say: 'Next page: `contact.html`. You close at **18:00** now, not at 17:00. The phone number is correct and must stay. Tell Claude.' },
    ],
    teacher: ['Four slots, and not one left to guess. That is a message I would pin on the wall.', 'Whenever an answer comes out odd, look which slot was empty. It is nearly always the limit.'],
  },
  ch06: {
    name: 'The filing wall', lesson: 'ch06-l03', floor: 1, at: [-16.4, -4.75], turn: 0,
    steps: [
      { from: 'ch06-l03:0', say: 'The product "HomeBox" gets a new name: "Kedash Box". It is written on papers somewhere in these 16 drawers. Before anything changes, find out where.' },
      { from: 'ch06-l03:1', say: 'Four drawers are open. Now give the order to rename. But nobody may change the signed contract, `contract-2024.txt`.' },
      { from: 'ch06-l03:2', say: 'Claude says it is done. Do not just believe it. Ask for one last search.' },
    ],
    teacher: ['Look first, change second, look again. And the contract still has its seal. Diana will want to frame this.', 'Every drawer in its place, and still nobody has claimed the socks.'],
  },
  ch12: {
    name: 'The plan board', lesson: 'ch12-l04', floor: 1, at: [-32.35, 26.6], turn: 90,
    steps: [
      { from: 'ch12-l04:0', say: 'You asked: "Move the January invoices to the archive. **Leave unpaid invoices where they are.**" Claude pinned up its plan. The invoices lie below it; the red ones are not paid.' },
      { from: 'ch12-l04:1', say: 'Step 2 hangs crooked. Tell Claude how to correct it. The file `invoice-list.csv` has a column that says which invoices are paid.' },
      { from: 'ch12-l04:2', say: 'The new plan: 19 invoices move, 5 stay. It fits what you asked for, and still nothing has moved.' },
    ],
    teacher: ['You found the mistake while it was still a piece of paper. That is the cheapest place to find one.', 'Nineteen in the box, five on the table. I count them now and then. It calms me.'],
  },
  ch11: {
    name: 'The switchboard', lesson: 'ch11-l01', floor: 2, at: [-13.5, -9], turn: 0,
    steps: [
      { from: 'ch11-l01:0', say: 'You and Claude have worked on the new price list all morning, and you are **not finished**. The pile of talk is so high that Claude mixes things up. Make it shorter, but Claude must still know the prices you decided.' },
      { from: 'ch11-l01:1', say: 'Next you want to start a big job. How much of your plan have you already used? You type `/us` and look at the list.' },
      { from: 'ch11-l01:2', say: 'Kenji calls about the newsletter. You wrote it with Claude yesterday, in **another** conversation. Get the list of your earlier conversations.' },
    ],
    teacher: ['Three calls, three right sockets. And the price list is still in one piece.', 'If you forget a name, type the slash and read the list. I do it every day.'],
  },
  ch03: {
    name: 'The memory wall', lesson: 'ch03-l03', floor: 2, at: [9.4, -11.9], turn: 0,
    steps: [
      { from: 'ch03-l03:0', say: 'This wall is the file `CLAUDE.md` of your team. Claude reads all of it, every time. Test each note with one question: would Claude do something **wrong** without it?' },
      { from: 'ch03-l03:1', say: 'The long strip is the voice guide: four pages about how Kedash writes. You only need it for texts to customers. Tell Claude to move it into its own file, `voice-guide.md`. But the wall must still say **when** to open that file.' },
      { from: 'ch03-l03:2', say: 'Stan keeps his rules for letters in a small file. At the top it says: only for files in `templates/`. He complains: "Claude has not read my rules!" You open one of the templates, and Claude writes: `Loaded .claude/rules/customer-replies.md`' },
    ],
    teacher: ['A short wall is a wall that gets read. The founder can keep her story in the frame downstairs.', 'Before you pin something up here, ask what goes wrong without it. Mostly the answer is: nothing.'],
  },
  ch02: {
    name: 'The company voice', lesson: 'ch02-l01', floor: 2, at: [-10.6, 6.9], turn: 0,
    steps: [
      { from: 'ch02-l01:0', say: 'The ticket list was slow this morning, and your clients want to know what happened. Claude\'s text on the board could come from any company in the world.' },
      { from: 'ch02-l01:1', say: 'The line is in `voice.md` now. Ask again for two sentences for your clients, and let Claude read the file first. The facts: slow from 9:10 to 9:40. It is fixed. No tickets were lost.' },
      { from: 'ch02-l01:2' },
    ],
    teacher: ['Now it sounds like us. Start with one true page, and let it grow slowly.', 'One page on the shelf, and Stan still asks about the twenty years of boxes. The answer is still no.'],
  },
  ch04: {
    name: 'The pigeonholes', lesson: 'ch04-l02', floor: 2, at: [12.2, 10.2], turn: 180,
    steps: [
      { from: 'ch04-l02:0', say: 'The first note: seven work steps for the Friday report. Somebody wanted to put them into `CLAUDE.md`.' },
      { from: 'ch04-l02:1' },
      { from: 'ch04-l02:2', say: 'The third note is **only for you**: Jordan is on holiday until 12 June, and until then you send difficult cases to Sarah. Put it in `CLAUDE.local.md`, the file for your own additions to this folder.' },
    ],
    teacher: ['Every note has a home, and nobody has to read a thing that is not for them.', 'Who needs it, and for how long? Two questions, four holes. It always works out.'],
  },
  ch07: {
    name: 'The token meter', lesson: 'ch07-l01', floor: 3, at: [-14, -8.6], turn: 0,
    steps: [
      { from: 'ch07-l01:0', say: 'You began this morning with "Read the whole archive folder first", to be thorough. Now each answer takes longer. Look at what is lying on Claude\'s desk. The technical word for the desk is "context".' },
      { from: 'ch07-l01:1', say: 'The glass is clear now. "Messages" is your conversation, with everything Claude read in it: 244 thousand tokens. Tokens are pieces of words.' },
      { from: 'ch07-l01:2', say: 'You start fresh. Your real question was: how many tickets did we have in March? The answer is in `tickets-2026.csv`. Ask it so that Claude leaves the 46 archive files closed this time.' },
    ],
    teacher: ['One file instead of forty-six. The answer is the same, and you got it before your tea was cold.', 'When it gets slow, look at the glass first. Then you know what to take off the desk.'],
  },
  ch08: {
    name: 'The recipe machine', lesson: 'ch08-l03', floor: 3, at: [9.4, -11.6], turn: 0,
    steps: [
      { from: 'ch08-l03:0', say: 'You answer complaints every day, and you want a skill called `complaint-reply`. The machine only finds it in the right place.' },
      { from: 'ch08-l03:1', say: 'It works, but only for one customer. Read the second line on the machine: "Look up order 5512".' },
      { from: 'ch08-l03:2', say: 'Now two rules that a colleague would never guess. Somebody promised a delivery date that nobody could keep, and Sarah found the answers far too long: 80 words are enough. Tell Claude which two rules to add to the skill.' },
      { from: 'ch08-l03:3' },
    ],
    teacher: ['A folder, a gap and two rules. Tomorrow it cooks the same dish without you.', 'Mr. Weber wrote back. He liked that it was short.'],
  },
  ch09: {
    name: 'The test bench', lesson: 'ch09-l04', floor: 3, at: [-11.2, 7.4], turn: 0,
    steps: [
      { from: 'ch09-l04:0', say: 'The skill `feedback-summary` always reports on delivery, invoices and refunds. This week there were no refunds, and the part was simply not there. Sarah calls: "Did you forget the refunds?"' },
      { from: 'ch09-l04:1' },
      { from: 'ch09-l04:2', say: 'The new rule sits in the machine.' },
      { from: 'ch09-l04:3', say: 'It works. In half a year, somebody will ask: "Why is that rule in here?" Let Claude write an entry in `learnings.md`: what the **problem** was, how you **fixed** it, and how you **checked** it.' },
    ],
    teacher: ['You repaired the machine and not the sheet. And you wrote down why. I have nothing to add.', 'Week 43 is our favourite week now. It is the one that broke it.'],
  },
  ch10: {
    name: 'The model desks', lesson: 'ch10-l04', floor: 3, at: [12.4, 9.4], turn: 180,
    steps: [
      { from: 'ch10-l04:0', say: 'Four Claude models, from small to large, each with its price: dollars for a million tokens in and out. Priya gives you one ticket for the large model, {{opus}}.' },
      { from: 'ch10-l04:1', say: 'To save money, you gave the contracts to {{sonnet}} after all. "They all match," it says. You find two places where they do not. "You are right," it says. "I missed that."' },
      { from: 'ch10-l04:2' },
      { from: 'ch10-l04:3', say: '{{opus}} found five contradictions, and you have checked them. The last job of the day: write the 40 names from a finished list on address labels.' },
    ],
    teacher: ['Up for the contracts, down for the labels. Most people only ever remember the first half.', 'Look at the coins before you choose. Then look at the job. The job wins.'],
  },
  ch13: {
    name: 'The plug board', lesson: 'ch13-l03', floor: 4, at: [-11.3, -9.6], turn: 0,
    steps: [
      { from: 'ch13-l01:0', say: 'Linda asks: "Which meeting rooms are free on Thursday?" That is not in your folder. It is in the room planner, an online program that changes all day. Claude is not connected to it.' },
      { from: 'ch13-l03:1', say: 'The ticket system can be connected too. You want to know which tickets have been open for **more than three days**. Diana warns you: nobody may close a ticket or write to a customer by accident. Write the message.' },
      { from: 'ch13-l03:2', say: 'You ask Claude to draft an answer for ticket 481, so that you can read it first. Then this question appears: `tickets - Close Ticket Tool: (MCP)  id: "481"`' },
    ],
    teacher: ['Two cables, and one clear no. The no was the important part.', 'Read the name of the tool, every time. "Close" is a short word, and people read past it.'],
  },
  ch14: {
    name: 'The helper team', lesson: 'ch14-l03', floor: 4, at: [9.9, -11.8], turn: 0,
    steps: [
      { from: 'ch14-l03:0', say: 'Job one: the letter `welcome.txt` must be translated into French, German and Italian. Each translation gets its own file.' },
      { from: 'ch14-l03:1' },
      { from: 'ch14-l03:2', say: 'Now start job one: `welcome.txt` in French, German and Italian. Say that the helpers should work at the same time, and that each one writes its **own** file.' },
    ],
    teacher: ['Three at once, because nobody needed anybody. You looked at that first, and that is the whole art.', 'They are resting. Give them three jobs that do not touch each other, and watch.'],
  },
  ch15: {
    name: 'The guarded gate', lesson: 'ch15-l02', after: 'ch15-l03', floor: 4, at: [-11.4, 7.2], turn: 0,
    steps: [
      { from: 'ch15-l02:0', say: 'The folder `salaries` is off limits, **always**, even if somebody asks nicely. A rule has two parts: what Claude wants to do, and with which files. `**` means "everything inside".' },
      { from: 'ch15-l02:2', say: 'The middle door: `contracts`. Claude may correct things there, but you want to look at **every single change** before it happens. ("Edit" means: change a file.)' },
      { from: 'ch15-l03:1', say: 'The third door: `signed`. Nobody may change a signed contract, and a rule that is only a sentence was overlooked once. Order a hook: say **when** it runs, **which folder** it protects, and **what** it does.' },
      { from: 'ch15-l02:3', say: 'Diana asks: "Which rules do you have, exactly?" One command inside Claude Code shows them all, sorted into Allow, Ask and Deny. It has the same name as the block in the settings file.' },
    ],
    teacher: ['One door shut, one door with a bell, one door with a guard. I sleep well now.', 'The guard has not blinked since you were here. That is why we have him.'],
  },
  ch17: {
    name: 'The invoice guard', lesson: 'ch17-l03', floor: 1, at: [7.9, -10.2], turn: 0,
    steps: [
      { from: 'ch17-l02:0', say: 'Nearly every small product has the same four beats: something **starts** it, it **looks** up facts, it **thinks** about them, and it **does** something. Stan\'s plan: start every morning at 7:00, read `invoice-list.csv`, write reminders into a folder.' },
      { from: 'ch17-l02:1', say: 'Describe all four beats to Claude. It runs every morning at 7:00. The facts are in `invoice-list.csv`. A reminder is due after **more than 14 days** unpaid. The reminders go as drafts into the folder `drafts`, and Tania sends them herself.' },
      { from: 'ch17-l03:1', say: 'Tania wants one more thing: if a bill looks wrong, prepare an email to the supplier. A wrong accusation would be embarrassing. Tell Claude how to handle these emails, so that **a person** has the last word.' },
      { from: 'ch17-l03:2' },
    ],
    teacher: ['Four beats, one test, and a person at the end. You built it, and you know how it can fail.', 'The invoice guard is ready for its first morning.'],
  },
};
