// stationJobs.js: what the player does at each hands-on station. Pure data.
//
// One station per chapter. A step trains the SAME SKILL as one step of that
// chapter's practice exercises (data/practice1.js … practice4.js), but on its own
// case: another situation, other files, other sentences. From the practice it
// takes only how the step is played (kind, command line or not, real menu or
// not); everything the player reads or is judged by stands here.
//   lesson   the lesson whose practice this is: doing the station counts as it
//   after    the station opens when this lesson has been read (default: lesson)
//   floor, at [x, z], turn (degrees; 0 looks toward +z)
//   name     as on the sign; todo: the compass text
//   steps    { from: 'lesson-id:index', say, good, … } the fields of a practice
//            step (docs/practice-authoring.md). The order of `options` and of
//            `needs` matters: the rig acts out a mistake by its place in the list.
//   teacher  [when it is done, when the player comes back later]
// The rig with the same chapter id (stationRigs*.js) acts every step out, and
// shows the same case: change both together.
// scripts/audit/stations.mjs checks this file, also that no sentence is taken
// from a practice. No sentence here is spoken aloud.

export const JOBS = {
  ch01: {
    name: 'The answer desk', lesson: 'ch01-l01', floor: 1, at: [5.4, 10.3], turn: 180,
    steps: [
      {
        from: 'ch01-l01:0',
        say: 'Jordan has to open the gate for the deliveries on Thursday. Which ones are coming? The list knows, but the machine that can read it is asleep. Wake it: start Claude Code.',
        accept: ['claude'],
        nearly: [
          { match: [/^claude[- ]code$/], say: 'That is its full name. The command is only the first half of it.' },
          { match: [/^(open|start|run|launch|wake) /], say: 'Leave out the verb. The machine wakes up when it hears its name, and nothing else.' },
          { match: [/thursday|deliver|jordan|gate/], say: 'It cannot hear you while it is asleep. Wake it first, and ask your question after that.' },
        ],
        hint: 'One word, six letters: the name you would call if you wanted to talk to it.',
        answer: 'claude', pieces: ['wake up', 'claude', 'thursday'],
        good: 'It is awake. Before it does anything, it wants to know something from you.',
      },
      {
        from: 'ch01-l01:1',
        say: 'It asks before it opens the folder in front of it. The folder is called `front-desk`. You filled it yourself, sheet by sheet.',
        ask: 'May it open the folder?',
        options: [
          { t: 'No, exit', say: 'Then it goes back to sleep. Say no when you do not know where a folder comes from. You know this one.' },
          { t: 'Yes, I trust this folder', ok: true, say: 'You know what is in there, so you can say yes.' },
        ],
      },
      {
        from: 'ch01-l01:2',
        say: 'The folder is open. Ask for Jordan: what is delivered on Thursday? It is written in `deliveries.txt`. Use your own words.',
        needs: [
          { label: 'the list to read', any: [/deliver(y|ies)\.txt|\b(list|file|notes?|sheet)\b/i], missing: 'There are several sheets in the folder. Say which one it should read.' },
          { label: 'the day', any: [/thursday/i], missing: 'Now you get every delivery of the year. Jordan needs a single day.' },
        ],
        avoid: [{ any: [/sort the|tidy|rewrite|clean up/i], say: 'Jordan only has a question. Nobody asked for a new order in the folder.' }],
        lost: 'It heard you, but it does not know what to look for. Ask a whole question.',
        hint: 'Which sheet, and which day? Put both into one question.',
        answer: 'Look in deliveries.txt: what is coming on Thursday?',
        pieces: ['Look in deliveries.txt:', 'Sort the folder.', 'what is coming', 'on Thursday?'],
        good: 'It found the sheet and read it for you. You only had to ask.',
      },
      {
        from: 'ch01-l01:3',
        say: 'A slip came out: two deliveries. Jordan already has the key for the gate in one hand.',
        ask: 'What do you do with the slip?',
        options: [
          { t: 'Hold it next to `deliveries.txt` and check both lines', ok: true, say: 'Two lines are quickly checked. Now you know it, and you do not only believe it.' },
          { t: 'Hand it over. It looks tidy, so it will be right', say: 'A wrong slip looks just as tidy. If a delivery is missing, a driver stands in front of a closed gate.' },
          { t: 'Ask the machine if it is sure, and hand it over when it nods', say: 'It nods at nearly everything. Look at the list instead: there it is in black and white.' },
        ],
      },
    ],
    teacher: ['Two deliveries, and you checked them against the list first. That is all I need from anybody.', 'It is awake whenever you are. I still say good morning to it. You never know.'],
  },
  ch05: {
    name: 'The message press', lesson: 'ch05-l04', floor: 1, at: [-29, -11.75], turn: 180,
    steps: [
      {
        from: 'ch05-l04:0',
        say: 'A note from Kenji: "Guests of the open day never find the hall, because it is hidden in the middle of our invitation. Can you change that? And please order name badges."',
        ask: 'How do you pass this on to Claude?',
        options: [
          { t: 'The invitation first. The badges get a message of their own', ok: true, say: 'An invitation and an order for badges have nothing in common. Apart, you can check each of them.' },
          { t: 'Both in one go, it is only one note', say: 'Then the two get mixed up, and you have to pick them apart again.' },
          { t: 'Copy Kenji\'s note and press the button', say: 'The note does not say where the invitation is. Claude would have to guess.' },
        ],
      },
      {
        from: 'ch05-l04:1',
        say: 'The invitation is on the board: `open-day.txt`. The day and the hall belong at the top, because guests read only the first lines. The last line is for an emergency: nobody may touch a word of it. Fill the four slots with one message.',
        needs: [
          { label: 'where: the file', any: [/open[- ]day(\.txt)?|invitation/i], missing: 'There are many papers in this house. Say which one.' },
          {
            label: 'what to do with the day and the hall',
            any: [
              /\b(move|put|place|start|begin|rewrite|bring|show|mention|make|change|reorder|swap)\b.{0,80}\b(hall|date|time|line 3|(?<!open[- ])day)\b/i,
              /\b(date|time|hall|line 3)\b.{0,80}\b(first|top|start|beginning|above|before)\b/i,
            ],
            missing: 'Which lines should go where? Name the day and the hall.',
          },
          { label: 'why', any: [/so that|so (the )?(guests?|visitors?|readers?|people|they|nobody|no one|everyone|everybody)|because|in order to|guests? (can |will |do not |don'?t |to |only )?(find|see|miss|notice|read)/i], missing: 'Give the reason too. Then Claude can also judge the small things you forgot to mention.' },
          { label: 'what must not change', any: [/\b(emergency|alarm|green signs?|last (line|sentence)|line 4|safety)\b/i], missing: 'Claude polished the emergency line as well. Say that this one is off limits.' },
        ],
        avoid: [
          { any: [/badge/i], say: 'The badges have their own message, remember? This one is about the invitation.' },
          { any: [/\b(remove|delete|drop|rewrite|shorten|soften)\b[^.!?]{0,25}\b(alarm|last line|line 4|emergency)/i], say: 'Not that line! In an emergency, people must find exactly these words.' },
        ],
        hint: 'Go through the slots from left to right: which paper, what should move, what it is good for, and which line is off limits.',
        answer: 'In open-day.txt, put the day and the hall at the top, because guests read only the first lines. Do not change the last line about the alarm.',
        pieces: ['In open-day.txt,', 'put the day and the hall at the top,', 'because guests read only the first lines.', 'Order the badges too.', 'Do not change the last line about the alarm.'],
        good: 'All four slots are full, and Claude did not have to guess once.',
      },
      {
        from: 'ch05-l01:0',
        say: 'Next page: `courses.html`. The first-aid course moves from room 12 to **room 21**. The price is right and must stay. For this small job, three slots are enough. Tell Claude.',
        needs: [
          { label: 'which page', any: [/courses?(\.html|[- ]?page)/i], missing: 'Say which page it is. Otherwise Claude takes the first one it finds.' },
          { label: 'the new room', any: [/\b(21|twenty[- ]one)\b/i], missing: 'You say that something is wrong, but not what is right. Which room is it now?' },
          {
            label: 'what must stay',
            any: [/\b(nothing else|only|leave|keep|untouched|unchanged|as (it|they) (is|are)|without (touching|changing)|(don'?t|do not|never|not) (touch|change|edit|alter|move)|(must|should) (stay|not))\b/i],
            missing: 'The room is right, but the price has changed as well. Say what is not to be touched.',
          },
        ],
        lost: 'Claude looked at the page and has no idea what you want. Say which page, which room, and what stays.',
        avoid: [{ any: [/friendl|prettier|\bnicer\b|improve|modern|better|colou?rs?/i], say: 'You asked for a new look, so Claude painted the whole page. Only ask for what you need: a new room number.' }],
        hint: 'The name of the page, the number of the new room, and a few words that protect the price.',
        answer: 'On the page courses.html, change room 12 to room 21. Do not touch the price or anything else.',
        pieces: ['On the page courses.html,', 'make it friendlier.', 'change room 12 to room 21.', 'Use brighter colours.', 'Do not touch the price or anything else.'],
        good: 'A single number is new, and the rest of the page did not move.',
      },
    ],
    teacher: ['No slot left empty that you needed, and nothing left to guess. That is a message I would pin on the wall.', 'Whenever an answer comes out odd, look which slot was empty. It is nearly always the limit.'],
  },
  ch06: {
    name: 'The filing wall', lesson: 'ch06-l03', floor: 1, at: [-16.4, -4.75], turn: 0,
    steps: [
      {
        from: 'ch06-l03:0',
        say: 'The team "Night Desk" is now called "Late Team". The old name is on papers somewhere in these 16 drawers. Before you touch a single one, find out where.',
        needs: [
          { label: 'the old name', any: [/night ?desk/i], missing: 'It opened drawers without knowing what to look for. Give it the old name.' },
          { label: 'all the drawers', any: [/\b(all|every|each|everywhere|which (files|papers|drawers)|any (file|paper)|whole (folder|wall)|across|anywhere|where)\b/i], missing: 'It stopped at the first hit. Say that it should go through the whole wall.' },
          {
            label: 'only look, for now',
            any: [/\b((don'?t|do not|without|not) (change|changing|edit|editing|touch|touching|make|making|modify|alter)|no (changes|edits)|(only|just) (list|show|look|read|tell|search)|change nothing|nothing should change)\b/i, /\b(yet|first|before)\b/i],
            missing: 'It wanted to help and began to rename. Say that this is only a search.',
          },
        ],
        avoid: [{ any: [/^(?!.*\b(don'?t|do not|not|before)\b).*\b(rename|replace)\b/i, /put the new name/i], say: 'Too early. The drawers are still shut, and one of them holds something with a seal.' }],
        lost: 'It opened a few drawers and looked at you. Say what you are looking for.',
        hint: 'What is the old name, how many drawers should be opened, and may anything be written on the papers today?',
        answer: 'Search all files for the name Night Desk and tell me where it is used. Only look, change nothing.',
        pieces: ['Search all files for the name Night Desk', 'and put the new name in.', 'and tell me where it is used.', 'Only look, change nothing.'],
        good: 'Four drawers, and one of them holds a certificate with a seal. Good to know that now.',
      },
      {
        from: 'ch06-l03:1',
        say: 'Four drawers are open. Now give the order to put in the new name. But the fire inspector stamped `certificate-2024.txt`, and what is stamped stays as it is.',
        needs: [
          { label: 'the old name', any: [/night ?desk/i], missing: 'Which name should disappear? It is guessing, and it began with the socks.' },
          { label: 'the new name', any: [/late ?team/i], missing: 'The old name is gone, and nobody told it what comes instead.' },
          { label: 'the paper that stays as it is', any: [/certificate/i], missing: 'The inspector stamped a different text. Say which paper is not to be touched.' },
        ],
        avoid: [{ any: [/(including|also|even)( in| on)?( the)? (stamped )?certificate/i], say: 'With a new word on it, the stamp is worth nothing. Leave the certificate out.' }],
        hint: 'What goes, what comes, and which drawer you would rather lock.',
        answer: 'Change Night Desk to Late Team everywhere, except in certificate-2024.txt.',
        pieces: ['Change Night Desk', 'to Late Team', 'everywhere,', 'even in the certificate.', 'except in certificate-2024.txt.'],
        good: 'Three papers have the new name, and the stamp on the certificate is still worth something.',
      },
      {
        from: 'ch06-l03:2',
        say: 'All drawers are shut, and the screen says: finished. Is it? Send Claude through the wall once more.',
        needs: [
          { label: 'the old name', any: [/night ?desk|old name/i], missing: 'It looked again, but for what? Say which name should be gone.' },
          { label: 'whether any are left', any: [/\b(left|remain\w*|still|missed|anywhere|any|again|leftovers?|every|all|once more)\b/i], missing: 'Ask if there is still one somewhere.' },
          { label: 'a real look, not a memory', any: [/\b(search|check|look|find|scan|verify|list|grep|go through|show|open)\b/i], missing: 'It answered from memory, and memory is polite. Tell it to look into the papers.' },
        ],
        avoid: [{ any: [/you are the best|well done/i], say: 'It likes to hear that, and nobody has looked. Praise it when the wall is checked.' }],
        hint: 'Send it through the wall a second time. What was the name that must be gone?',
        answer: 'Go through all the files once more: is the name Night Desk still on any of them?',
        pieces: ['Go through all the files once more:', 'You are the best!', 'is the name Night Desk still on any of them?'],
        good: 'One is left, and it is the one with the seal. That is how you want it.',
      },
    ],
    teacher: ['Look first, change second, look again. And the certificate still has its seal. Diana will want to frame this.', 'Every drawer in its place, and still nobody has claimed the socks.'],
  },
  ch12: {
    name: 'The plan board', lesson: 'ch12-l04', floor: 1, at: [-32.35, 26.6], turn: 90,
    steps: [
      {
        from: 'ch12-l04:0',
        say: 'You asked: "Put the holiday requests for spring into the archive. **Requests without an answer stay on the table.**" Claude pinned up its plan. The requests lie below it; the red ones have no answer yet.',
        ask: 'Which card is wrong?',
        options: [
          { t: 'Card 1: a folder for spring', say: 'The requests need a place to go. That card is fine.' },
          { t: 'Card 2: put all 24 requests into it', ok: true, say: 'All 24? Five people are still waiting for a yes or a no. In the archive, nobody would ever answer them.' },
          { t: 'Card 3: bring the list up to date', say: 'Later you want to find them again, so a correct list helps. This card may stay.' },
        ],
      },
      {
        from: 'ch12-l04:1',
        say: 'Card 2 hangs crooked. Tell Claude how to put it right. In the file `requests.csv`, one column says which requests have been answered.',
        needs: [
          { label: 'answered or not', any: [/\b(un)?answer(ed)?s?\b|\b(open|pending|waiting)\b/i], missing: 'Which requests do you mean? There are two kinds on the table.' },
          { label: 'what happens to them', any: [/\b(only|leave|stay|skip|except|not|don'?t|keep|exclude|without)\b/i], missing: 'Say what should happen to the five that are still waiting.' },
          { label: 'where it is written', any: [/requests?\.csv|\bcolumn\b|\bthe (list|file)\b/i], missing: 'On the paper they all look alike. Tell Claude where it can see the difference.' },
        ],
        avoid: [{ any: [/\b(delete|throw|bin)\b(?! (nothing|none))/i], say: 'Stop! Those are five people who want to go on holiday. Their requests stay, they do not go into the bin.' }],
        lost: 'Claude would like to correct the card, but how? Say which requests stay on the table.',
        hint: 'Who has an answer may go, who has none stays. And there is a file that knows who is who.',
        answer: 'Put only the answered requests into the archive. The others stay on the table. You can see it in the column of requests.csv.',
        pieces: ['Put only the answered requests into the archive.', 'Throw the others away.', 'The others stay on the table.', 'You can see it', 'in the column of requests.csv.'],
        good: 'The card hangs straight again. Until now, only paper has been moved: the plan itself.',
      },
      {
        from: 'ch12-l04:2',
        say: 'The new card says: 19 go, 5 stay. You count the red ones on the table. Five. That is what you wanted.',
        ask: 'What do you tell Claude?',
        options: [
          { t: 'Yes, and use auto mode', ok: true, say: 'You have counted, so it may work through the pile alone.' },
          { t: 'Yes, manually approve edits', ok: true, say: 'It shows you every change first. A bit slower, and just as good.' },
          { t: 'No, keep planning', say: 'What is still missing? If you cannot name it, the plan is ready.' },
        ],
      },
    ],
    teacher: ['You found the mistake while it was still a piece of paper. That is the cheapest place to find one.', 'Nineteen in the box, five on the table. I count them now and then. It calms me.'],
  },
  ch11: {
    name: 'The switchboard', lesson: 'ch11-l01', floor: 2, at: [-13.5, -9], turn: 0,
    steps: [
      {
        from: 'ch11-l01:0',
        say: 'You and Claude plan the training days for the whole year. The dates until June are fixed, the autumn is **still to do**. The pile of talk is so high that Claude mixes up May and March. Press it together, but keep the dates.',
        accept: ['/compact', /^\/compact \S/],
        nearly: [
          { match: [/^\/(clear|new|reset)\b/], say: 'The pile is gone, and all the dates until June with it. You wanted it small, not gone.' },
          { match: [/^\/(exit|quit)$/], say: 'You hung up. But the autumn is not planned yet. Stay on the line, only with less paper.' },
          { match: [/^\/(rewind|undo)$/], say: 'That takes back the last things you said, and those were the dates in June.' },
          { match: [/^\/context/], say: 'That measures the pile. It does not make it any lower.' },
        ],
        hint: 'Read the signs under the sockets. One of them sounds like something that takes up little room.',
        answer: '/compact Keep all dates until June', pieces: ['/exit', '/compact Keep all dates until June', '/clear'],
        good: 'A short summary took the place of the pile. What you write behind the command is kept for sure.',
      },
      {
        from: 'ch11-l01:1',
        say: 'Sarah wants the autumn plan today, and that is a lot of work for Claude. Your plan has a limit. Is there enough left for this afternoon?',
        ask: 'Which socket tells you?',
        options: [
          { t: '`/usage`', ok: true, say: 'The needle shows how much is gone, and so you know how much is left.' },
          { t: '`/compact`', say: 'That makes this talk shorter once more. The needle on the dial has not moved.' },
          { t: '`/rewind`', say: 'That takes back the last things you said. It counts nothing.' },
        ],
      },
      {
        from: 'ch11-l01:2',
        say: 'Diana is on the phone. On Tuesday you wrote the visitor rules with Claude, and she wants one more sentence in them. But that was a **different** talk. Open the box with the earlier ones.',
        accept: ['/resume', '/continue', /^\/resume \S/],
        nearly: [
          { match: [/^\/(rewind|undo)$/], say: 'One step back, but still in the talk about the training days. The visitor rules are in another one.' },
          { match: [/^claude /], say: 'You would type that before Claude Code is running. It is running, so use one of the sockets.' },
          { match: [/^\/(clear|new|reset)$/], say: 'A fresh sheet, and still no visitor rules on it.' },
          { match: [/^\/(history|sessions?|open|back)$/], say: 'There is no socket with that name. The right one means: go on where you stopped.' },
        ],
        hint: 'You go on with something you left lying. One of the six signs says exactly that.',
        answer: '/resume', pieces: ['/exit', '/resume', '/rewind'],
        good: 'There they are, and Claude remembers every rule. Diana gets her sentence.',
      },
    ],
    teacher: ['Three calls, three right sockets. And not one date has gone missing.', 'If you forget a name, type the slash and read the list. I do it every day.'],
  },
  ch03: {
    name: 'The memory wall', lesson: 'ch03-l03', floor: 2, at: [9.4, -11.9], turn: 0,
    steps: [
      {
        from: 'ch03-l03:0',
        say: 'This wall is the file `CLAUDE.md` of the people who run the training days. Claude reads every note on it, each time. Ask of each one: what would go **wrong** if it were not there?',
        ask: 'Which note comes down?',
        options: [
          { t: 'The one about the coffee machine', ok: true, say: 'Good to know, but Claude does not drink coffee. No text gets worse without it.' },
          { t: 'The one about the course dates', say: 'Then Claude moves a course to a Sunday, because it looked emptier. This note has to stay.' },
          { t: 'The one about `public/` and `drafts/`', say: 'Now it no longer knows what is finished, and a guest gets half a text. Put it back up.' },
        ],
      },
      {
        from: 'ch03-l03:1',
        say: 'The long strip is the event checklist: four pages, from the chairs to the flowers. You only need it when you plan an event. Tell Claude to move it into its own file, `event-checklist.md`. But the wall must still say **when** to look into it.',
        needs: [
          { label: 'the checklist', any: [/check-?list/i], missing: 'It looked at the whole wall and waited. Say which part you mean.' },
          { label: 'move it out', any: [/\b(move|put|take|cut|extract|transfer|shift|place)\b/i], missing: 'It agrees that there is a checklist. And what should it do with it?' },
          { label: 'a note that stays', any: [/\b(line|pointer|point|link|refer\w*|note|mention|sentence|say(s|ing)?|tell|read|open|look)\b/i], missing: 'The four pages are safe in a file, and nobody knows it. Leave a note on the wall.' },
          { label: 'when to read it', any: [/\b(before|when(ever)?|if|for (an? |every |each |all )?events?|only)\b/i], missing: 'It now reads all four pages before every email. Say on which occasion it needs them.' },
        ],
        avoid: [{ any: [/\b(delete|remove|throw away|bin) (the )?(whole )?(event )?check-?list\b(?! from)/i], say: 'And who thinks of the chairs next time? The checklist moves house, it does not go into the bin.' }],
        lost: 'It read the wall once more, from top to bottom. Say what should happen to the long strip.',
        hint: 'Two sentences: one for the four pages, and one for the small note that takes their place.',
        answer: 'Take the event checklist off the wall and put it into event-checklist.md. Pin up one note: look there when you plan an event.',
        pieces: ['Take the event checklist off the wall', 'Throw away the checklist.', 'and put it into event-checklist.md.', 'Pin up one note:', 'look there when you plan an event.'],
        good: 'The wall is short again, and on the day of the next event nobody forgets the chairs.',
      },
      {
        from: 'ch03-l03:2',
        say: 'Stan has his own small sheet of rules. It only counts for the folder `forms/`. He says: "I asked about the weather, and Claude did not know my rules!" So you open a form, and the screen says: `Loaded .claude/rules/forms.md`',
        ask: 'What is your answer for Stan?',
        options: [
          { t: '"Your rules come when a form is opened. The weather does not need them."', ok: true, say: 'That is the point of a rule for one folder: it is there when it is needed, and out of the way when not.' },
          { t: '"Then we pin them on the big wall, where Claude always sees them."', say: 'They work already, you have just seen it. On the wall, Claude would read them for the weather too.' },
          { t: '"Say it louder. Best before every question."', say: 'Nobody had to say anything. The sheet came by itself when the form was opened.' },
        ],
      },
    ],
    teacher: ['A short wall is a wall that gets read. The coffee machine will manage without us.', 'Before you pin something up here, ask what goes wrong without it. Mostly the answer is: nothing.'],
  },
  ch02: {
    name: 'The company voice', lesson: 'ch02-l01', floor: 2, at: [-10.6, 6.9], turn: 0,
    steps: [
      {
        from: 'ch02-l01:0',
        say: 'Over lunch, nobody could reach us by phone. Now you owe the callers a few words. What Claude wrote on the board is correct, and yet nobody knows what it means.',
        ask: 'Which rule in the file `voice.md` would have made it better?',
        options: [
          { t: '"Plain words, exact times, and what happens next."', ok: true, say: 'That is a rule somebody can follow. After reading it, you know what the next text will look like.' },
          { t: '"Always sound modern and full of energy."', say: 'Now the text jumps up and down, and still nobody knows if the phone works.' },
          { t: '"We love what we do, and everybody should feel it."', say: 'A warm thought. It does not help the man who tried to call us three times.' },
        ],
      },
      {
        from: 'ch02-l01:1',
        say: 'The rule is in `voice.md`. Let Claude read it, and ask for two sentences for the callers. What you know: the phones were silent from 12:05 to 12:50. They work again. Everybody who called gets a call back today.',
        needs: [
          { label: 'the file with the rule', any: [/voice(\.md|[- ]?(file|guide))/i, /\bvoice\b/i], missing: 'The book with the rule lies beside it, still shut. Tell Claude to open it.' },
          { label: 'when it was', any: [/12[:.]05|12[:.]50|45 minutes|lunch/i], missing: 'The rule asks for exact times, and you have not given any.' },
          { label: 'what happens next', any: [/\b(call(s|ed|ing)?|phon(e|es|ed|ing)|ring) (you |them |everybody |everyone |all of them )?back\b|call-?back|return (the |every |all )?calls?/i], missing: 'Fine, and the people who tried to call? Say what happens for them now.' },
        ],
        avoid: [{ any: [/deeply regret|regret it (deeply|very)|sincerely/i], say: 'Nobody waits by the phone for deep regret. They wait for a call. Take that part out.' }],
        hint: 'First the book, then the clock, and then the promise you can keep today.',
        answer: 'Open voice.md, then tell our callers in two sentences: the phones were silent from 12:05 to 12:50, they work again, and we call everybody back today.',
        pieces: ['Open voice.md,', 'Say that we deeply regret it.', 'then tell our callers in two sentences: the phones were silent', 'from 12:05 to 12:50, they work again,', 'and we call everybody back today.'],
        good: 'You gave it one page to read and the facts to go with it. More was not needed.',
      },
      {
        from: 'ch02-l01:2',
        say: 'Kenji comes in with a trolley. "All our newsletters since the first one! If Claude reads them, it will sound just like us."',
        ask: 'Where do you put the trolley?',
        options: [
          { t: '"Give me the best one. We write down what makes it good, on a single page."', ok: true, say: 'Claude learns more from a clear page than from hundreds that all sound different.' },
          { t: '"In here, all of them. More paper, more voice!"', say: 'Every editor sounded different. Now Claude does too, and it changes in the middle of a sentence.' },
          { t: '"Good, and add the address list of the readers."', say: 'Home addresses of real people? They are nobody\'s business, and they say nothing about our voice.' },
        ],
      },
    ],
    teacher: ['Now it sounds like us. Start with one true page, and let it grow slowly.', 'One page on the shelf, and Kenji still asks about the trolley. The answer is still no.'],
  },
  ch04: {
    name: 'The pigeonholes', lesson: 'ch04-l02', floor: 2, at: [12.2, 10.2], turn: 180,
    steps: [
      {
        from: 'ch04-l02:0',
        say: 'The first note: "When somebody new starts, do these nine things." Desk, key, computer, lunch, and so on. It happens about once a month.',
        ask: 'Which hole is it for?',
        options: [
          { t: 'Skill: a recipe, opened when somebody new comes', ok: true, say: 'Nine steps for one occasion. It lies there quietly until the next first day.' },
          { t: '`CLAUDE.md`: then it is always at hand', say: 'It is, also when you write a birthday card. Claude would read all nine things for that.' },
          { t: 'Business Brain: it is about our company, after all', say: 'That hole is for what is true about us. This tells you what to do, one thing after the other.' },
        ],
      },
      {
        from: 'ch04-l02:1',
        say: 'The second note: "No discounts before 31 August." The whole team writes offers in this folder, and all ten have to stick to it.',
        ask: 'And this one?',
        options: [
          { t: '`CLAUDE.md`, with the date on it. In September it comes down', ok: true, say: 'It counts for everyone, but not for ever. With the date on it, somebody will remember to take it down.' },
          { t: '`CLAUDE.local.md`, so that you do not forget it', say: 'You will not. But nobody else can see that file, and tomorrow the first of them gives ten percent off.' },
          { t: 'Skill: a recipe for giving no discounts', say: 'Nobody opens a recipe in order not to do something. It has to be in view while they write.' },
        ],
      },
      {
        from: 'ch04-l02:2',
        say: 'The third note is **about you alone**: you look after the front desk until 20 September, and what is urgent goes to Priya. Write it into `CLAUDE.local.md`, the file that only you have.',
        needs: [
          { label: 'the file only you have', any: [/claude[. ]local/i], missing: 'It nodded, and tomorrow it will have forgotten. Say in which file it should write that down.' },
          { label: 'who gets the urgent things', any: [/priya/i], missing: 'Something urgent comes in. And who gets it? Give the name.' },
          { label: 'how long', any: [/20(th)?( of)? sept?(ember)?|sept?(ember)? (the )?20|20\/0?9|0?9\/20|20\.0?9/i], missing: 'At Christmas, Priya will still get every urgent letter. Say when it ends.' },
        ],
        avoid: [{ any: [/(?<!local\.md.*)(?<!local.*)\bclaude\.md\b/i], say: 'Now everybody sends their urgent things to Priya. There is a hole for notes that are only yours.' }],
        hint: 'The hole on the far right shows the file name. Then: to whom, and up to which day.',
        answer: 'Write into CLAUDE.local.md: I look after the front desk until 20 September. What is urgent goes to Priya.',
        pieces: ['Write into CLAUDE.md:', 'Write into CLAUDE.local.md:', 'I look after the front desk', 'from now on.', 'until 20 September.', 'What is urgent goes to Priya.'],
        good: 'The other nine never see it, and on 21 September you take it out again.',
      },
    ],
    teacher: ['Every note has a home, and nobody has to read a thing that is not for them.', 'Who needs it, and for how long? Two questions, four holes. It always works out.'],
  },
  ch07: {
    name: 'The token meter', lesson: 'ch07-l01', floor: 3, at: [-14, -8.6], turn: 0,
    steps: [
      {
        from: 'ch07-l01:0',
        say: 'You wanted to know one date, and to be safe you let Claude read the notes of every meeting first. Now it thinks for a long time, even about "thank you". The glass shows what is on its desk, but it is fogged up. Wipe it: the command is the technical word for the desk.',
        accept: ['/context', '/context all'],
        nearly: [
          { match: [/^\/(usage|cost|stats)$/], say: 'That is the bill, not the desk. You want to see what is lying there now.' },
          { match: [/^\/(clear|compact)/], say: 'You are throwing things out and have not looked yet. Wipe the glass first.' },
          { match: [/^context/], say: 'That is the word. It only needs the sign in front of it that turns a word into a command.' },
        ],
        hint: 'It begins with "con", it ends with "text", and a slash goes in front.',
        answer: '/context', pieces: ['context', '/exit', '/context', '/clear'],
        good: 'The glass is clear. The numbers count tokens, and a token is a piece of a word. 244k means 244 thousand.',
      },
      {
        from: 'ch07-l01:1',
        say: 'Three layers are in the glass: yellow for the skills, blue for the system, and a very thick red one called "Messages". That is all you and Claude have said and read today.',
        ask: 'What made the red layer so thick?',
        options: [
          { t: 'The notes of 46 meetings', ok: true, say: 'You asked for them once, and since then they have been on the desk. Each time you write, Claude leafs through all of them.' },
          { t: 'The skills, there are so many of them', say: 'Look at the yellow line. It is as thin as a sheet of paper.' },
          { t: 'Nothing special. The glass is not even full', say: 'It does not have to be full to be slow. What lies there is read every time.' },
        ],
      },
      {
        from: 'ch07-l01:2',
        say: 'The desk is empty again. What you really wanted to know: on which day in October is the fire drill? It is in `calendar-2026.csv`. Ask in a way that keeps the 46 meeting notes in their box.',
        needs: [
          { label: 'the question', any: [/\bdrill\b/i], missing: 'It opened the calendar and is waiting. What do you want to know?' },
          { label: 'the file with the answer', any: [/calendar|\.csv/i], missing: 'It does not know where to look, so it starts with the box again. Name the file.' },
          { label: 'that it needs no other', any: [/\b(only|just|nothing else|no other|alone)\b|\b(don'?t|do not|without|not|no need to|leave)\b.{0,30}\b(other|anything|notes|meetings?|rest|whole|else|open|read|box)/i], missing: 'It found the day, and then it leafed through all the meetings to be sure. Say that the calendar is enough.' },
        ],
        avoid: [{ any: [/(all|every|whole|entire) (the )?(meetings?|notes|box)(?! (closed|alone|shut))|\bread (all|every|everything)\b/i], say: 'And there they are again, all 46. You need a day in October, not a year of meetings.' }],
        hint: 'What are you looking for, in which file, and how do you tell it that this file is enough?',
        answer: 'When is the fire drill in October? Look only in calendar-2026.csv.',
        pieces: ['When is the fire drill in October?', 'Go through all the meetings.', 'Look only', 'in calendar-2026.csv.'],
        good: 'The answer came at once, and the glass is nearly empty.',
      },
    ],
    teacher: ['One file instead of forty-six. The answer is the same, and you got it before your tea was cold.', 'When it gets slow, look at the glass first. Then you know what to take off the desk.'],
  },
  ch08: {
    name: 'The recipe machine', lesson: 'ch08-l03', floor: 3, at: [9.4, -11.6], turn: 0,
    steps: [
      {
        from: 'ch08-l03:0',
        say: 'Every visitor gets a short letter: yes, we expect you. You want a skill for that, called `visit-letter`. The machine is hungry, but it only looks in one place.',
        ask: 'Where does the recipe go?',
        options: [
          { t: '`.claude/skills/visit-letter/SKILL.md`', ok: true, say: 'On the right shelf, in a folder with its name, and the page inside is called `SKILL.md`. Now the machine sees it.' },
          { t: '`.claude/skills/visit-letter.md`', say: 'The shelf is right. But this is a loose page, and the machine only opens folders.' },
          { t: '`visit-letter/SKILL.md`', say: 'A good folder on the wrong table. The machine only looks on the shelf `.claude/skills`.' },
        ],
      },
      {
        from: 'ch08-l03:1',
        say: 'The first letter was perfect. The second one was the same, to the same person. Read the second line on the machine: "Look up visit 318".',
        ask: 'What do you do with the number?',
        options: [
          { t: 'Take it out and put `$ARGUMENTS` there', ok: true, say: 'That leaves a gap in the recipe. Whatever you type behind the name of the skill falls into it.' },
          { t: 'Put `every visit` there', say: 'Now everybody gets a letter each time, also those who came last year.' },
          { t: 'Leave it, and copy the recipe for the next visitor', say: 'Then the shelf is full by Wednesday, and all the recipes are the same but for a number.' },
        ],
      },
      {
        from: 'ch08-l03:2',
        say: 'Two things went wrong that nobody could guess from the recipe. One letter gave away the code of the front door. And another was two pages long, when 50 words are plenty. Tell Claude which two rules go into the skill.',
        needs: [
          { label: 'the rule about the door code', any: [/\b(no|not|n'?t|never|without|avoid|leave out)\b.{0,50}\bcodes?\b|\bcodes?\b.{0,30}\b(secret|never|out|private|not)\b/i], missing: 'The next letter has the code of the front door in it again. Make a rule of that.' },
          { label: 'the rule about length', any: [/\b(50|fifty)\b/i], missing: 'It found two pages quite short. Give it the number.' },
          { label: 'that it goes into the skill', any: [/\b(skills?|rules?|visit-letter|recipe)\b/i], missing: 'It kept to that today. Say that it belongs in the recipe, so that it also counts tomorrow.' },
        ],
        avoid: [{ any: [/(?<!\b(no|not|never|n't|than|go) )(at least|minimum|more than|longer than|over|from) (50|fifty)/i], say: 'So it wrote and wrote. You meant the upper limit, not the lower one.' }],
        lost: 'It listened politely and wrote nothing down. Say which two rules you want.',
        hint: 'One rule says what stays secret, the other one has a number in it. And both belong in the recipe.',
        answer: 'Write two rules into the recipe visit-letter: never give the door code, and no more than 50 words.',
        pieces: ['Write two rules into the recipe visit-letter:', 'never give the door code,', 'use a warm tone,', 'from 50 words up,', 'and no more than 50 words.'],
        good: 'Both plates are in. The machine will not forget them, even if everybody else does.',
      },
      {
        from: 'ch08-l03:3',
        say: 'The next visitor is Ms. Okoro. She is coming on Monday at ten, and her visit has the number 407. Start the skill for her.',
        accept: [/^\/visit-letter (visit )?(no\.? ?|number |#)?407\b/],
        nearly: [
          { match: [/^\/visit-letter$/], say: 'The machine is running, but nothing fell into the gap. It does not know who is coming.' },
          { match: [/^\/visit-letter .*(arguments)/], say: 'You put the sign for the gap into the gap. Now the letter greets a dollar sign.' },
          { match: [/^\/visit-letter /], say: 'It opens the list and looks for a visit number. Give it the one of Ms. Okoro.' },
          { match: [/^visit-letter/], say: 'The name is right, but it is only a word so far. In front of a skill goes a slash.' },
          { match: [/407/], say: 'That is her number. And what should happen to it? Call the skill first.' },
        ],
        hint: 'First you call the skill by its name, then you drop her number into it.',
        answer: '/visit-letter 407', pieces: ['318', '/visit-letter', '$ARGUMENTS', '407'],
        good: 'She knows when to come, and the door code stays with us. Read it once, then off it goes.',
      },
    ],
    teacher: ['A folder, a gap and two rules. Tomorrow it cooks the same dish without you.', 'Ms. Okoro was here. She said nobody had ever written to her so briefly.'],
  },
  ch09: {
    name: 'The test bench', lesson: 'ch09-l04', floor: 3, at: [-11.2, 7.4], turn: 0,
    steps: [
      {
        from: 'ch09-l04:0',
        say: 'Every Friday, the skill `building-report` tells Diana about lifts, heating and water. In week 12 all the taps were fine, so it did not mention water at all. Now Diana is at the door: "Did nobody check the water?"',
        ask: 'Where do you put the repair?',
        options: [
          { t: 'Into the skill: a rule for weeks in which all is well', ok: true, say: 'Repair the machine once, and every Friday after this one is right as well.' },
          { t: 'Onto the sheet: write "Water: fine" at the bottom', say: 'This sheet is right now. The next quiet week has the same hole, and Diana is back at the door.' },
          { t: 'Into the bin: you walk round the building yourself again', say: 'For one missing line? The rest of the report is right every week.' },
        ],
      },
      {
        from: 'ch09-l04:1',
        say: 'What should Diana read in a week without any trouble? Tell Claude the rule for `building-report`.',
        needs: [
          { label: 'which skill', any: [/building-report|\b(the|this|our|my) (skill|report)\b/i], missing: 'It repaired the sheet of week 12, and only that. Say which skill the rule belongs in.' },
          { label: 'that no part may be left out', any: [/\b(always|every|each|all (three|parts?|of)|never (leave|skip|omit|drop)|even (if|when)|keep|don'?t (leave|skip|omit|drop))\b/i], missing: 'Today it mentioned the water. Next week, who knows? Say that no part is ever left out.' },
          { label: 'the words for a quiet week', any: [/\b(all (is )?(fine|well|good|ok(ay)?)|fine|ok(ay)?|none|in order)\b|(?<!\bthere (was|is|were|are) )\b(no (problems?|trouble)|nothing)\b/i], missing: 'It says "Water", and then nothing. Diana does not find that calming. Give it words for a quiet week.' },
        ],
        avoid: [{ any: [/\b(mention|report|show|write)\b[^.]{0,20}\bonly (the )?(problems?|trouble|faults?)|\bonly (mention|report|show) (the )?(problems?|trouble|faults?)/i], say: 'It does that already, and that is why Diana is standing at the door.' }],
        lost: 'It is ready to write, but it needs a rule. What must never be missing, and what stands there when all is well?',
        hint: 'Where does the rule go, what must never be missing, and which two or three words calm Diana down?',
        answer: 'New rule for building-report: name lifts, heating and water in every report. If there was no trouble, write "all fine".',
        pieces: ['New rule for building-report:', 'name lifts, heating and water in every report.', 'Mention only the problems.', 'If there was no trouble,', 'write "all fine".'],
        good: 'The rule is in the skill now, so it counts for every week and not only for this one.',
      },
      {
        from: 'ch09-l04:2',
        say: 'The rule is in the machine. Diana is still at the door, with her arms crossed.',
        ask: 'How do you show her that it helps?',
        options: [
          { t: 'Let it write the report for week 12 again', ok: true, say: 'That is the week in which the water was missing. If it is there now, the hole is closed.' },
          { t: 'Let it write week 13, when a tap was dripping', say: 'A dripping tap was always in the report. That week never had the hole.' },
          { t: 'Let it explain to Diana why the rule is good', say: 'It explains very well. But Diana wants to see water on a sheet, not hear about it.' },
        ],
      },
      {
        from: 'ch09-l04:3',
        say: 'Water: all fine. Diana leaves, quite content. Next winter somebody will find this rule and wonder. Leave them a note in `learnings.md`: the **problem**, the **fix**, and how you **checked** it.',
        needs: [
          { label: 'the file', any: [/learnings?(\.md)?/i], missing: 'The note lies on the floor. Say which file it goes into.' },
          { label: 'the problem', any: [/\b(water|problem|missing|forgot\w*|left out)\b/i], missing: 'There is a cure in the note, but no illness. What was wrong?' },
          { label: 'the fix', any: [/\b(fix(ed)?|rule|always|all fine|solution|solved|changed?|now (names|shows?)|every report)\b/i], missing: 'And what did you do about it? Say what is different now.' },
          { label: 'how you checked it', any: [/\b(check(?!list)\w*|test\w*|ran|run|verif\w*|tried|week 12)\b/i], missing: 'Did it work, or did you hope so? Write down how you know.' },
        ],
        avoid: [{ any: [/\bfault\b|\bblame\b|\basleep\b|\bfell asleep\b/i], say: 'In a year nobody cares who it was. They care what it was. Leave people out.' }],
        hint: 'It is a note with three lines, and the three thick words tell you what stands at the front of each.',
        answer: 'Write into learnings.md. Problem: no word about water in a quiet week. Fix: every report names all three. Checked: week 12 again.',
        pieces: ['Write into learnings.md.', 'Problem: no word about water in a quiet week.', 'Stan was asleep.', 'Fix: every report names all three.', 'Checked: week 12 again.'],
        good: 'Whoever finds the rule next winter will know what it is good for.',
      },
    ],
    teacher: ['You repaired the machine and not the sheet. And you wrote down why. I have nothing to add.', 'Week 12 is our favourite week now. It is the one that broke it.'],
  },
  ch10: {
    name: 'The model desks', lesson: 'ch10-l04', floor: 3, at: [12.4, 9.4], turn: 180,
    steps: [
      {
        from: 'ch10-l04:0',
        say: 'Four Claude models, from small to large, each with its price: dollars for a million tokens in and out. Priya lets you use the large one, {{opus}}, for a single job today.',
        ask: 'Which job is worth the coins?',
        options: [
          { t: 'Read four insurance offers and find what none of them pays for', ok: true, say: 'You only see a gap if you have all four in your head at once. And a gap here can cost a lot of money.' },
          { t: 'Give 200 photos new names, by date', say: 'A date is a date. The small one does that while you fetch a coffee.' },
          { t: 'Write the invitation for the Monday meeting, as every week', say: 'The recipe for it has existed for a long time. That does not need a big mind.' },
        ],
      },
      {
        from: 'ch10-l04:1',
        say: 'You wanted to save a little and gave the offers to {{sonnet}}. "Together they pay for everything," it says. "Water in the cellar?" you ask. "Ah. No." "And a broken window?" "You are right, that is missing too."',
        ask: 'And now?',
        options: [
          { t: 'Take the offers away from it. A larger model gets them', ok: true, say: 'So far you found every gap yourself. That was supposed to be its job.' },
          { t: 'Go on asking: "Is anything else missing?"', say: 'It says no. It said that before as well, and you had to find the window yourself.' },
          { t: 'Tell it to concentrate', say: 'It did its best the first time. Nice words do not make it larger.' },
        ],
      },
      {
        from: 'ch10-l04:2',
        say: 'The offers go to the next desk on the right, **not** to the last one. The names on the desks: Haiku, Sonnet, Opus, Fable. You are at the second. One line is enough for the move.',
        accept: ['/model opus', '/model best', /^\/model claude-opus/],
        nearly: [
          { match: [/^\/model$/], say: 'Now it shows you all the desks and waits. Say the name in the same line, then you save yourself the way.' },
          { match: [/^\/model fable/], say: 'You walked past a desk. Try the one in between, it costs only half as much.' },
          { match: [/^\/model haiku/], say: 'That is to the left. The pile is bigger than the whole desk.' },
          { match: [/^\/model sonnet/], say: 'You are standing there already.' },
          { match: [/^\/effort (high|xhigh|max)$/], say: 'Then the same one thinks longer. It can help, but today you want to move to another desk.' },
          { match: [/^(\/opus|opus|model|switch|use)\b/], say: 'It is the right desk. For the move you need the command: a slash, the word "model", and the name.' },
        ],
        hint: 'Which command moves you to another desk? Say where to in the same line: the third one.',
        answer: '/model opus', pieces: ['fable', '/model', '/fast', 'opus', 'haiku'],
        good: 'One line, and the offers lie on the right desk.',
      },
      {
        from: 'ch10-l04:3',
        say: '{{opus}} found five gaps, and you looked up every one. One thing is left for today: 40 stickers for the shelves in the store room. The words are all on a list already.',
        ask: 'Who writes the stickers?',
        options: [
          { t: 'The small one on the left', ok: true, say: 'Copying is copying. Going back down after the hard part is what most people forget.' },
          { t: 'The one that is switched on anyway: {{opus}}', say: 'It can do it, and you pay for a mind that nobody needs. And tomorrow morning it is still switched on.' },
          { t: 'The largest: {{fable}}. A good end to the day', say: 'The stickers look exactly the same. Only the bill does not.' },
        ],
      },
    ],
    teacher: ['Up for the insurance, down for the stickers. Most people only ever remember the first half.', 'Look at the coins before you choose. Then look at the job. The job wins.'],
  },
  ch13: {
    name: 'The plug board', lesson: 'ch13-l03', floor: 4, at: [-11.3, -9.6], turn: 0,
    steps: [
      {
        from: 'ch13-l01:0',
        say: 'Jordan wants to drive to a customer on Friday. Is one of the six company cars free? That is in the car calendar, on the internet, and people book there every hour. Claude has no line to it.',
        ask: 'How does Claude get to know?',
        options: [
          { t: 'You plug it in: the car calendar gets a cable to Claude', ok: true, say: 'From now on it looks for itself, on this Friday and on every other. The technical name of such a cable is MCP server.' },
          { t: 'You write down the bookings on a slip and lay it in the folder', say: 'While you were writing, somebody booked car 2. Your slip does not know that.' },
          { t: 'You ask again, with more feeling', say: 'It has no eyes for that calendar. If you press it, it will name you a car that does not exist.' },
        ],
      },
      {
        from: 'ch13-l03:1',
        say: 'The second cable goes to the repair list. You want to know which repairs have been waiting for **more than two weeks**. But careful, says Diana: a repair is quickly cancelled, and a technician quickly sent. Write the message.',
        needs: [
          { label: 'where to look', any: [/repair/i], missing: 'It looked at the cars. Say that you mean the repairs.' },
          { label: 'which ones', any: [/\b(2|two)\b[^.!?]{0,12}\bweeks?\b|\b(14|fourteen) days?\b|fortnight/i], missing: 'You asked for repairs, so here come all of them. How long must they have been waiting?' },
          {
            label: 'only look',
            any: [/\b((don'?t|do not|without|not|never) (\w+ ){0,3}(change|changing|cancel|cancelling|canceling|send|sending|edit|editing|touch|touching|order|ordering|write|writing|delete|deleting|modify|start|starting)|no changes|(only|just) (list|show|look|read|tell|name)|(list|show|look|read) only|read[- ]only|change nothing)\b/i],
            missing: 'It found them, and in passing it cancelled two. Say that it may read and nothing more.',
          },
        ],
        avoid: [{ any: [/(?<!not |n't |without |never |nor |or )\b(cancel|send|order|cancelling|sending|ordering)\b (them|all|each|every|the|a|somebody|someone)/i], say: 'You wanted to know something, and this sets something going. A question is enough today.' }],
        lost: 'It has two cables now, and no idea which one you mean. Ask for the repairs.',
        hint: 'Which list, how long the wait, and what it must keep its hands off.',
        answer: 'Show me the repairs that have been waiting for more than two weeks. Just read, and do not cancel or order anything.',
        pieces: ['Show me the repairs', 'that have been waiting for more than two weeks.', 'Send somebody at once.', 'Just read, and do not cancel or order anything.', 'It is urgent!'],
        good: 'Two old repairs, and the list looks exactly as it did before you asked.',
      },
      {
        from: 'ch13-l03:2',
        say: 'Repair 21 is the oldest. You ask Claude for a friendly note to the technician, only as a text. Then it holds up a card: `repairs - Cancel Repair Tool: (MCP)  id: "21"`',
        ask: 'May it do that?',
        options: [
          { t: 'Yes', say: 'Read the word after the dash. The repair is off the list, and the lamp stays dark for good.' },
          { t: "Yes, and don't ask again for this tool in this project", say: 'Now it may cancel repairs whenever it likes, and you will not even hear about it.' },
          { t: 'No', ok: true, say: 'You wanted a text, and this takes the repair off the list. What the tool is called tells you what it will do.' },
        ],
      },
    ],
    teacher: ['Two cables, and one clear no. The no was the important part.', 'Read the name of the tool, every time. "Cancel" is a short word, and people read past it.'],
  },
  ch14: {
    name: 'The helper team', lesson: 'ch14-l03', floor: 4, at: [9.9, -11.8], turn: 0,
    steps: [
      {
        from: 'ch14-l03:0',
        say: 'The company trip! Three hotels are possible: Lake, Park and Station. Somebody has to read through each offer and write down price, beds and the way there.',
        ask: 'When do the three helpers start?',
        options: [
          { t: 'All now, one hotel each', ok: true, say: 'What the Park costs does not depend on the Lake. So nobody has to wait.' },
          { t: 'In turn: Lake, then Park, then Station', say: 'Two of them are sitting there with folded hands, and they are waiting for something they do not need.' },
        ],
      },
      {
        from: 'ch14-l03:1',
        say: 'Something else in between. Some staff badges run out this month. One helper looks up whose, and one writes a note to each of these people.',
        ask: 'When do these two start?',
        options: [
          { t: 'Both now, that is faster', say: 'The writer has nobody to write to. The names are still in the other helper\'s list.' },
          { t: 'The one who looks up first, and then the writer', ok: true, say: 'The second one needs what the first one finds. In that case, waiting is right.' },
        ],
      },
      {
        from: 'ch14-l03:2',
        say: 'Back to the trip. Send the helpers off: the hotels Lake, Park and Station, all at the same time. And think of the paper: each of them needs a sheet of its **own**, or they write over one another.',
        needs: [
          { label: 'the three hotels', any: [/(?=.*\blake\b)(?=.*\bpark\b)(?=.*\bstation\b)/i], missing: 'Which hotels should they look at? Name all three of them.' },
          {
            label: 'helpers, all at once',
            any: [/(?=.*\b(sub-?agents?|agents?|helpers?)\b)(?=.*\b(parallel|same time|at once|together|simultaneous(ly)?|three (sub-?agents|agents|helpers)|3 (sub-?agents|agents|helpers)|one (sub-?agent|agent|helper) (per|for each)|each hotel)\b)/i],
            missing: 'One got up and went to work, and the other two did not feel addressed. Call all three, and at once.',
          },
          { label: 'a sheet for each', any: [/\b(own|separate|different|new|another) (files?|sheets?)\b|\b(file|sheet) (per|for each)\b|\b(per|each) (file|sheet)\b/i], missing: 'They all wrote on the same sheet, and only the last one can be read. Give each a sheet.' },
        ],
        avoid: [{ any: [/\b(one (after|by) (the other|another|one)|(into|in|on|onto) (one|the same|a single) (file|sheet))\b/i], say: 'Three pens on one sheet, or two helpers who wait: both are what you wanted to avoid.' }],
        lost: 'Six eyes are looking at you. Say what there is to do, and for whom.',
        hint: 'Three names, one word for "now, all of you", and a rule about the paper.',
        answer: 'Send three helpers off at once, one for each hotel: Lake, Park and Station. Everyone writes on a separate sheet.',
        pieces: ['Send three helpers off at once,', 'one for each hotel:', 'Lake, Park and Station.', 'They all write on the same sheet.', 'Everyone writes on a separate sheet.'],
        good: 'Three sheets are ready, as fast as one. Now it is your turn: somebody has to read them and choose.',
      },
    ],
    teacher: ['Three at once, because nobody needed anybody. You looked at that first, and that is the whole art.', 'They are resting. Give them three jobs that do not touch each other, and watch.'],
  },
  ch15: {
    name: 'The guarded gate', lesson: 'ch15-l02', after: 'ch15-l03', floor: 4, at: [-11.4, 7.2], turn: 0,
    steps: [
      {
        from: 'ch15-l02:0',
        say: 'Behind the first door are the sick notes of all colleagues, in the folder `medical`. Claude must **never** read them, not even once. In a rule, the first word is what it wants to do, and the brackets say where. `**` means: all that is in there.',
        ask: 'Which rule closes the door?',
        options: [
          { t: '`"deny": ["Read(./medical/**)"]`', ok: true, say: 'A closed door, and only this one. Nobody has to be asked, because the answer is always no.' },
          { t: '`"ask": ["Read(./medical/**)"]`', say: 'It knocks, you are on the phone, you wave it through. Now it knows who had a bad back. This door needs a no.' },
          { t: '`"deny": ["Read"]`', say: 'You closed every door in the building. It cannot even read the lunch menu.' },
        ],
      },
      {
        from: 'ch15-l02:2',
        say: 'The middle door: `prices`. Claude may correct a price there, but **not without you**. Each time, you want to see the old number and the new one first. ("Edit" is the word for changing a file.)',
        ask: 'And for this one?',
        options: [
          { t: '`"ask": ["Edit(./prices/**)"]`', ok: true, say: 'A door with a bell. It rings before every change, even when Claude otherwise works alone.' },
          { t: '`"allow": ["Edit(./prices/**)"]`', say: 'The door stands open. The new price is on the shelf before you have seen it.' },
          { t: '`"deny": ["Edit(./prices/**)"]`', say: 'Now nobody corrects the wrong price either. You wanted to look, not to lock.' },
        ],
      },
      {
        from: 'ch15-l03:1',
        say: 'The third door: `stamped`. What lies there has an official stamp, and not a comma may change. So far there is only a sentence about it in `CLAUDE.md`, and a sentence can be overlooked. Order a hook: **when** it looks, **which folder** it stands in front of, and **what** it does.',
        needs: [
          { label: 'a hook', any: [/\bhooks?\b/i], missing: 'It wrote down one more friendly sentence. Say the word for a guard that is always there: hook.' },
          { label: 'when: before a change', any: [/\b(before|pre-?tool-?use|tries to|wants to|attempts?)\b/i], missing: 'The guard came, and the paper was already different. When does he have to look?' },
          { label: 'which folder', any: [/\bstamped\b/i], missing: 'He is standing in front of the wrong door. Say which folder he guards.' },
          { label: 'what it does', any: [/\b(blocks?|stops?|prevents?|refuses?|den(y|ies)|forbids?|reject\w*|not allow\w*|say no)\b/i], missing: 'He saw it all and wished everybody a good day. Tell him to stop it.' },
        ],
        avoid: [{ any: [/\b(after|once) (each|every|a|the|any|something|it)( \w+)? (change|edit|is changed|has changed|was changed)|\bafterwards\b/i], say: 'By then the stamp is worthless. The guard has to be there earlier.' }],
        lost: 'The guard is ready, but he has no orders. Tell him when, where and what.',
        hint: 'You hire a guard. What is he called in Claude Code, at which moment does he look, where does he stand, and what does he do?',
        answer: 'I need a hook: before a file is edited, it checks the folder stamped and stops any change there.',
        pieces: ['I need a hook:', 'before a file is edited,', 'it checks the folder stamped', 'afterwards', 'and stops any change there.'],
        good: 'The guard stands in the right place at the right moment, and he does not get tired.',
      },
      {
        from: 'ch15-l02:3',
        say: 'Diana walks along the doors and wants to see all the rules on one page. Claude Code has a page for that, with a list each for Allow, Ask and Deny. It is called what you give people when you let them do something.',
        accept: ['/permissions', '/allowed-tools'],
        nearly: [
          { match: [/^\/permission$/], say: 'There is more than one rule on that page, so there is one more letter in its name.' },
          { match: [/^permissions?$/], say: 'That is what it is called. And what goes in front of every command?' },
          { match: [/^\/(config|settings|status)$/], say: 'Colours and language, but no doors. Diana is waiting.' },
          { match: [/^\/(deny|ask|allow|rules)$/], say: 'That is only one of the lists. The page with all three has a name of its own.' },
        ],
        hint: 'You give somebody per... to go in. Make it more than one, and put a slash in front.',
        answer: '/permissions', pieces: ['permissions', '/permissions', '/config'],
        good: 'All the doors on one page. You can also change a rule right there.',
      },
    ],
    teacher: ['One door shut, one door with a bell, one door with a guard. I sleep well now.', 'The guard has not blinked since you were here. That is why we have him.'],
  },
  ch17: {
    name: 'The key keeper', lesson: 'ch17-l03', floor: 1, at: [7.9, -10.2], turn: 0,
    steps: [
      {
        from: 'ch17-l02:0',
        say: 'People borrow keys and forget them in a coat. Jordan wants a small product that notices. It needs four beats: START, LOOK, THINK, DO. Three are built: every evening at 18:00, open `key-list.csv`, lay notes into a folder.',
        ask: 'What falls into the gap?',
        options: [
          { t: 'How it decides which keys have been away too long', ok: true, say: 'Without that beat, somebody who took a key five minutes ago gets a note as well.' },
          { t: 'The hour at which it begins', say: 'Look at the first beat: 18:00, every evening. The gap is further to the right.' },
          { t: 'The list in which the keys are written down', say: 'The second beat opens it. But a list alone does not know what "too long" means.' },
        ],
      },
      {
        from: 'ch17-l02:1',
        say: 'Now tell Claude the whole thing, beat by beat. Each evening at 18:00 it opens `key-list.csv`. A key is late when it has been out for **more than 3 days**. For each late key it lays a note into the folder `notes`, and Jordan hands the notes out.',
        needs: [
          { label: 'START: when it begins', any: [/\b(evenings?|daily|every day|each day|18(:00)?|6 ?pm|six)\b/i], missing: 'The ball does not roll. Nobody told it when.' },
          { label: 'LOOK: where the facts are', any: [/key[- ]?list|\.csv|\bthe list\b/i], missing: 'It started on time, and now it is standing there. Where are the keys written down?' },
          { label: 'THINK: what counts as late', any: [/\b(3|three)\b[^.!?]{0,12}\bdays?\b/i], missing: 'It could not decide, so everybody got a note, even the man with the key in his hand. When is a key late?' },
          { label: 'DO: what comes out', any: [/\bnotes?\b/i], missing: 'It knows who is late and keeps it to itself. What should come out at the end, and where?' },
        ],
        avoid: [{ any: [/\b(email|mail|text|call|shout at|message) (them|everybody|everyone|all|people|each)\b/i], say: 'Jordan wants to hand out the notes in person. The product only gets them ready.' }],
        lost: 'The ball rolled and fell off at the first beat. Say all four, one after the other.',
        hint: 'Walk along the four signs and say one thing at each: the hour, the file, the number of days, the folder.',
        answer: 'Each evening at 18:00, open key-list.csv, look for keys that have been out for more than 3 days, and lay a note for each one into the folder notes.',
        pieces: ['Each evening at 18:00,', 'open key-list.csv,', 'look for keys that have been out for more than 3 days,', 'and shout at everybody.', 'and lay a note for each one into the folder notes.'],
        good: 'The ball rolls through to the end. You could explain this to anybody in four short sentences.',
      },
      {
        from: 'ch17-l03:1',
        say: 'One more wish from Jordan. When a key has been gone for a month, the lock should be changed, and the locksmith needs a letter for that. A new lock costs 300 euros, and sometimes the key was only in a coat. Make sure that **somebody at Kedash** decides, and not the machine.',
        needs: [
          { label: 'what it is about', any: [/\b(e-?mails?|mails?|messages?|letters?|locksmith|lock)\b/i], missing: 'Which part do you mean? Say that it is about the locksmith.' },
          { label: 'that it only prepares', any: [/\b(drafts?|prepare|not send|never send|don'?t send|do not send|without sending|not order|never order)\b/i], missing: 'The locksmith is at the door with his bill. Say how far the machine may go on its own.' },
          { label: 'who decides', any: [/\b(jordan|approv\w*|(his|her|my|their) (ok|yes|approval)|a person|a human|somebody (reads|checks|decides)|i (check|read|say|decide)|until|waits?)\b/i], missing: 'The letters are piling up, and nobody feels responsible. Name the one who decides.' },
        ],
        avoid: [{ any: [/\b(order|send|call)\b[^.]{0,30}\b(right away|at once|directly|automatically|when you are sure|if you are (sure|certain))/i], say: 'It was sure. And then the key was in a coat after all. Do not let it decide that alone.' }],
        lost: 'It has not understood what you are worried about. Say what it may do about the locksmith, and what not.',
        hint: 'How far may it go by itself, where does it stop, and whose yes does it need?',
        answer: 'Prepare the letter to the locksmith, but do not send it. Jordan looks for the key first and decides.',
        pieces: ['Prepare the letter to the locksmith,', 'and order the lock at once.', 'but do not send it.', 'Jordan looks for the key first', 'and decides.'],
        good: 'The machine writes, a person says yes. And if it has no way to send letters at all, nothing can slip through.',
      },
      {
        from: 'ch17-l03:2',
        say: 'All the parts are in place. This evening at 18:00 the key keeper could work alone for the first time, with nobody else in the lobby.',
        ask: 'What do you do before that?',
        options: [
          { t: 'Give it the key list of last week, with one late key that you hid in it yourself', ok: true, say: 'You know what it has to find. If it does, you have seen it work, and that is better than hoping.' },
          { t: 'Go home, and look in the folder tomorrow', say: 'The folder is empty. Did everybody bring their keys back, or did it never start? You cannot tell.' },
          { t: 'Ask it if it feels up to the job', say: 'It always feels up to the job. A key it has to find tells you more.' },
        ],
      },
    ],
    teacher: ['Four beats, one test, and a person at the end. It is a first version, and you know how it can fail.', 'The key keeper is ready for its first evening.'],
  },
};
