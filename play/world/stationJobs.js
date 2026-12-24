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
    teacher: ['You asked, it read, and you checked. I did that with paper for nineteen years, and I never checked.', 'The machine still says good morning to me. I say it back. You never know.'],
  },
  ch05: {
    name: 'The message press', lesson: 'ch05-l04', floor: 1, at: [-29, -11.75], turn: 180,
    steps: [
      { from: 'ch05-l04:0', say: 'A note from Tania: "Customers overlook the amount in our payment reminder, please fix that. Oh, and find a date for the summer party."' },
      { from: 'ch05-l04:1', say: 'The reminder is on the board: `reminder.txt`. The amount and the due date should come first, because customers overlook them. The last line is a legal text and must stay word for word. Fill all four slots with one message.' },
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
};
