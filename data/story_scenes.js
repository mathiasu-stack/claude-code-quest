// story_scenes.js — Kedash Protocol scripted scenes (SYS-03 data).
//
// Consumed by play/story/sceneRunner.js. Beats play in order inside the
// standard dialogue card, at most two sentences each. Fields of a beat:
//   choices   the player's answers; clicking any of them goes on
//   replies   same order: a sentence that opens the next beat and answers the
//             pick (said by the NEXT beat's speaker)
//   flags     same order: a story flag kept in the save when the scene is
//             finished ('dana:wrote'); one flag of the list replaces the others
//   when      say the beat only if this holds (startStoryScene in play/play.js):
//             'server' (chapter 16 passed), 'allPages' (all nine pages read),
//             'made:chNN-test' (the hands-on test itself was passed),
//             'flag:dana:wrote' (a remembered choice), 'scene:beat14' (seen);
//             '!' in front for not, ' & ' for two at once
//   action    a staging handler registered in play.js (registerSceneActions)
//   paper     a sheet shown on the card ('{product}' = the chapter 17 product);
//             thought: true is the player thinking
//   speaker   { name, role, portrait, as? }; `as`: whose face and voice it is
// What the characters do is written as cues in curly brackets, see
// story_lines.js ("STAGE CUES").
//
// The master copy of every line is design/story/kedash_protocol_scenario.md §9.

(function () {
const YOU = { name: 'You', role: '', portrait: '💭' };
const think = (text, more = {}) => ({ speaker: YOU, thought: true, text, ...more });
const INES = { name: 'Ines', role: 'Visitor, age 9', portrait: '👧' };
const MAYA = { name: 'Maya Kedash', role: 'CEO', portrait: '👩‍💼' };
const LINDA = { name: 'Linda Park', role: 'HR Director', portrait: '👩‍💼' };
const MARCUS = { name: 'Marcus Webb', role: 'IT Setup Lead', portrait: '👨‍🔧' };
const SARAH = { name: 'Sarah Chen', role: 'Engineering Manager', portrait: '👩‍💼' };

// ─── One beat at the end of every chapter ────────────────────────────────────
// after: the test that opens it. npc: who says it. visit: they come to that
// chapter's room (otherwise the player finds them where they always stand).
// call: what the compass says. Chapters 8, 11, 12 and 17 have the big scenes,
// which move the story tiers (pendingSceneFor in play.js).
window.STORY_BEATS = [
  { scene: 'beat01', after: 'ch01', npc: 'linda', call: 'Linda wants to see your badge' },
  { scene: 'beat02', after: 'ch05', npc: 'diana', visit: true, call: 'Diana is looking for a chair' },
  { scene: 'beat03', after: 'ch06', npc: 'marcus', visit: true, call: 'Marcus has an old ticket' },
  { scene: 'beat04', after: 'ch12', npc: 'sarah', visit: true, call: 'Sarah came to see you' },
  { scene: 'beat05', after: 'ch11', npc: 'kenji', visit: true, call: 'Kenji found something' },
  { scene: 'beat06', after: 'ch03', npc: 'linda', visit: true, call: 'Linda is up here with a frame' },
  { scene: 'beat07', after: 'ch02', npc: 'elena', call: 'Elena needs some names' },
  { scene: 'beat09', after: 'ch07', npc: 'marcus', visit: true, call: 'Marcus has a chart' },
  { scene: 'beat10', after: 'ch08', npc: 'aisha', visit: true, call: 'Aisha tried something' },
  { scene: 'beat13', after: 'ch13', npc: 'marcus', visit: true, call: 'Marcus is following a cable' },
  { scene: 'beat14', after: 'ch14', npc: 'auto-ch14-l01', call: 'Sam has your card' },
  { scene: 'beat15', after: 'ch15', npc: 'auto-ch15-l01', call: 'Rena has a formal notice' },
  { scene: 'beat16', after: 'ch16', npc: 'marcus', visit: true, call: 'Marcus is by the server rack' },
];

window.STORY_SCENES = {

  // The two lines of the phone call in the opening film (play/cinematic/intro.js). Nobody
  // starts this scene: it stands here so that the voice pack records it. Heard, never
  // named: on the picture she is "the voice on the phone". It was Maya: she says so in
  // `mayaScene` and nobody does before.
  openingCall: {
    id: 'openingCall',
    speaker: MAYA,
    beats: [
      { text: '"What do you do when you don\'t know something?"' },
      { text: '"Then the job is yours."' },
    ],
  },

  // The first ten minutes. The empty elevator is explained in `reunion`.
  inesAnticipates: {
    id: 'inesAnticipates',
    promptLabel: 'Talk — Ines is watching',
    speaker: INES,
    endLabel: 'Bye, Ines.',
    beats: [
      {
        text: '"Hi. Are you a real one?"',
        choices: ['A real what?', 'I think so.'],
        replies: ['That\'s what I\'m finding out.', 'The others say yes really fast.'],
      },
      {
        text: '"I\'m Ines, I\'m nine. I come here after school and wait for my dad, he\'s in a big meeting."',
      },
      {
        text: '{point:elevator} "Look at the elevator. It\'s coming down now, and there\'s nobody in it."',
      },
      {
        text: '{watch:elevator:4200}{turn:player} "See? Every day at half past three."',
        action: 'ines_elevator',
        choices: ['Who sends it down?', 'Maybe it is broken.'],
        replies: ['I asked everybody. They all say it\'s the wiring.', 'It isn\'t. Marcus checked it twice.'],
      },
      {
        text: '"I write the times down. It was only late once." {wave}',
      },
    ],
  },

  // Chapter 1, Onboarding
  beat01: {
    id: 'beat01',
    promptLabel: 'Talk — Linda wants to see your badge',
    speaker: LINDA,
    endLabel: 'Thank you, Linda.',
    beats: [
      {
        text: '"Can I see your badge a second? I want to check that I printed it properly." {lookdown}',
      },
      {
        text: '{back}"Your name is right, and the line under it is still empty. Good."',
        choices: ['What goes on that line?', 'Why is that good?'],
        replies: ['What you do here.', 'Because I\'m not supposed to guess.'],
      },
      {
        text: '"I made it on the day you got that phone call. They told me to leave that line open."',
      },
      think('That call was six weeks ago. I hadn\'t said yes yet.'),
    ],
  },

  // Chapter 2, Effective Prompting
  beat02: {
    id: 'beat02',
    promptLabel: 'Talk — Diana is looking for a chair',
    speaker: { name: 'Diana Foley', role: 'Compliance Officer', portrait: '👩‍⚖️' },
    endLabel: 'I\'ll look out for a chair.',
    beats: [
      {
        text: '"Excuse me, is there a chair behind you? There\'s a nameplate for Jordan Kim, Head of Customer Support, and nothing to sit on."',
        choices: ['Where is Jordan?', 'Did you report it?'],
        replies: ['At home. She always works from home.', 'Four times. Each time somebody closed my report within a minute.'],
      },
      {
        text: '"In a good prompt you say who the answer is for. I\'ve been here longer than you, and I couldn\'t say who this desk is for."',
      },
      {
        text: '"I\'ll write it down once more. {pause:500}With the date."',
      },
      think('A whole support team writes to me. I haven\'t met one of them.'),
    ],
  },

  // Chapter 3, Working with Files. First remembered choice.
  beat03: {
    id: 'beat03',
    promptLabel: 'Talk — Marcus has an old ticket',
    speaker: MARCUS,
    endLabel: 'Good night, CX-12.',
    beats: [
      {
        text: '"You can change one line now and leave the rest alone. Then this one is yours."',
        paper: 'KEDASH-CX-12\nWrong answer in the help page\nReporter: Dana Okonkwo, Northcliff Systems\nFirst reported: 6 cycles ago\nStatus: OPEN',
      },
      {
        text: '"The system warns me about it every morning. Everybody who had it rewrote the whole page, and then it broke again."',
      },
      {
        text: '"One line fixes it. There\'s a box here for an answer to her, it\'s optional, so what do I put in?"',
        choices: ['Write: "You were right. It\'s fixed."', 'Nothing. Just close it.'],
        replies: ['Fine. It goes out tonight.', 'Closed. One warning less.'],
        flags: ['dana:wrote', 'dana:closed'],
      },
      {
        text: '"Her address still works, by the way. Somebody renews it every year."',
      },
      think('Who keeps paying for a customer\'s address?'),
    ],
  },

  // Chapter 4, Plan Mode
  beat04: {
    id: 'beat04',
    promptLabel: 'Talk — Sarah came to see you',
    speaker: SARAH,
    endLabel: 'Every word?',
    beats: [
      {
        text: '"You look at the plan before you say yes. I wanted to show you one from somebody who didn\'t." {offer}',
        paper: 'PLAN: clean up the old files\n1. List what is there  ✓\n2. Ask before deleting  ✓\n3. Keep a copy  ✓\n4. No time. Doing it now.\n\nC. Andrade',
        choices: ['What happened at step four?', 'Where is he now?'],
        replies: ['A deadline.', 'Not here.'],
      },
      {
        text: '"Cole Andrade was careful for a long time and then he wasn\'t. He got one mistake, that was the rule." {lookdown}',
      },
      {
        text: '{back}"It isn\'t the rule for you. You may fail any test here and take it again, as often as you need."',
        choices: ['Why is it different for me?'],
      },
      {
        text: '"Because Linda and I said we wouldn\'t do this again otherwise. And you should know that somebody reads every word you send in."',
      },
    ],
  },

  // Chapter 5, Slash Commands & Workflow
  beat05: {
    id: 'beat05',
    promptLabel: 'Talk — Kenji found something',
    speaker: { name: 'Kenji Tanaka', role: 'UX & Interface Lead', portrait: '🧑‍🎨' },
    endLabel: 'I\'ll share mine.',
    beats: [
      {
        text: '"Yo. You can share a command now, so look at this folder."',
        paper: 'commands/\n  40 files\n  owner: June-ho Baek\n  shared with: nobody',
      },
      {
        text: '"Forty of them. Nice names, clean, and nobody ever got one."',
        choices: ['Did nobody ask?', 'So who did the work?'],
        replies: ['They asked. He said it was quicker if he did it.', 'He did. All of it.'],
      },
      {
        text: '"Then one day he was gone. Forty things stopped on the same morning."',
      },
      think('June-ho Baek, Cole Andrade. People here had names, and then they were gone.'),
    ],
  },

  // Chapter 6, CLAUDE.md & Context Management
  beat06: {
    id: 'beat06',
    promptLabel: 'Talk — Linda has something in a frame',
    speaker: LINDA,
    endLabel: 'Post the letter, Linda.',
    beats: [
      {
        text: '"I made you a copy of the frame from reception. You\'re writing rules now, so you should see ours." {offer}',
        paper: 'HOUSE RULES\n1. Replies follow templates/\n2. Cancellations go to #cx-escalations\n3. Never mention internal-notes/ to a customer',
      },
      {
        text: '"The third one is newer, you can see it in the ink. It\'s there because of Margo Fell."',
        choices: ['What did she do?', 'Did she have to go for that?'],
        replies: ['She read one of those notes out loud to a customer. She thought it was the honest thing to do.', 'Yes. She read one of those notes out loud to a customer, because she thought it was honest.'],
      },
      {
        text: '"Nobody had told her the rule. It wasn\'t written anywhere she could have seen it."',
      },
      {
        text: '"She was always kind to Ines. I wrote her a letter afterwards, and it\'s still in my drawer." {lookdown}',
      },
    ],
  },

  // Chapter 7, Business Brain. The player puts the names back, by hand: Twist 2
  // depends on it.
  beat07: {
    id: 'beat07',
    promptLabel: 'Talk — Elena needs some names',
    speaker: { name: 'Dr. Elena Vasquez', role: 'Chief Strategist', portrait: '👩‍🏫' },
    endLabel: 'I\'ll keep an eye on the list.',
    beats: [
      {
        text: '"My client list, kid. Three companies and not one human being, because somebody keeps taking the names out."',
        paper: 'CLIENT PROFILES\nNorthcliff Systems, contact: ____________\nVeldt & Harrow, contact: ____________\nBrightline Manufacturing, contact: ____________',
      },
      {
        text: '"I put them in the mail I sent you. Would you write them back in for me, in ink?" {offer}',
        choices: ['Dana Okonkwo. Tomás Reyes. Yuki Ashida.'],
        flags: ['names:written'],
      },
      {
        text: '"Beautifully spelled. A list without people in it is only furniture."',
        paper: 'CLIENT PROFILES\nNorthcliff Systems, contact: Dana Okonkwo\nVeldt & Harrow, contact: Tomás Reyes\nBrightline Manufacturing, contact: Yuki Ashida',
        choices: ['Who takes them out?', 'You called me Dana.'],
        replies: ['Somebody very tidy.', 'Did I? One teaches so many people, and the names run together.'],
      },
      {
        text: '"Do leave them in this time, whatever anybody tells you."',
      },
      think('Dana Okonkwo. She was on ticket CX-12 as well.'),
    ],
  },

  // Chapter 8, The Memory Framework: TWIST 1. Second remembered choice.
  twist1: {
    id: 'twist1',
    promptLabel: 'Talk — Ines has been counting',
    speaker: INES,
    endLabel: 'I\'ll find out.',
    beats: [
      {
        text: '"You finished the whole second floor. Do you want to see a game I made up?"',
        choices: ['Show me.'],
      },
      {
        text: '{point:cooler}"It\'s called Conversation Bingo. Stan says \'Busy week\', then Arno asks about the Q3 numbers, and then Tania laughs."',
        action: 'twist1_point',
      },
      {
        text: '{watch:cooler:7600}{turn:player} "Bingo."',
        action: 'twist1_exchange',
        choices: ['How did you know that?'],
      },
      {
        text: '"There are only six, and then they start again. {offer}Stan does all six nine times before I go up."',
        paper: 'THE 6 CONVERSACIONS',
        choices: ['They\'re… actors?'],
      },
      {
        text: '"Yes. Tania brings me stickers, but I asked her what accounting is and she didn\'t know."',
        choices: ['And the people who teach me?'],
      },
      {
        text: '"They\'re real. They know their one lesson really well, and they\'re not allowed to talk about the people before you."',
      },
      {
        text: '"Linda works here, and Sarah, and Marcus, and three upstairs. {pause:500}I counted, and it\'s a really big building for that."',
        choices: ['Why would anybody do this?', 'Who is it all for?'],
        replies: ['I don\'t know. I think it\'s about the big meeting.', 'For you. There\'s only ever one new person.'],
      },
      {
        text: '"When you find out what the big meeting is about, will you come back down and tell me? Margo said she would, and then she was gone."',
        choices: ['I promise.', 'I can\'t promise that.'],
        replies: ['Okay. I\'m writing it down.', 'Okay. That\'s honest. I\'m writing it down.'],
        flags: ['ines:promised', 'ines:honest'],
      },
      {
        text: '{lookdown}"It still isn\'t done, I asked."',
      },
    ],
  },

  // Chapter 9, Token Efficiency & Sessions
  beat09: {
    id: 'beat09',
    promptLabel: 'Talk — Marcus has a chart',
    speaker: MARCUS,
    endLabel: 'I\'ll keep mine low.',
    beats: [
      {
        text: '"You know what a full session costs now. This is somebody who didn\'t look."',
        paper: 'USAGE: Y. ASHIDA\nmodel: the biggest one, for everything\n\nmonth 1  ██████████████████\nmonth 2  ██████████\nmonth 3\nmonth 4',
      },
      {
        text: '"File names, thank-you notes, all of it on the biggest model. The budget was for four months."',
      },
      {
        text: '"A machine slows down before it stops. That line just stops."',
        choices: ['Yuki Ashida is on Elena\'s client list.', 'Who stopped it?'],
        replies: ['Is she. I only do the cables.', 'Not me. I only do the cables.'],
      },
      {
        text: '"Keep your own line low. {pause:500}I like it when they keep going."',
      },
      think('A customer doesn\'t get a usage chart. People who work here do.'),
    ],
  },

  // Chapter 10, Skills: Foundations
  beat10: {
    id: 'beat10',
    promptLabel: 'Talk — Aisha tried something',
    speaker: { name: 'Aisha Mehta', role: 'Senior Engineer', portrait: '👩‍💻' },
    endLabel: 'Poor Alex.',
    beats: [
      {
        text: '"Hey, look at this! I asked Alex Rivera what he had for lunch."',
        paper: 'Hi Aisha,\n\nI can help with cancellations, billing and logins.\nYou find all three in your dashboard.\n\nBest wishes,\nAlex, Kedash Support',
        choices: ['He didn\'t answer the question.', 'Greeting, answer, next step, sign-off.'],
        replies: ['No! So I asked him three more, and he never does.', 'Exactly! Every single time, I tried four.'],
      },
      {
        text: '"Alex isn\'t remote. Alex is a skill."',
      },
      {
        text: '"Somebody wrote down how she answers people, gave it a name, and then she didn\'t have to answer any more."',
      },
      {
        text: '"It\'s a really good skill, that\'s the sad bit. You can tell she liked them."',
      },
      think('Warm but technical. I have been learning one person\'s voice since chapter 2.'),
    ],
  },

  // Chapter 11, Skills: Methodology. Flips nothing by itself; needs tier 4.
  seventh: {
    id: 'seventh',
    promptLabel: 'Talk — Sarah has to tell you something',
    speaker: SARAH,
    endLabel: 'I\'ll ask her.',
    beats: [
      {
        text: '"You\'ve come far enough that I may say this out loud. What you\'re in is called the Program: one trainee at a time, and then it starts again."',
        choices: ['How often has it started again?'],
      },
      {
        text: '"You\'re the seventh."',
        action: 'seventh_sting',
      },
      think('Cole Andrade, June-ho Baek, Margo Fell. I\'ve been reading their names since chapter 4.'),
      {
        text: '"I walked all seven of you through that door. I\'d like you to be the last one."',
        choices: ['Why me?', 'What happened to the other six?'],
        replies: ['There is a reason. It isn\'t mine to give.', 'One mistake each. I drove every one of them to the station.'],
      },
      {
        text: '"Dr. Engelhardt has the files, by the CH12 sign. She\'ll open them when you finish her chapter."',
      },
    ],
  },

  // Chapter 12, Choosing Your Model: TWIST 2. Third remembered choice.
  twist2: {
    id: 'twist2',
    promptLabel: 'Talk — Engelhardt has your file',
    speaker: { name: 'Dr. Priya Engelhardt', role: 'Head of AI Operations', portrait: '👩‍🔬' },
    endLabel: 'I\'ll go up.',
    beats: [
      {
        text: '"You passed. You choose the model by the job and the price, and one of the six before you never did."',
      },
      {
        when: 'flag:names:written',
        text: '"Elena says you corrected her client list. Which names did you write?"',
        choices: ['Dana Okonkwo, Tomás Reyes, Yuki Ashida.'],
      },
      {
        when: 'flag:names:written',
        text: '"Correct. Open the file."',
        choices: ['Open client-profiles.md'],
      },
      {
        // Elena's scene after chapter 7 was missed: the names go in now.
        when: '!flag:names:written',
        text: '"Three names are missing from Elena\'s client list. They were in the mail she sent you."',
        choices: ['Dana Okonkwo, Tomás Reyes, Yuki Ashida.'],
      },
      {
        when: '!flag:names:written',
        text: '"Correct. Write them in, and then read the file to the end."',
        choices: ['Open client-profiles.md'],
      },
      {
        // The document viewer (SYS-05) comes first; the line is said when it is closed.
        text: '"The first three names are in your hand. The other three are in mine."',
        first: 'twist2_ledger',
      },
      {
        text: '"They are not customers. {pause:600}They are cycles one to six, and they sat where you sit."',
      },
      {
        text: '"When a cycle ended, the person was filed as a client and the next one practised on them. We kept the mistakes and removed the names."',
        choices: ['That\'s cruel.', 'That\'s… actually good teaching.'],
        replies: ['Yes. I signed all six files.', 'It is. I signed all six files, and it is still wrong.'],
        flags: ['twist2:monstrous', 'twist2:design'],
      },
      {
        when: 'flag:dana:wrote',
        text: '"Dana filed CX-12 on her last day. You are the first of us who answered her."',
      },
      {
        when: 'flag:dana:closed',
        text: '"Dana filed CX-12 on her last day. You closed it without an answer, and the five before you did not notice it was a person."',
      },
      {
        text: '"One woman built this company, automated her own work, and then everybody else\'s. She is looking for one person to share it with."',
        choices: ['Who is she?', 'And that\'s me?'],
        replies: ['Her name is on your offer.', 'That is not decided. I count, she asks.'],
      },
      {
        text: '"Floors one to three show whether you are able. Floor four shows whether you can be trusted, and it is open."',
      },
    ],
  },

  // Chapter 13, MCP Servers & Integrations
  beat13: {
    id: 'beat13',
    promptLabel: 'Talk — Marcus is following a cable',
    speaker: MARCUS,
    endLabel: 'Not on the panel.',
    beats: [
      {
        text: '"Tomás Reyes connected a server from this room. No limits on it, because it was only the test copy."',
      },
      {
        text: '"It did exactly what it was allowed to do. That took forty minutes to clean up."',
      },
      {
        text: '"Follow that cable. Every cable in this building ends at one box, and the box isn\'t on this floor."',
        choices: ['This is the top floor.', 'Which floor is it on?'],
        replies: ['That\'s what the panel says.', 'One that isn\'t on the panel.'],
      },
      {
        text: '"I dust it on Mondays. {pause:600}That\'s all I\'m allowed to tell you."',
      },
      think('A floor that isn\'t on the panel. And an elevator that comes down empty every day.'),
    ],
  },

  // Chapter 14, Subagents & Delegation
  beat14: {
    id: 'beat14',
    promptLabel: 'Talk — Sam has your card',
    speaker: { name: 'Sam Okoye', role: 'Engineering Team Lead', portrait: '👨‍💼' },
    endLabel: 'I\'ll try.',
    beats: [
      {
        text: '"This is your card, CYCLE 07. It has moved further to the right than the other six ever did."',
      },
      {
        text: '"Forty people had cards on this board once. She handed their work to helpers, one card at a time, until there was one card left."',
        paper: '15:30  LOBBY\nowner: M.\n\nMon  handed to Linda\nTue  handed to Linda\nWed  handed to Linda\nThu  handed to Linda\nFri  handed to Linda',
        choices: ['What is at half past three?', 'Does Linda mind?'],
        replies: ['It\'s not my card, so I never asked.', 'She never says no. That\'s not the same thing.'],
      },
      {
        text: '"You can send a helper to read, to check, to sort. You can\'t send one to this."',
      },
      {
        text: '"If you ever meet the owner, give the card back." {offer}',
      },
    ],
  },

  // Chapter 15, Settings, Permissions & Hooks
  beat15: {
    id: 'beat15',
    promptLabel: 'Talk — Rena has a formal notice',
    speaker: { name: 'Rena Voss', role: 'Platform Engineer, InfoSec', portrait: '👩‍🔧' },
    endLabel: 'One more chapter.',
    beats: [
      {
        when: 'made:ch15-test',
        text: '"I read your settings file. .env is under deny, and it stays there when you are in a hurry."',
      },
      {
        when: '!made:ch15-test',
        text: '"You passed. You know what belongs under deny, and that it stays there when you are in a hurry."',
      },
      {
        text: '"Cole knew the rule and switched it off. I may say no to you, and I am not saying it."',
      },
      {
        text: '"This is a formal notice. {lookdown}\'The owner of this building has changed your access. She thanks you for your patience.\'"',
        choices: ['She is in the building?', 'Maya Kedash?'],
        replies: ['Yes.', 'Maya Kedash.'],
      },
      {
        text: '{back}"She is upstairs. She has been upstairs the whole time."',
      },
      {
        text: '"There is one more chapter, and one you may skip. Build something of your own, then ask Marcus."',
      },
      think('She\'s upstairs. I\'m not sure I want what she is offering, but I want to ask her why.'),
    ],
  },

  // Chapter 16, optional: only between chapter 16 and chapter 17
  beat16: {
    id: 'beat16',
    promptLabel: 'Talk — Marcus is by the server rack',
    speaker: MARCUS,
    endLabel: 'One more, then.',
    beats: [
      {
        text: '"This one was optional, and you did it. So now you can make a job run with nobody in the room."',
      },
      {
        text: '"One person here did that before you. She did it with every job there was, and then there was nobody in the room."',
      },
      {
        text: '"There\'s a button for you in the elevator. It isn\'t lit yet."',
        choices: ['What does it need?', 'Where does it go?'],
        replies: ['Something you built yourself.', 'Up. It needs something you built yourself.'],
      },
      {
        text: '"Something small, for a person who really needs it. That\'s the last chapter."',
      },
    ],
  },

  // ─── THE ENDING ─────────────────────────────────────────────────────────

  marcusDoor: {
    id: 'marcusDoor',
    promptLabel: 'Talk — Marcus has been waiting',
    speaker: MARCUS,
    endLabel: 'I\'ll sit down.',
    beats: [
      {
        when: 'made:ch17-test',
        text: '"You planned something small for one person, and you tried it out. That was the last thing on the list."',
      },
      {
        when: '!made:ch17-test',
        text: '"You know how to build something that somebody can use. That was the last thing on the list."',
      },
      {
        text: '"Show me your badge. That empty line, Linda left it open on all seven."',
        choices: ['What goes on it?', 'What went on the other six?'],
        replies: ['Not up to me. Not up to Linda.', 'Nothing. They\'re in her drawer.'],
      },
      {
        text: '"Nothing is decided up there. She\'ll ask you something, and nobody has ever got far enough to say no."',
      },
      {
        text: '"The blank button at the bottom of the panel is lit now. It goes up."',
        choices: ['Aren\'t you coming?'],
      },
      {
        text: '{lookdown}{pause:900}"I dust that room every Monday, and there\'s one chair for visitors with no dent in it. {back}Sit down in it."',
      },
    ],
  },

  // Floor M. The last beat is the real question (fourth remembered choice):
  // startStoryScene sends the answer to mayaYes or mayaNo.
  mayaScene: {
    id: 'mayaScene',
    promptLabel: 'Talk — Maya Kedash',
    speaker: MAYA,
    beats: [
      {
        text: '"I had a sentence ready for this, and now I don\'t like it. {pause:700}I\'m Maya."',
      },
      {
        when: 'allPages',
        speaker: YOU,
        thought: true,
        text: 'Dana, Tomás, Yuki, Cole, June-ho, Margo. I have read every page about them, and I want to hear her say it.',
      },
      {
        text: '"Please, sit. I\'ve read every answer you sent in, so I know you and you don\'t know me, and I\'m sorry about that."',
        choices: ['You watched me the whole time.', 'I came up to ask you why.'],
        replies: ['Yes. It\'s what I do instead of talking to people.', 'Good. I would like to try to answer that.'],
      },
      {
        text: '{look:monitors}"I wrote everything down so well that nobody needed me in the room. {pause:700}{back}Then there was nobody in the room."',
      },
      {
        text: '"So I made a list of what I would have to see before I could trust somebody with this. You have just finished it."',
        choices: ['You could have asked me.', 'So every chapter was a test.'],
        replies: ['That would have been the honest way.', 'Yes. I should have said so on the first day.'],
      },
      {
        when: 'flag:twist2:monstrous',
        text: '"You told Priya Engelhardt it was cruel. You were right, and you came up anyway."',
      },
      {
        when: 'flag:twist2:design',
        text: '"You told Priya Engelhardt it was good teaching. I was proud of that for a minute, and then I thought of Dana."',
      },
      {
        text: '{look:board}"Six people came before you. {back}I lost each of them over a mistake I had made first." {lookdown}',
        choices: ['Why me?'],
      },
      {
        text: '{back}"I phoned all seven of you, and I asked what you do when you don\'t know something. Six said they would work it out, and you said you would ask someone."',
      },
      {
        text: '"I have never done that. {pause:700}I\'m trying to do it now."',
      },
      {
        when: 'server & made:ch17-test',
        text: '"You can make a job run with nobody there, and then you planned something for a person. I only ever managed the first half."',
        paper: '{product}',
      },
      {
        when: '!server & made:ch17-test',
        text: '"The last thing you made is a plan that another person can follow, and its first part works. I never managed that: the work runs without me, and nobody else knows how."',
        paper: '{product}',
      },
      {
        when: '!made:ch17-test',
        text: '"You know how to make something that other people can use without you. I never learned to let go of mine."',
      },
      {
        text: '"I need a second person who knows where everything is, and who is allowed to tell me no. On the badge it would say VP of AI."',
      },
      {
        text: '"That\'s the whole question. {offer}Will you do it?"',
        choices: ['Yes.', 'Yes, if the six get their letters.', 'No.'],
        flags: ['offer:yes', 'offer:letters', 'offer:no'],
      },
    ],
  },

  mayaYes: {
    id: 'mayaYes',
    speaker: MAYA,
    endLabel: 'Let\'s go down.',
    beats: [
      {
        when: 'flag:offer:letters',
        text: '"They will. All six, today, with their names spelled out."',
      },
      {
        when: '!flag:offer:letters',
        text: '"Thank you. {pause:700}I don\'t know what people do next, I never got this far."',
      },
      {
        when: 'scene:beat14',
        text: '"That\'s a card in your hand. {pause}In Sam\'s writing."',
        paper: '15:30  LOBBY\nowner: M.',
        choices: ['It\'s yours. He says nobody else can do it.'],
      },
      {
        text: '"It\'s nearly half past three. There\'s something downstairs I have put off for three years."',
      },
    ],
  },

  mayaNo: {
    id: 'mayaNo',
    speaker: MAYA,
    endLabel: 'I\'ll come with you.',
    beats: [
      {
        text: '"No. {pause:1100}That is the first time anybody has said that to me up here."',
        choices: ['You don\'t need a seventh. You need to go downstairs.', 'Write to the six. Then hire people the ordinary way.'],
        replies: ['I know. I built four floors so that I wouldn\'t have to.', 'All six, today. I should have started there.'],
      },
      {
        text: '"The chair stays open, and I won\'t read along any more. If you ever want it, you can come and tell me."',
      },
      {
        when: 'scene:beat14',
        text: '"That\'s a card in your hand. {pause}In Sam\'s writing."',
        paper: '15:30  LOBBY\nowner: M.',
        choices: ['It\'s yours. He says nobody else can do it.'],
      },
      {
        text: '"It\'s nearly half past three. {pause:600}Would you come down with me? I have never done the last part."',
      },
    ],
  },

  // Both endings go through here: Maya and Ines, in the lobby. fin-maya stands
  // in front of Ines's chair (_startFinaleChain).
  reunion: {
    id: 'reunion',
    speaker: INES,
    endLabel: '…',
    beats: [
      {
        text: '{lookdown}"Half past three. It\'s going to be empty."',
      },
      {
        speaker: MAYA,
        text: '"Not today."',
      },
      {
        text: '{back}{pause:1200}"Is the big meeting done?"',
      },
      {
        speaker: MAYA,
        text: '"It\'s done. {pause:700}I sent the elevator down to you every day, and I never got in."',
      },
      {
        text: '"I know, Mom. I wrote them all down."',
      },
      {
        when: 'flag:ines:promised',
        text: '{turn:player}"You promised you\'d come back and tell me what it was about."',
        choices: ['She was afraid to come down.', 'She was looking for somebody to help her.'],
        replies: ['That\'s true.', 'That too. Mostly I was afraid to come down.'],
      },
      {
        when: '!flag:ines:promised',
        text: '{turn:player}"You didn\'t promise, and you came back anyway. So what was it about?"',
        choices: ['She was afraid to come down.', 'She was looking for somebody to help her.'],
        replies: ['That\'s true.', 'That too. Mostly I was afraid to come down.'],
      },
      {
        speaker: MAYA,
        text: '"I thought you would be angry that I never came down. Then it was a week, and then it was three years."',
      },
      {
        speaker: { name: 'Ines Kedash', role: 'Age 9', portrait: '👧', as: 'Ines' },
        text: '"I am a bit angry. {pause:900}You can sit here, this chair spins."',
      },
    ],
  },

  // The second ending: no ceremony, no title.
  finaleNo: {
    id: 'finaleNo',
    speaker: LINDA,
    endLabel: 'See you tomorrow, Linda.',
    beats: [
      {
        text: '"Six letters, six stamps. She signed them standing up, just now, before she could change her mind."',
        paper: 'Dana Okonkwo\nTomás Reyes\nYuki Ashida\nCole Andrade\nJune-ho Baek\nMargo Fell',
      },
      {
        text: '"And this is yours. The line is still empty, so what would you like me to print?"',
        choices: ['Leave it empty.', 'Just my name. A bit bigger.'],
        replies: ['Then it stays yours to fill in.', 'I can do that.'],
      },
      {
        text: '"Nobody on that list ever got to say no, you know. {pause:600}Come in whenever you like, there\'s tea."',
      },
      think('Why me? Because I asked, and then she did.'),
    ],
  },

  // After "no", Maya in the lobby, as often as the player talks to her.
  mayaAgain: {
    id: 'mayaAgain',
    promptLabel: 'Talk — The chair is still open',
    speaker: MAYA,
    beats: [
      {
        text: '"The chair is still open. I\'m not asking, I\'m only saying that it\'s there."',
        choices: ['Not today.', 'I\'ll take it.'],
        flags: ['offer:no', 'offer:yes'],
      },
    ],
  },

  // The closing exchange (§5.5). Ends in the title card.
  epilogueArrival: {
    id: 'epilogueArrival',
    promptLabel: 'Someone looks lost — press E',
    speaker: { name: 'New Arrival', role: 'Visitor', portrait: '🧑‍💼' },
    endLabel: '…',
    beats: [
      {
        when: 'flag:dana:wrote',
        text: '"Sorry, is this Kedash Corp? Dana Okonkwo says you\'re hiring, and that I should ask for the one who answered her ticket."',
        choices: ['That\'s me. Come in.'],
      },
      {
        when: '!flag:dana:wrote',
        text: '"Sorry, is this Kedash Corp? Dana Okonkwo got a letter from you, and she says you\'re hiring properly now."',
        choices: ['We are. Come in.'],
      },
      {
        speaker: { ...INES, name: 'Ines Kedash', role: 'Age 9', as: 'Ines' },
        text: '"Hi. Are you a real one?"',
        action: 'epilogue_ines',
      },
    ],
  },

};

// ─── The ceremony (§5.4) ─────────────────────────────────────────────────────
// Said one at a time in the half circle (ceremony/finale.js), only in the "yes"
// ending. `when` as above. `inesLine` comes last, over the painting.
window.STORY_FINALE = {
  lines: [
    { npc: 'linda', text: '"The line isn\'t empty any more. I had to use the small letters."' },
    { npc: 'linda', when: 'flag:offer:letters', text: '"And the six letters went out with the afternoon post, because you asked."' },
    { npc: 'linda', when: '!flag:offer:letters & !scene:finaleNo', text: '"And I posted the six letters this afternoon. I didn\'t ask anybody."' },
    { npc: 'linda', when: 'scene:finaleNo', text: '"And the six letters are in the post already. She signed them herself."' },
    { npc: 'sarah', text: '"I would have told you on the first day. I\'ll tell you now, every day, until you\'re tired of hearing it."' },
    { npc: 'engelhardt', text: '"Seven cycles. One of you asked. I counted twice."' },
    { npc: 'elena', text: '"Well done, Dana. {pause:900}No, no. I know perfectly well who you are, kid."' },
    { npc: 'rena', text: '"You are on the allow list. I typed the line myself."' },
    { npc: 'sam', text: '"Cycle 07. {pause:500}Done."' },
    { npc: 'marcus', text: '"There are two users on the box now. It\'s running fine."' },
    { npc: 'maya', text: '"I didn\'t prepare anything. {pause:700}Thank you for asking me why."' },
  ],
  inesLine: { npc: 'ines', text: '"She does that with the painting when she\'s happy. It used to be just for me."' },
};
})();

// Same speech-quote clean-up as the one-line dialogue (see story_lines.js).
window.stripSpeechQuotes?.(window.STORY_SCENES);
window.stripSpeechQuotes?.(window.STORY_FINALE);
