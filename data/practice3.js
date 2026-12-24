// data/practice3.js: "Try it" exercises for floor 3 (ch07, ch08, ch09, ch10).
//
// Format and writing rules: docs/practice-authoring.md. Checked by
// scripts/audit/practice.cjs. Terminal output follows real Claude Code
// v2.1.355 sessions of 2026-12-22, shortened where a line says so. Model names
// and prices come from data/facts.js.
window.PRACTICE = window.PRACTICE || {};
(function (P) {
  const F = window.FACTS;
  // What 10 million tokens of reading cost, for the price comparison in ch10.
  const TEN_MILLION = (m) => `$${Math.round(10 * F[m].priceIn * 100) / 100}`;

  // ── ch07 Token Efficiency & Sessions ────────────────────────────────────

  P['ch07-l01'] = {
    title: 'Find out why Claude got slow',
    takeaway: 'Everything Claude has read stays on its desk. Look with `/context`, and only put there what the job needs.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: ['You have worked with Claude all morning. You began with "Read the whole archive folder first", to be thorough. Now each answer takes longer.',
          'Before you change anything, look at what is lying on Claude\'s desk. The technical word for the desk is "context".'],
        screen: '❯ Read the whole archive folder first.\n  Read 46 files (ctrl+o to expand)\n● I have read all 46 files. What would you like to know?',
        accept: ['/context', '/context all'],
        nearly: [
          { match: [/^\/(usage|cost|stats)$/], say: 'Close. That shows how much you have used up so far. You want to see what is on the desk right now.' },
          { match: [/^\/(clear|compact)/], say: 'Maybe later. First find out what takes up the space, so that you do not throw away the wrong thing.' },
          { match: [/^context/], say: 'Right word. Commands for Claude Code start with a slash.' },
        ],
        hint: 'A slash, and the technical word from the text above.',
        answer: '/context',
        pieces: ['/clear', 'context', '/context', '/exit'],
        piecesAnswer: [2],
        reply: '  ⎿  Context usage\n     Estimated tokens by category\n     System prompt: 5.3k (1%)\n     System tools: 28k (7%)\n     Skills: 3.5k (0.9%)\n     Messages: 244k (61%)\n     Free space: 86.2k (22%)\n(shortened)',
        good: 'Tokens are pieces of words. "244k" means 244 thousand of them.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'Look at the biggest number in the list. "Messages" is your conversation, with everything Claude read in it.',
        ask: 'What fills the desk?',
        options: [
          { t: 'The 46 files from the archive', ok: true, say: 'They are part of the conversation now, and Claude goes through all of it again with every message you send.' },
          { t: 'The skills', say: 'They take 3.5k, less than one percent. That is not the problem.' },
          { t: 'Nothing. There is still free space, so all is well', say: 'There is room left, but Claude still goes through the full part each time. That is why it got slow.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto', clear: true,
        say: 'You start fresh. Your real question was: how many tickets did we have in March? The answer is in `tickets-2026.csv`. Ask it so that Claude leaves the 46 archive files closed this time.',
        screen: '@welcome',
        needs: [
          { label: 'the question', any: [/\bmarch\b/i], missing: 'Say what you want to know: the tickets of one month.' },
          { label: 'the file with the answer', any: [/tickets?-2026|\.csv/i], missing: 'Claude would have to search for it, and might open the archive again. Name the file.' },
          { label: 'that this one file is enough', any: [/\b(only|just|nothing else|no other|alone)\b|\b(don'?t|do not|without|not|no need to|leave)\b.{0,30}\b(other|anything|archive|rest|whole|else|open|read)/i],
            out: '  Read 9 files (ctrl+o to expand)\n● We had 402 tickets in March. I also compared this with older reports from the archive.',
            missing: 'The answer is right, but Claude went back into the archive. Say that it should not read more than this file.' },
        ],
        avoid: [{ any: [/(whole|entire|complete) (archive|folder)(?! (closed|alone))|\b(read|check|open) (all|every|everything)\b/i], say: 'That puts all the old files back on the desk. One file has the answer.' }],
        hint: 'The month, the name of the file, and a few words that keep Claude out of everything else.',
        answer: 'How many tickets did we have in March? Use only tickets-2026.csv.',
        pieces: ['How many tickets did we have in March?', 'Read the whole folder first.', 'Use only', 'tickets-2026.csv.'],
        piecesAnswer: [0, 2, 3],
        reply: '  Read 1 file (ctrl+o to expand)\n● In March we had 402 tickets.',
        good: 'One small file instead of 46, and the same answer.',
      },
    ],
  };

  P['ch07-l02'] = {
    title: 'New job, empty desk',
    takeaway: 'Use `/clear` when you change to another job. Save what you still need first. Your files stay as they are.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['The invoice check is finished for today. Next comes the newsletter, a completely different job, so you will empty the desk.',
          'But tomorrow you need two things from this conversation: what you **decided**, and what is still **open**. Ask Claude for a short summary that you can copy.'],
        needs: [
          { label: 'a short summary', any: [/\b(sum(mary)?( up)?|summar\w*|recap|short|brief(ly)?|list|(one|two|three|four|five|six|ten|\d+) (lines?|points?|sentences?)|note down|write down)\b/i], missing: 'Say what you want to get: a short summary, not the whole story again.' },
          { label: 'what was decided', any: [/\b(decid\w*|decisions?|agreed?( on)?|agreements?|chose)\b/i], missing: 'Without the decisions, you will discuss the same things again tomorrow. Ask for them.' },
          { label: 'what is still open', any: [/\b(open|left|missing|unfinished|unresolved|to[- ]?do|still|remain\w*|pending|not (done|finished))\b/i], missing: 'Ask for the loose ends too, or nobody will remember them.' },
        ],
        hint: 'Ask for something short that you can copy. It should cover the two things in bold above.',
        answer: 'Sum up in five lines what we decided and what is still open.',
        pieces: ['Sum up in five lines', 'every message,', 'what we decided', 'and what is still open.', 'Forget everything.'],
        piecesAnswer: [0, 2, 3],
        avoid: [{ any: [/every message|word for word|forget everything/i], say: 'You only need the result, not every word. And do not let Claude forget anything before you have it.' }],
        reply: '● Decided: invoices under 50 euros need no second check.\n  Decided: Tania signs the rest on Fridays.\n  Open: invoice 2041 has no order number.\n  Open: the supplier must send invoice 2050 again.\n  Next: ask Stan about order 2041.',
        good: 'Copy these lines into your notes. Now you can let go of the rest.',
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'You have your five lines. The newsletter has nothing to do with invoices. Empty the desk, but keep Claude Code open.',
        accept: ['/clear', '/new', '/reset', /^\/(clear|new|reset) \S+/],
        nearly: [
          { match: [/^\/compact/], say: 'That keeps a summary of the invoices on the desk. For the newsletter, you need none of it.' },
          { match: [/^\/(exit|quit)$/], say: 'That works, but you would have to start Claude Code again. There is a command that stays inside.' },
          { match: [/^\/rewind$/], say: 'Careful! That can also take back changes in your files. You only want an empty conversation.' },
          { match: [/newsletter/], say: 'Not yet. All the invoices are still on the desk, and Claude would carry them along.' },
        ],
        hint: 'A slash, and what you do with a table after dinner.',
        answer: '/clear',
        pieces: ['/compact', '/clear', '/rewind'],
        piecesAnswer: [1],
        reply: '@welcome',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Linda saw you do it. She is worried: "You cleared everything? But Claude corrected 12 lines in my invoice list this morning!"',
        ask: 'What is true?',
        options: [
          { t: 'The list still has the 12 corrections. Only the conversation is gone from the desk', ok: true, say: 'And even the conversation is saved: `/resume` opens it again.' },
          { t: 'The 12 corrections are gone, and Claude must do them again', say: 'Files that Claude changed stay changed. The command only empties the conversation.' },
          { t: 'The list is fine, but the conversation is lost forever', say: 'The first half is right. The conversation is saved too, and `/resume` can open it again.' },
        ],
      },
    ],
  };

  P['ch07-l03'] = {
    title: 'Make a long conversation short',
    takeaway: 'In the middle of a job, use `/compact` and say what to keep. Rules that matter belong in a file.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'You are halfway through the yearly report. The conversation is very long by now, with three layouts that you tried. Two of them were rejected. You still need the rest of the afternoon to finish.',
        ask: 'What do you do with this conversation?',
        options: [
          { t: 'Shorten it with `/compact`, then go on', ok: true, say: 'Claude keeps a summary of the job, and the ballast goes. That is right when the same job continues.' },
          { t: 'Empty it with `/clear`', say: 'Then Claude no longer knows how the report should look, and you explain it all again. That is for a new job.' },
          { t: 'Do nothing. Claude shortens it by itself when it is full', say: 'It does, but maybe in the middle of a chapter, and it picks what to keep. You can choose a better moment.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: ['Now shorten it. After `/compact` you can write, on the same line and in your own words, what Claude should keep.',
          'Two things must survive: the **rule for counting tickets** and the **final layout**. The two rejected layouts can go.'],
        accept: [/^\/compact (?=.*\b(count\w*|tickets?)\b)(?=.*\b(final|last|chosen|third|new|agreed|approved|current) (\w+ )?(layout|design|version|one)\b)(?!.*\b(forget|drop|remove|delete|without) (the )?(final|count|rule))(?!.*\bkeep (all|every|both|the (two )?rejected)).*/],
        nearly: [
          { match: [/^\/compact$/], say: 'That works, but then Claude guesses what matters. Write behind it what it must keep.' },
          { match: [/^\/clear/], say: 'That would throw away the counting rule too. You want a shorter conversation, not an empty one.' },
          { match: [/^\/compact .*\b(keep (all|every|both|the (two )?rejected))/], say: 'If you keep all of it, nothing gets shorter. The rejected layouts can go.' },
          { match: [/^\/compact .*\b(count\w*|tickets?)\b/], say: 'The counting rule is safe. Which layout should Claude keep? There were three.' },
          { match: [/^\/compact .*\blayouts?\b/], say: 'Say clearly that you mean the final layout, and do not forget the rule for counting.' },
          { match: [/^\/compact /], say: 'Good start. Now name the two things that must survive.' },
          { match: [/^(keep|compact|please)/], say: 'Without the command in front, this is only a message, and the conversation gets longer, not shorter.' },
        ],
        hint: 'Start with the command. Behind it, write "keep", then the two things in bold.',
        answer: '/compact Keep the rule for counting tickets and the final layout. Drop the rejected layouts.',
        pieces: ['/clear', '/compact', 'Keep the rule for counting tickets', 'Keep all three layouts.', 'and the final layout.'],
        piecesAnswer: [1, 2, 4],
        reply: '  ⎿  Compacted (ctrl+o to see full summary)',
        good: 'The long history is now one summary, and you decided what is in it.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'A careful colleague checks. You asked Claude what it still knows. You remember that the full rule was: "A reopened ticket counts **once**, and spam does not count."',
        screen: '❯ What are we doing, and what did we decide?\n● We are writing the yearly report. We use the third layout: one\n  page per topic, with a chart at the top. For the numbers, a\n  reopened ticket counts once.',
        ask: 'What do you notice?',
        options: [
          { t: 'The part about spam is missing', ok: true, say: 'A summary can lose a detail, and this one would make your numbers too high.' },
          { t: 'All good, the rule is there', say: 'Half of it is. Compare it with the full rule, word by word.' },
          { t: 'The layout is wrong', say: 'You chose the third one, so that is fine. Look at the numbers again.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'You do not want to lose this rule a second time. Give Claude the missing part, and let it write the whole rule into a file, `report-notes.md`.',
        needs: [
          { label: 'the missing part', any: [/\bspam\b/i], missing: 'Claude no longer knows this part. You have to say it: what about spam?' },
          { label: 'the file to write it in', any: [/report-notes|\bnotes? file\b|\bfile\b/i],
            out: '● Understood. Spam does not count.', missing: 'Claude knows it now, but only until the next summary. Tell it to put the rule in the file.' },
          { label: 'that spam does not count', any: [/(\b(not|never)|n'?t)\b.{0,15}\bcount|\b(no|without|exclud\w*|ignor\w*|except|skip\w*|leave out|omit) (the |any |all )?spam\b|\bspam\b.{0,25}\b(excluded|ignored|left out|skipped|zero|out)\b/i], missing: 'Does spam count or not? Say it clearly.' },
        ],
        hint: 'Say what happens with spam, and name the file that must not forget it.',
        answer: 'Spam does not count either. Write our full counting rule in report-notes.md.',
        pieces: ['Spam does not count.', 'Please remember that.', 'Write our full counting rule', 'in report-notes.md.', 'Spam counts twice.'],
        piecesAnswer: [0, 2, 3],
        avoid: [{ any: [/counts? (twice|double)/i], say: 'Look at the rule again: spam is not counted at all.' }],
        reply: '● Write(report-notes.md)\n  ⎿  Wrote 3 lines to report-notes.md\n      1 +Counting rule for the yearly report\n      2 +- A reopened ticket counts once.\n      3 +- Spam does not count.',
        good: 'The conversation may forget. The file does not.',
      },
    ],
  };

  P['ch07-l04'] = {
    title: 'Stop today, go on tomorrow',
    takeaway: 'One goal per session. In the evening, write the state into a file. In the morning, start fresh and read it.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'The yearly report has six chapters and will take you all week. It is Monday morning.',
        ask: 'What is a good goal for this first session?',
        options: [
          { t: 'Chapter 1, ready for Sarah to read', ok: true, say: 'It fits in one sitting, and you know when it is finished.' },
          { t: 'The whole yearly report', say: 'By Wednesday, the conversation would be full of old drafts. Take one piece at a time.' },
          { t: 'Work on it a little and see how far you get', say: 'Then you never know when to stop and start fresh. Choose something you can finish.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'It is 17:30, and you are in the middle of chapter 2. Tomorrow you want to start with an empty desk. Let Claude write down where you are, in the file `report/status.md`. Think: what would a colleague need to take over from you?',
        needs: [
          { label: 'the file', any: [/status(\.md)?\b/i], missing: 'If it stays in the conversation, it is gone tomorrow. Name the file.' },
          { label: 'what is done', any: [/\b(done|finished|complete[d]?|ready|so far|progress|where (we|i) (are|am|stopped|left)|(we|i) did)\b/i], missing: 'Your colleague would do some work twice. Ask Claude to write down what is finished.' },
          { label: 'what comes next', any: [/\b(next|open|left|missing|to[- ]?do|remain\w*|still|not (done|finished))\b/i], missing: 'Now the file looks back, but not forward. What should happen tomorrow?' },
          { label: 'your decisions', any: [/\b(decid\w*|decisions?|agreed|rules?|agreements?)\b/i], missing: 'Today you decided how to count tickets. Without that, tomorrow\'s numbers will not match. Ask for the decisions too.' },
        ],
        hint: 'Name the file, then three things: the past, the future, and what you settled on.',
        answer: 'Write report/status.md: what is done, what is next, and which decisions we made. Half a page at most.',
        pieces: ['Write report/status.md:', 'what is done,', 'the whole conversation,', 'what is next,', 'and which decisions we made.'],
        piecesAnswer: [0, 1, 3, 4],
        avoid: [{ any: [/(whole|entire|full|complete) (conversation|chat|history)/i], say: 'Then tomorrow\'s desk is full again before you begin. Half a page is enough.' }],
        reply: '● Write(report/status.md)\n  ⎿  Wrote 11 lines to report/status.md\n● Done: the numbers for January to June, and the chart.\n  Next: the text for July to December.\n  Decision: a reopened ticket counts once.',
        good: 'Half a page, and anyone could take over.',
      },
      {
        kind: 'command', at: 'shell', cwd: 'yearly-report', clear: true,
        say: 'Tuesday, 9:00. You are in the right folder, and the state of the work is in your file. Start Claude Code so that the desk is **empty**.',
        accept: ['claude', /^claude "?[^-\s"].*(status|report).*$/],
        nearly: [
          { match: [/^claude (--continue|-c|--resume|-r)\b/], say: 'That brings back all of yesterday, with every wrong turn. Your status file has what you need, so start a new conversation.' },
          { match: [/^\/clear$/], say: 'That works inside Claude Code. You are still outside, and a normal start is already empty.' },
          { match: [/^(read|open|cat|type|more) /], say: 'Good idea, but first start Claude Code. Then Claude can read it.' },
        ],
        hint: 'Start it in the simplest way there is. No option needed.',
        answer: 'claude',
        pieces: ['claude', '--continue', '--resume'],
        piecesAnswer: [0],
        reply: ' Claude Code v{{version}}\n {{model}} · Claude Pro',
        good: 'An empty desk. Claude does not know anything about yesterday yet.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'Now one sentence is enough to put Claude back in the picture and get it working.',
        needs: [
          { label: 'the file to read', any: [/status(\.md)?\b/i], missing: 'Claude remembers nothing from yesterday. Where can it read about it?' },
          { label: 'what to do then', any: [/\b(next|go on|carry on|continue|keep going|proceed|resume|start (with|on)|pick up|july)\b/i],
            out: '  Read 1 file (ctrl+o to expand)\n● I have read report/status.md. What would you like me to do?', missing: 'Claude has read it and now waits. Say what it should do with it.' },
        ],
        hint: 'First Claude should read your half page, then work on what comes after.',
        answer: 'Read report/status.md and go on with the next step.',
        pieces: ['Do you remember yesterday?', 'Read report/status.md', 'and go on with the next step.'],
        piecesAnswer: [1, 2],
        avoid: [{ any: [/do you remember/i], say: 'It does not. It is a new conversation. Give Claude the file instead.' }],
        reply: '  Read 1 file (ctrl+o to expand)\n● Chapter 2 has its numbers and the chart. The next step is the\n  text for July to December. I will start with that, and count\n  each reopened ticket once.',
        good: 'Claude knows the state and the rule, and the desk is almost empty.',
      },
    ],
  };

  // ── ch08 Skills: Foundations ────────────────────────────────────────────

  P['ch08-l01'] = {
    title: 'Use the recipe a colleague wrote',
    takeaway: 'A skill is a saved prompt. Start it with a slash and its name, or describe the job, and still read the result.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'Your team could save one prompt as a skill, so that nobody has to type it again.',
        ask: 'Which job is worth it?',
        options: [
          { t: 'The minutes of the Monday meeting, always in the same form', ok: true, say: 'It comes back every week, and it should look the same whoever does it.' },
          { t: 'The speech for Stan\'s 25 years at Kedash', say: 'You need it once. Just write a normal message.' },
          { t: '"What time is it in Tokyo?"', say: 'That is one short question. A skill would be more work than typing it.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: ['Good news: Linda has already made some skills. You typed `/` and see them in the list.',
          'You need **minutes** of today\'s meeting. Your notes are in `notes-monday.txt`. Start the right skill, and tell it on the same line which file to use.'],
        screen: '  /meeting-invite     Writes an invitation to a meeting.\n  /meeting-minutes    Turns rough meeting notes into minutes in\n                      the Kedash format.\n  /menu-translate     Translates the lunch menu into English.\n(shortened)',
        accept: [/^\/meeting-minutes .*notes-monday/],
        nearly: [
          { match: [/^\/meeting-minutes$/], say: 'That is the right skill, but it does not know which notes to use. Add the name of the file behind it.' },
          { match: [/^\/meeting-minutes /], say: 'Right skill. Check the name of the file with your notes.' },
          { match: [/^\/(meeting-invite|menu-translate)/], say: 'Read what that one does. The meeting is over, and you want the minutes.' },
          { match: [/^meeting-minutes/], say: 'Almost. You start a skill with a slash.' },
          { match: [/^notes-monday/], say: 'That is the file. Put the name of the skill in front of it.' },
        ],
        hint: 'The slash and the name of the skill, a space, and then the file.',
        answer: '/meeting-minutes notes-monday.txt',
        pieces: ['/meeting-invite', '/meeting-minutes', 'please', 'notes-monday.txt'],
        piecesAnswer: [1, 3],
        reply: '  Read 2 files (ctrl+o to expand)\n● Decisions\n  - No decisions recorded.\n  To do (who, what, until when)\n  - Linda: prepare the refund list for Tania, by Friday.\n  Still open\n  - Summer party: no decision yet, to be discussed next week.\n  - Phones: Stan says the new headsets arrive Thursday.',
        good: 'Claude read two files: your notes, and Linda\'s recipe.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'Next Monday, Kenji has to do it. He forgot the name of the skill and types: "Please make minutes from notes-monday.txt."',
        ask: 'What can happen?',
        options: [
          { t: 'Claude sees that the skill fits and can use it by itself', ok: true, say: 'Claude knows the description of each skill. If Kenji wants to be sure, he types a slash and picks it from the list.' },
          { t: 'He gets an error, because he forgot the slash', say: 'No error. A sentence without a slash is simply a message to Claude, and Claude knows which skills exist.' },
          { t: 'Nothing. Only Linda can use her skill', say: 'The skill is in the shared folder, so everybody who works in that folder has it.' },
        ],
      },
    ],
  };

  P['ch08-l02'] = {
    title: 'Which text goes where?',
    takeaway: 'Always needed: `CLAUDE.md`. Sometimes needed: a skill, with a description that says what it does and when to use it.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'You are sorting your team\'s instructions. Number one is a single sentence: "Never mention a customer\'s name outside this folder."',
        ask: 'Where does it belong?',
        options: [
          { t: 'In `CLAUDE.md`, which Claude reads in every session', ok: true, say: 'It must hold for every job, so Claude must always have it in front of it.' },
          { t: 'In a skill called `customer-names`', say: 'Claude only opens a skill when it is used. On all other days, this rule would be invisible.' },
        ],
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Number two is three pages long: "How we write the letter about closing days." You need it four times a year.',
        ask: 'Where does it belong?',
        options: [
          { t: 'In `CLAUDE.md`, so that Claude always knows it', say: 'Then three pages lie on the desk every day, also when you write an invoice. You need them four times a year.' },
          { t: 'In a skill', ok: true, say: 'Claude keeps only the name and the short description in mind. It opens the three pages when the letter is needed.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['You made the skill `holiday-letter`, but Claude never uses it by itself. Look at the description. It is all Claude knows about the skill before it opens it.',
          'Tell Claude to write a better description: what does the skill do, and when should it be used? It writes the letter that tells customers on which days Kedash is closed.'],
        screen: '.claude/skills/holiday-letter/SKILL.md\n  1  ---\n  2  name: holiday-letter\n  3  description: Helps with letters.\n  4  ---\n(shortened)',
        needs: [
          { label: 'that the description should change', any: [/descri(ption|be)/i], missing: 'Say which part of the file should change. It is line 3.' },
          { label: 'what the skill does', any: [/\bletters?\b.{0,90}\b(clos\w*|holidays?|open(ing)?)\b|\b(clos\w*|holidays?)\b.{0,60}\bletters?\b|\b(tell\w*|inform\w*) (our |the )?customers\b.{0,60}\b(clos\w*|holidays?)\b/i], missing: 'Many letters leave this office. Say which letter this is about.' },
          { label: 'when to use it', any: [/\b(when(ever)?|if|before|every time|each time|as soon as|use (it|this) (for|to))\b/i],
            out: '● Update(.claude/skills/holiday-letter/SKILL.md)\n      3 -description: Helps with letters.\n      3 +description: Writes a letter about closing days.',
            missing: 'Better. Now Claude knows what it does, but not when it is the right moment. Add a sentence with "when".' },
        ],
        avoid: [{ any: [/\b(all|any|every) (kinds? of )?letters?\b/i], say: 'Then Claude would open it for a complaint too. It is only for the letter about closing days.' }],
        hint: 'Say that you want a new description. Then finish two sentences: "It writes ..." and "Use it when ..."',
        answer: 'Change the description of the skill holiday-letter: It writes the letter that tells customers when Kedash is closed. Use it when somebody asks for a letter about holidays or closing days.',
        pieces: ['Change the description of holiday-letter:', 'It helps with all letters.', 'It writes the letter that tells customers when Kedash is closed.', 'It is very good.', 'Use it when somebody asks about holidays or closing days.'],
        piecesAnswer: [0, 2, 4],
        reply: '● Update(.claude/skills/holiday-letter/SKILL.md)\n  ⎿  Added 1 line, removed 1 line\n      3 -description: Helps with letters.\n      3 +description: Writes the letter that tells customers when Kedash is closed. Use it when somebody asks for a letter about holidays or closing days.',
        good: 'Now Claude can match a request with this skill, without reading the three pages first.',
      },
    ],
  };

  P['ch08-l03'] = {
    title: 'Write a skill for complaints',
    takeaway: 'A folder with the name, a file `SKILL.md` in it, a clear description, and `$ARGUMENTS` for the part that changes.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'You answer complaints every day, and you want a skill called `complaint-reply`. A skill is a text file, but Claude Code only finds it in the right place.',
        ask: 'Where do you save it?',
        options: [
          { t: '`.claude/skills/complaint-reply/SKILL.md`', ok: true, say: 'The folder has the name of the skill, and the file in it is always called `SKILL.md`.' },
          { t: '`.claude/skills/complaint-reply.md`', say: 'Almost, and it is a common mistake. The skill needs its own folder. Claude Code does not find this file.' },
          { t: '`complaint-reply/SKILL.md`', say: 'The folder and the file are right. But Claude Code looks for skills inside `.claude/skills`.' },
        ],
      },
      {
        kind: 'choice', at: 'claude',
        say: 'The first version works well, but only for one customer. Look at line 5.',
        screen: '.claude/skills/complaint-reply/SKILL.md\n  1  ---\n  2  name: complaint-reply\n  3  description: Writes a polite answer to a complaint.\n     Use when a customer complains about an order.\n  4  ---\n  5  Look up order 5512 in orders.txt and answer the customer.',
        ask: 'How do you make it work for every order?',
        options: [
          { t: 'Write `$ARGUMENTS` in place of `5512`', ok: true, say: 'This word is a gap in the recipe. What you type after the name of the skill goes into it.' },
          { t: 'Write `all orders` in place of `5512`', say: 'Then Claude answers every customer on the list each time, also those who did not complain.' },
          { t: 'Make a new skill for each order', say: 'By Friday you would have forty recipes for the same dish. Leave a gap in this one.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['The gap is in. Now add rules that a colleague would never guess. Two weeks ago somebody promised a delivery date that nobody could keep, and Sarah found the answers far too long: 80 words are enough.',
          'Tell Claude which two rules to add to the skill.'],
        needs: [
          { label: 'the rule about dates', any: [/\b(no|not|n'?t|never|without|avoid)\b.{0,50}\b(dates?|days?|when|promis\w*)\b|\bpromis\w*\b.{0,30}\b(nothing|no|never)\b/i], missing: 'The next answer could promise a date again. Write the rule about that.' },
          { label: 'the rule about length', any: [/\b(80|eighty)\b/i], missing: 'Sarah gave you a number. "Short" means something different to everybody.' },
          { label: 'that it goes into the skill', any: [/\b(skills?|rules?|complaint-reply|recipe)\b/i], missing: 'Say where the rules should go. Otherwise they only count for this conversation.' },
        ],
        avoid: [{ any: [/(?<!\b(no|not|never|n't|than|go) )(at least|minimum|more than|longer than|over) (80|eighty)/i], say: 'The other way round: 80 words is the most, not the least.' }],
        hint: 'Name the skill, then say what an answer must never contain and how many words it may have.',
        answer: 'Add two rules to the skill complaint-reply: at most 80 words, and never promise a date.',
        pieces: ['Add two rules to the skill complaint-reply:', 'be nice,', 'at most 80 words,', 'at least 80 words,', 'and never promise a date.'],
        piecesAnswer: [0, 2, 4],
        reply: '● Update(.claude/skills/complaint-reply/SKILL.md)\n  ⎿  Added 2 lines\n      5  Look up order $ARGUMENTS in orders.txt and answer the customer.\n      6 +- At most 80 words.\n      7 +- Never promise a date.',
        good: 'Two short lines, and nobody has to remember them any more.',
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Try it with a real case. Mr. Weber complains: his headset arrived broken. His order number is 6120.',
        accept: [/^\/complaint-reply (order )?(no\.? ?|number |#)?6120\b/],
        nearly: [
          { match: [/^\/complaint-reply$/], say: 'The gap stays empty. Tell the skill which order it is about.' },
          { match: [/^\/complaint-reply .*(arguments)/], say: '`$ARGUMENTS` stands in the file. Here you type what goes into the gap.' },
          { match: [/^\/complaint-reply /], say: 'Right skill. The file looks things up by order number, so give it the number of Mr. Weber\'s order.' },
          { match: [/^complaint-reply/], say: 'Almost. You start a skill with a slash.' },
          { match: [/6120/], say: 'The number is right. Put a slash and the name of your new skill in front of it.' },
        ],
        hint: 'A slash, the name of the skill, a space, and what belongs in the gap.',
        answer: '/complaint-reply 6120',
        pieces: ['/complaint-reply', '$ARGUMENTS', '6120', '5512'],
        piecesAnswer: [0, 2],
        reply: '● Dear Mr. Weber,\n\n  I\'m very sorry that your headset from order 6120 arrived broken.\n  I have noted that you would like a new one. We will look into\n  your replacement and contact you about the next steps.\n\n  Kind regards',
        good: 'Short, polite, and no date. Read it once more before you send it, as always.',
      },
    ],
  };

  P['ch08-l04'] = {
    title: 'A copy, every single time',
    takeaway: 'A skill is used when it fits. A hook runs every time. Tell Claude the moment and the action, then check the settings.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'You have three wishes. Only one of them needs a hook, because it must happen **every time** and needs no thinking.',
        ask: 'Which one?',
        options: [
          { t: 'Copy the report folder each time Claude has finished', ok: true, say: 'Always the same action at the same moment. The computer can do that alone, and it never forgets.' },
          { t: 'Check whether a letter sounds friendly', say: 'That takes judgement. Ask Claude, or write a skill.' },
          { t: 'Summarise the customer feedback on Fridays', say: 'That is a recipe with several steps. A skill is the right place.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'manual',
        say: 'Marcus from IT gives you a tiny program that copies the report folder. It is called `make-copy`. You do not have to write the hook yourself. Tell Claude **when** something should happen and **what**, and that it is a hook for **this folder** only.',
        needs: [
          { label: 'that you want a hook', any: [/\bhooks?\b/i], out: '● Sure, I will run make-copy when I am finished.', missing: 'That sounds nice, but it is only a promise, and Claude can forget it. Use the word for the automatic kind.' },
          { label: 'the moment', any: [/\b(finish\w*|done|stop\w*|complete\w*|end(s|ed)?|after (each|every)|ready)\b/i], missing: 'When should it run? Name the moment.' },
          { label: 'what should run', any: [/make-?copy/i], missing: 'Say which program should run. Marcus told you its name.' },
          { label: 'for this folder only', any: [/\b(this|the|our) (folder|project)\b|\bproject('s)? settings\b|\b(only )?here\b|\.claude\/settings/i], missing: 'Should it run in all your folders, or only in this one? Say so.' },
        ],
        avoid: [
          { any: [/\b(all|every) (my |of my )?(folders?|projects?)\b/i], say: 'Your other folders have no report in them. Keep it to this one.' },
          { any: [/if you remember|when(ever)? you start/i], say: 'A hook does not need to remember, and it should run after the work, not before it. Take out what does not fit.' },
        ],
        hint: 'Use the word "hook", then: this folder, the moment when Claude is ready, and the name of the program from Marcus.',
        answer: 'Add a hook for this folder: every time you finish an answer, run make-copy.',
        pieces: ['Add a hook for this folder:', 'If you remember,', 'every time you finish an answer,', 'when you start,', 'run make-copy.'],
        piecesAnswer: [0, 2, 4],
      },
      {
        kind: 'choice', at: 'claude', menu: true, mode: 'manual',
        say: 'Claude shows you the settings file before it writes it. You do not need to understand every bracket. Read the two lines that matter: the moment and the action. The moment you want is called `Stop`, because Claude has stopped working.',
        screen: '● Write(.claude/settings.json)\n---\n Create file\n .claude/settings.json\n   {\n     "hooks": {\n       "SessionStart": [\n         {\n           "hooks": [\n             { "type": "command", "command": "make-copy" }\n           ]\n         }\n       ]\n     }\n   }\n---',
        ask: 'Do you want to create settings.json?',
        options: [
          { t: 'Yes', say: 'Look at the moment: `SessionStart`. The copy would be made when you open Claude Code, before any work is done.' },
          { t: 'Yes, and allow Claude to edit files in this project\'s .claude folder for this session', say: 'That says yes to this file and to the next ones without a question. And the moment in this one is wrong: `SessionStart`.' },
          { t: 'No', ok: true, say: '`SessionStart` is the wrong end of the day. The action is right, but it would run before the work instead of after it.' },
        ],
        reply: '❯ Wrong moment. It must run each time you finish: Stop, not SessionStart.\n● Write(.claude/settings.json)\n     "Stop": [ … "command": "make-copy" … ]\n● The hook now runs each time I finish an answer.\n(shortened)',
      },
      {
        kind: 'command', at: 'claude', mode: 'manual',
        say: 'You said yes to the corrected file. Do not just trust the message. Let Claude Code itself show you which hooks are switched on in this folder.',
        accept: ['/hooks'],
        nearly: [
          { match: [/^\/hook$/], say: 'Very close. There can be more than one, so the command has an s at the end.' },
          { match: [/^hooks?$/, /^(show|list|which) /], say: 'Asking Claude also gives an answer. But the command shows what is really switched on. Start with a slash.' },
          { match: [/^\/(skills|permissions|config|status)$/], say: 'That shows something else. You want the list of hooks.' },
        ],
        hint: 'A slash, and the word for these automatic actions, in the plural.',
        answer: '/hooks',
        pieces: ['/skills', '/hooks', 'hooks'],
        piecesAnswer: [1],
        reply: '---\n  Hooks\n  1 hook on 1 event\n  This menu is read-only. To add or change a hook, edit\n  settings.json or ask Claude.\n\n    Stop  right before Claude concludes its response\n  ❯ [Project] make-copy   command\n---',
        good: 'One hook, at the right moment, only in this project. From now on it runs without you.',
      },
    ],
  };

  // ── ch09 Skills: Methodology ────────────────────────────────────────────

  P['ch09-l01'] = {
    title: 'Do it by hand first',
    takeaway: 'Do the job with Claude a few times, on real cases. What you correct every time becomes a rule in the skill.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'Every Friday, Sarah gets a summary of the customer feedback. Kenji wants to give this job to Claude. He has never tried it, but he says: "I will write a skill right now, then it is done."',
        ask: 'What do you advise?',
        options: [
          { t: 'First do it with Claude in a normal conversation, with real feedback', ok: true, say: 'Then he sees what really goes wrong. Today he could only guess.' },
          { t: 'Write the skill now, but make it very long and detailed', say: 'Long guesses are still guesses. Real feedback will surprise him.' },
          { t: 'Try it with three invented feedback letters', say: 'Invented letters are tidy. Real ones have typing errors, anger and missing facts, and that is what the skill must handle.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'You help Kenji with a first real week. Sarah looks at the result: "Please put the **complaints first**, and tell me **how many customers** had each one." Correct Claude.',
        screen: '❯ Summarise feedback-week-40.txt for Sarah.\n● Customers praised our friendly phone support and the great\n  packaging. Some customers mentioned late delivery, and the\n  invoice was hard to read.',
        needs: [
          { label: 'what comes first', any: [/\b(complaints?|problems?|negative|criticism|bad)\b.{0,50}\b(first|top|start|beginning|before|begin)\b|\b(first|start|begin|top)\b.{0,40}\b(complaints?|problems?|negative|criticism|bad)\b/i], missing: 'Sarah wants another order. Say what should come first.' },
          { label: 'the numbers', any: [/\b(how many|number|numbers|count|how often|amount)\b/i],
            out: '● Some customers complained about late delivery. The invoice was\n  hard to read. Customers praised the phone support.', missing: '"Some customers" can be two or two hundred. Ask for the number.' },
        ],
        avoid: [
          { any: [/\b(praise|positive|good things)\b.{0,20}\b(first|top)\b/i], say: 'That is what it looks like now. Sarah wants to see the problems first.' },
          { any: [/\b(leave out|without|no|remove) (the )?numbers?\b/i], say: 'Sarah asked for the numbers. Leave them in.' },
        ],
        hint: 'Sarah said two things. Give both of them to Claude.',
        answer: 'Put the complaints first, and say how many customers had each complaint.',
        pieces: ['Put the complaints first,', 'Do it better,', 'and say how many customers had each complaint.', 'and leave out the numbers.'],
        piecesAnswer: [0, 2],
        reply: '● Complaints\n  - Late delivery: 2 customers\n  - Invoice hard to read: 1 customer\n  Praise\n  - Friendly phone support\n  - Great packaging',
        good: 'Remember this correction. If you need it again next week, it is a pattern.',
      },
      {
        kind: 'choice', at: 'claude', clear: true,
        say: 'Three Fridays later, these are all your corrections.',
        screen: 'Week 40   complaints first · number of customers\nWeek 41   complaints first · number of customers · Mr. Weber is\n          written with one b\nWeek 42   complaints first · number of customers',
        ask: 'What belongs in the skill?',
        options: [
          { t: 'Complaints first, with the number of customers', ok: true, say: 'It came back every time, so Claude will not do it without being told. That is a rule.' },
          { t: 'All corrections, to be safe', say: 'The name of Mr. Weber was a slip in one week. A recipe full of slips gets long, and the real rules drown.' },
          { t: 'Nothing. After three weeks Claude has learned it', say: 'Look at week 42: you still had to say it. Do not wait for Claude to remember it.' },
        ],
      },
    ],
  };

  P['ch09-l02'] = {
    title: 'Notes that will become a recipe',
    takeaway: 'Right after the job, write down the first message, your corrections and what Claude needed. Precise beats long.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['The summary for week 41 is done, and Sarah likes it. It is Friday, 16:55. On Monday you will have forgotten how you got there.',
          'Let Claude write notes into `notes/feedback.md` before you leave. You want to know: how you **asked** at first, what you had to **correct**, and what Claude **needed** from you.'],
        needs: [
          { label: 'the file', any: [/feedback\.md|notes\/|notes? file|\bin(to)? (the |a |our )?(file|notes)\b/i], missing: 'Say where the notes should go. In the conversation, nobody finds them on Monday.' },
          { label: 'your first message', any: [/\b(first|opening|original|initial) (message|prompt|question|request|instruction)\b|\bhow (i|we) (asked|started|began)\b|\bwhat (i|we) (asked|typed|wrote|said)\b|\b(message|prompt)\b/i], missing: 'The message that worked is the heart of the recipe. Ask for it.' },
          { label: 'the corrections', any: [/\bcorrect\w*|\bwhat (was|went) wrong\b|\bfix(ed|es)?\b|\bmistakes?\b|\bchanged\b/i], missing: 'What did you have to repair? Those points become the rules later.' },
          { label: 'what Claude needed', any: [/\b(need(s|ed)?|inputs?|required?|information|which files?|what you (used|had to know))\b/i], missing: 'Claude needed something from you, for example which week. Ask for that as well.' },
        ],
        hint: 'Name the file, then ask for the three things in bold.',
        answer: 'Write notes in notes/feedback.md: my first message, what I had to correct, and what you needed from me. Keep it short.',
        pieces: ['Write notes in notes/feedback.md:', 'my first message,', 'our whole conversation,', 'what I had to correct,', 'and what you needed from me.'],
        piecesAnswer: [0, 1, 3, 4],
        avoid: [{ any: [/(whole|entire|full|complete) (conversation|chat|session)|everything we (said|wrote)/i], say: 'Nobody reads forty pages again. You need three things out of it.' }],
        reply: '● Write(notes/feedback.md)\n  ⎿  Wrote 8 lines to notes/feedback.md\n● First message: "Summarise feedback-week-41.txt for Sarah."\n  Corrections: complaints first, add the number of customers.\n  Needed: the number of the week.',
        good: 'Two minutes of work, and you still know it in January.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['One more thing went wrong today: a customer, Mrs. Novak, had sent two letters, and Claude counted her twice. You said "count customers, not letters", and then it was right.',
          'Have this added to `notes/feedback.md`, so exactly that you can use it in a month.'],
        needs: [
          { label: 'the file', any: [/feedback\.md|\bnotes?\b/i], missing: 'Say where it should be written.' },
          { label: 'what went wrong', any: [/\b(twice|double|two times|2 times|two letters)\b/i], missing: 'In a month you will not know what was wrong. Say it exactly.' },
          { label: 'what solved it', any: [/count\w* (the |each |every |only )?(customers?|people|persons?)|customers?,? (and )?not (the )?letters|(each|every) customer (only )?once/i], missing: 'Write down the sentence that repaired it. It will become a rule in the skill.' },
        ],
        avoid: [{ any: [/(went|was) (fine|ok|okay|good) in the end/i], say: 'Good to hear, but it teaches nobody anything. Say what was wrong and what helped.' }],
        hint: 'Name the file. Then two facts: the mistake that Claude made, and the words with which you corrected it.',
        answer: 'Add to notes/feedback.md: Claude counted Mrs. Novak twice. I said: count customers, not letters. That solved it.',
        pieces: ['Add to notes/feedback.md:', 'Claude counted Mrs. Novak twice.', 'It went fine in the end.', 'I said: count customers, not letters.'],
        piecesAnswer: [0, 1, 3],
        reply: '● Update(notes/feedback.md)\n  ⎿  Added 2 lines\n      9 +- Went wrong: Mrs. Novak was counted twice.\n     10 +  Fix: "Count customers, not letters."',
        good: 'What went wrong, and the exact sentence that repaired it. You can put it straight into the skill.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'You have notes from three weeks now. In the skill, some things are fixed, and one thing must be a gap that you fill in each time. Compare the first messages.',
        screen: 'Week 40   Summarise feedback-week-40.txt for Sarah.\nWeek 41   Summarise feedback-week-41.txt for Sarah.\nWeek 42   Summarise feedback-week-42.txt for Sarah.',
        ask: 'What is the gap?',
        options: [
          { t: 'The number of the week', ok: true, say: 'It is the only thing that is different each time. All the rest can stand in the skill.' },
          { t: 'The reader, Sarah', say: 'She is the same every week, so the skill can simply say it.' },
          { t: 'There is none, the three messages are the same', say: 'Almost the same. Compare the names of the files.' },
        ],
      },
    ],
  };

  P['ch09-l03'] = {
    title: 'Turn three weeks of notes into a skill',
    takeaway: 'Your corrections become rules. Compare the draft with your notes, then test it on a case it has never seen.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'You have done the job three times, and these are your notes. Now let Claude write the skill. Call it `feedback-summary`. Point Claude to your notes, and say what should happen with your corrections.',
        screen: 'notes/feedback.md\n  First message: "Summarise feedback-week-NN.txt for Sarah."\n  Corrected every time:\n  - complaints first\n  - the number of customers for each complaint\n  - count customers, not letters\n  Changes every week: the number of the week',
        needs: [
          { label: 'that you want a skill, and its name', any: [/feedback-summary/i], missing: 'Say what Claude should make, and give it the name.' },
          { label: 'the notes as the source', any: [/\bnotes?\b|notes\/feedback/i], out: '● Write(.claude/skills/feedback-summary/SKILL.md)\n● The skill writes a friendly summary with an introduction, a\n  table and three recommendations.', missing: 'Claude made something up, because it did not know about your three weeks. Point it to your notes.' },
          { label: 'the corrections as rules', any: [/\b(correct\w*|rules?)\b/i], missing: 'Your corrections are the most valuable part. Say that they must become rules in the skill.' },
        ],
        hint: 'The name of the skill, the file with your notes, and what your corrections should turn into.',
        answer: 'Make a skill called feedback-summary from notes/feedback.md. Turn my corrections into fixed rules.',
        pieces: ['Make a skill called feedback-summary', 'from notes/feedback.md.', 'Use your imagination.', 'Turn my corrections into fixed rules.'],
        piecesAnswer: [0, 1, 3],
        avoid: [{ any: [/imagination|be creative/i], say: 'You worked three weeks so that nobody has to imagine anything. Use the notes.' }],
        reply: '● Write(.claude/skills/feedback-summary/SKILL.md)\n  ⎿  Wrote 8 lines to .claude/skills/feedback-summary/SKILL.md',
        good: 'Now read it. You know the job better than Claude does.',
      },
      {
        kind: 'choice', at: 'claude', clear: true,
        say: 'Compare the draft with your notes: complaints first, the number of customers for each complaint, count customers and not letters.',
        screen: '.claude/skills/feedback-summary/SKILL.md\n  1  ---\n  2  name: feedback-summary\n  3  description: Summarises a week of customer feedback for Sarah.\n     Use when somebody asks for the weekly feedback summary.\n  4  ---\n  5  Read feedback-week-$ARGUMENTS.txt and summarise it for Sarah.\n  6  - Complaints come first, praise after that.\n  7  - Give the number for each complaint.',
        ask: 'What is missing?',
        options: [
          { t: 'The rule to count customers, not letters', ok: true, say: 'Line 7 only says "the number". Mrs. Novak writes twice, and she would count as two again.' },
          { t: 'The number of the week', say: 'It is there: `$ARGUMENTS` in line 5 is the gap for it.' },
          { t: 'A sentence that says "do your best"', say: 'That does not tell Claude anything. Look for a correction from your notes.' },
        ],
        reply: '❯ In line 7: count customers, not letters.\n● Update(.claude/skills/feedback-summary/SKILL.md)\n  ⎿  Added 1 line, removed 1 line\n      7 -- Give the number for each complaint.\n      7 +- Give the number of customers for each complaint, not letters.',
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Now test the skill. The folder has the feedback of weeks 40, 41, 42 and 43. Your notes come from the first three. Choose the week that really shows if the skill works alone.',
        accept: [/^\/feedback-summary (week[- ]?)?43$/],
        nearly: [
          { match: [/^\/feedback-summary (week[- ]?)?4[0-2]$/], say: 'You already corrected that week by hand. A new week is the honest test.' },
          { match: [/^\/feedback-summary$/], say: 'The gap stays empty. Add the number of a week.' },
          { match: [/^\/feedback-summary .*43/], say: 'Only the number. The rest of the file name is already in the skill.' },
          { match: [/^\/feedback-summary /], say: 'Right skill. Which week has it never seen?' },
          { match: [/^feedback-summary/], say: 'Almost. You start a skill with a slash.' },
        ],
        hint: 'A slash, the name of the skill, a space, and the week that is not in your notes.',
        answer: '/feedback-summary 43',
        pieces: ['/feedback-summary', '41', '42', '43'],
        piecesAnswer: [0, 3],
        reply: '● Feedback summary, week 43\n  Complaints\n  - Late delivery: 2 customers (Mrs. Novak, Mr. Weber)\n  - Invoice hard to read: 1 customer\n  Praise\n  - Friendly phone support\n  - Great packaging',
        good: 'Right at the first try, on a week it did not know. Test it once or twice more, then share it.',
      },
    ],
  };

  P['ch09-l04'] = {
    title: 'The skill made a mistake. Good!',
    takeaway: 'Repair the skill, not just the result. Test it again, and write down what you changed and why.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'The skill `feedback-summary` always reports on delivery, invoices and refunds. This week there were no refunds, and the part was simply not there. Sarah calls: "Did you forget the refunds?"',
        ask: 'What do you do?',
        options: [
          { t: 'Add a rule to the skill, so that it does not happen again', ok: true, say: 'One line in the skill repairs all the weeks that are still to come.' },
          { t: 'Type "Refunds: none" into this summary', say: 'Sarah is happy today. In the next week without refunds, she calls again.' },
          { t: 'Go back to doing it by hand', say: 'The skill is good and has one gap. Close the gap.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'Tell Claude which rule to add to `feedback-summary`. Think about what Sarah should see in a week without refunds.',
        needs: [
          { label: 'which skill', any: [/feedback-summary|\b(the|this|our|my) skill\b/i], missing: 'Say where the rule should go. Otherwise Claude only repairs this one summary.' },
          { label: 'that the part must always be there', any: [/\b(always|every|each|all|never (leave|skip|omit|drop)|even (if|when)|keep|don'?t (leave|skip|omit|drop))\b/i], missing: 'Say that the part must be there every week.' },
          { label: 'what it says when there is nothing', any: [/\b(none|no refunds|nothing|zero|empty|"?0"?)\b/i],
            out: '  Refunds\n\n  Praise\n  - Friendly phone support', missing: 'Now there is a heading with nothing below it, and Sarah still wonders. What should stand there?' },
        ],
        hint: 'Name the skill. Say how often the parts should appear, and which words stand there in a week like this one.',
        answer: 'In the skill feedback-summary, add a rule: always show all parts. If there is nothing to report, write "None this week".',
        pieces: ['In the skill feedback-summary, add a rule:', 'always show all parts.', 'Leave out empty parts.', 'If there is nothing to report,', 'write "None this week".'],
        piecesAnswer: [0, 1, 3, 4],
        avoid: [{ any: [/\b(leave out|skip|remove|hide) (the )?empty/i], say: 'That is exactly what happened this week, and Sarah thought it was forgotten.' }],
        reply: '● Update(.claude/skills/feedback-summary/SKILL.md)\n  ⎿  Added 1 line\n      8 +- Always show all parts. If there is nothing to report, write "None this week".',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'The new rule is in the skill.',
        ask: 'How do you find out if it works?',
        options: [
          { t: 'Run the skill again on the week without refunds', ok: true, say: 'The same case that went wrong is the best test. Now it should say "None this week".' },
          { t: 'Run it on a week with many refunds', say: 'That worked before the change too. It does not show you whether the gap is closed.' },
          { t: 'Ask Claude if the rule is good', say: 'It will probably say yes. A real run shows you more than an opinion.' },
        ],
        reply: '❯ /feedback-summary 43\n● Feedback summary, week 43\n  Delivery: late, 2 customers\n  Invoices: hard to read, 1 customer\n  Refunds: None this week\n(shortened)',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'It works. In half a year, somebody will look at this rule and ask: "Why is that in here?" Let Claude write an entry in `learnings.md`, the file beside the skill: what the **problem** was, how you **fixed** it, and how you **checked** it.',
        needs: [
          { label: 'the file', any: [/learnings?(\.md)?/i], missing: 'Name the file for such entries.' },
          { label: 'the problem', any: [/\b(refunds?|problem|missing|forgot\w*|left out)\b/i], missing: 'Without the problem, nobody understands the rule. Say what went wrong.' },
          { label: 'the fix', any: [/\b(fix(ed)?|rule|always|none this week|solution|solved|changed?|now shows?)\b/i], missing: 'Say what you changed in the skill.' },
          { label: 'how you checked it', any: [/\b(check\w*|test\w*|ran|run|verif\w*|tried|week 43)\b/i], missing: 'Did it work? Say how you know.' },
        ],
        hint: 'The name of the file, then the three words in bold, each with a few words of your own.',
        answer: 'Add an entry to learnings.md. Problem: the refunds part was missing. Fix: always show it, with "None this week". Checked: ran it again on week 43.',
        pieces: ['Add an entry to learnings.md.', 'Problem: the refunds part was missing.', 'It was all Kenji\'s fault.', 'Fix: always show it, with "None this week".', 'Checked: ran it again on week 43.'],
        piecesAnswer: [0, 1, 3, 4],
        avoid: [{ any: [/\bfault\b|\bblame\b/i], say: 'The file is about the skill, not about people. Leave that out.' }],
        reply: '● Update(.claude/skills/feedback-summary/learnings.md)\n  ⎿  Added 4 lines\n      1 +# Learnings: feedback-summary\n      2 +Problem: the refunds part was missing in a week without refunds.\n      3 +Fix: always show it, with "None this week".\n      4 +Checked: ran it again on week 43.',
        good: 'The next person will not delete your rule by accident.',
      },
    ],
  };

  // ── ch10 Choosing Your Model ────────────────────────────────────────────

  const PICK = {
    opus: `${F.opus.name}   For complex work and everyday tasks`,
    fable: `${F.fable.name}   For your toughest challenges`,
    sonnet: `${F.sonnet.name}   Most efficient for simpler tasks`,
    haiku: `${F.haiku.name}   Fastest for quick answers`,
  };

  P['ch10-l01'] = {
    title: 'Which engine is running?',
    takeaway: 'Claude Code starts with a strong model. Look with `/model`, and pick a smaller one when the job is easy.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Priya stops at your desk: "Which model are you using right now?" You have never thought about it. Open the list where you can see the model and also change it.',
        accept: ['/model'],
        nearly: [
          { match: [/^\/status$/], say: 'That shows your model too, but you cannot change it there. Open the list of models.' },
          { match: [/^\/models$/], say: 'Very close. The command has no s at the end.' },
          { match: [/^\/model \S+/], say: 'That switches at once. First look at the list.' },
          { match: [/^(model|which model|what model)/], say: 'Good question, but the command shows you the full list. Start with a slash.' },
        ],
        hint: 'A slash, and the word that Priya used for the engine.',
        answer: '/model',
        pieces: ['/model', 'model', '/usage', '/exit'],
        piecesAnswer: [0],
        reply: `---\n  Select model\n  Your pick is the default for new sessions.\n\n    1.  Default (recommended)  ${F[F.defaultModelKey].name} ✔\n    2.  ${F.opus.name}\n    3.  ${F.fable.name}\n    4.  ${F.sonnet.name}\n    5.  ${F.haiku.name}\n---\n(shortened)`,
        good: `You are on "Default", and that is ${F[F.defaultModelKey].name}, a strong model for difficult work.`,
      },
      {
        kind: 'choice', at: 'claude', menu: true, mode: 'auto',
        say: 'Your next job: correct the spelling in Friday\'s lunch menu. Twelve lines, nothing to think about. Priya says: "You do not need a lorry to carry a letter." Pick the smallest model that can do it.',
        ask: 'Select model (shortened)',
        options: [
          { t: PICK.opus, say: `It would do it well. But each word costs about ${F.ratio.opusToHaiku} times as much as with the smallest model, for the same corrected menu.` },
          { t: PICK.fable, say: 'That is the largest one, for the hardest work. Here it is the lorry for the letter.' },
          { t: PICK.sonnet, say: `A good middle choice for many jobs. For twelve lines of spelling, there is one that costs about ${F.ratio.sonnetToHaiku} times less.` },
          { t: PICK.haiku, ok: true, say: 'Small, fast and cheap, and spelling is no problem for it. In the real list, the s key picks it for this session only.' },
        ],
        reply: `  ⎿  Set model to ${F.haiku.name} for this session only`,
      },
      {
        kind: 'choice', at: 'claude',
        say: `Stan has listened. "I will always take ${F.fable.name}. It is the best, so I can never go wrong."`,
        ask: 'What do you tell him?',
        options: [
          { t: 'For easy jobs he waits longer and pays more, and gets the same result', ok: true, say: `It costs twice as much as ${F.opus.name}. Keep it for the few jobs that are really hard.` },
          { t: 'He is right, the best model is always the best choice', say: 'The best one for hard work, yes. A lunch menu does not get better than "without mistakes".' },
          { t: 'He should always take the cheapest one', say: 'That goes wrong at the other end. A contract that needs careful thought can cost him a day of repairs.' },
        ],
      },
    ],
  };

  P['ch10-l02'] = {
    title: 'Two dials: model and effort',
    takeaway: '`/model` changes who does the work. `/effort` changes how long Claude thinks. Both stay set for next time.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: `You will turn forty product notes into short standard letters. The way is clear, but the letters should read well. Priya: "Take the middle model. It costs half as much as Opus." From small to large, the names are Haiku, Sonnet, Opus, Fable. Switch in one line.`,
        accept: ['/model sonnet', `/model ${F.sonnet.id}`],
        nearly: [
          { match: [/^\/model$/], say: 'That opens the list, and you could pick it there. It is quicker in one line: put the name behind the command.' },
          { match: [/^\/model haiku/], say: 'That is the smallest one. Priya said the middle one, because the letters should read well.' },
          { match: [/^\/model (opus|fable|best|default)/], say: 'That is a large one. Priya said the middle one.' },
          { match: [/^\/sonnet/, /^(switch|use|take|change|model|sonnet)\b/], say: 'Right idea. You need the command for the model, with a slash, and then the name.' },
        ],
        hint: 'The slash command that has to do with models, a space, and the name of the one in the middle.',
        answer: '/model sonnet',
        pieces: ['/model', 'haiku', 'sonnet', 'opus', 'middle'],
        piecesAnswer: [0, 2],
        reply: `  ⎿  Set model to ${F.sonnet.name} and saved as your default for new sessions`,
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'Read the reply once more. Tomorrow morning you start Claude Code again, for a complicated contract.',
        ask: 'Which model do you get?',
        options: [
          { t: `${F.sonnet.name}, until you change it again`, ok: true, say: 'It says "saved as your default for new sessions". Think of it like a car seat: it stays where the last driver put it.' },
          { t: `${F[F.defaultModelKey].name}, because each day starts fresh`, say: 'The conversation starts fresh, but this setting is saved. Look at the end of the reply.' },
          { t: 'Claude picks one that fits the contract', say: 'It does not choose for you. It takes the one that is saved.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: `Letter 31 is tricky: two product notes contradict each other. You want the same model, but it should think harder. That is the second dial, called "effort". The levels are low, medium, high, xhigh and max, and you are on ${F.defaultEffort}. Go **one** level up.`,
        accept: ['/effort high'],
        nearly: [
          { match: [/^\/effort$/], say: 'That opens a slider, and you could move it there. Try it in one line: put the level behind the command.' },
          { match: [/^\/effort (xhigh|max|ultracode)/], say: 'That works, but it is a big jump: slower and more expensive. Try one level up first.' },
          { match: [/^\/effort (low|medium)/], say: 'That does not make Claude think harder than now. You want to go up.' },
          { match: [/^\/model/], say: 'That changes the model. You want to keep it, and only turn the other dial.' },
          { match: [/^\/fast/], say: 'That is about speed, not about thinking harder.' },
          { match: [/^(effort|high|think)/], say: 'You are close. It is a command, so start with a slash.' },
        ],
        hint: 'A slash and the name of the dial, a space, and the level that comes after "medium".',
        answer: '/effort high',
        pieces: ['/model', '/effort', 'low', 'high', 'max'],
        piecesAnswer: [1, 3],
        reply: '  ⎿  Set effort level to high (saved as your default for new sessions)',
        good: 'The same colleague, but with more time to think. Turn it back when the tricky letter is done.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Kenji has found one more command: `/fast`. "Fast mode! Let us switch it on, then we save money."',
        ask: 'Is he right?',
        options: [
          { t: 'No. The answers come faster, but each one costs more', ok: true, say: `You pay for speed. It only exists for ${F.fastModeModels}, and it helps when somebody is waiting next to you.` },
          { t: 'Yes. Less time means less money', say: 'It sounds logical, but it is like a taxi and a bus: faster, and more expensive.' },
          { t: 'Yes, because it uses a smaller model', say: 'The model stays large. If you want a small one, use `/model`.' },
        ],
      },
    ],
  };

  P['ch10-l03'] = {
    title: 'Where does the money go?',
    takeaway: 'Ask questions about one text in one sitting, look at `/usage`, and give large simple jobs to the small model.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: `Diana has six questions about one contract of 80 pages. Claude keeps a text ready for a while after it has read it, and reading it again then costs only a small part of the price. With a Claude subscription, "a while" is ${F.cache.subscriptionTtl} after your last message.`,
        ask: 'How does she ask her questions?',
        options: [
          { t: 'One after the other, in one sitting', ok: true, say: 'The contract is read at full price once. For the other questions, Claude has it ready.' },
          { t: 'One every two hours, to spread the cost over the day', say: 'After each long break, the text is no longer ready. She pays the full price for 80 pages six times.' },
          { t: 'Each question in a new conversation, to keep it tidy', say: 'A new conversation knows nothing about the contract. Claude has to open and read the 80 pages again each time.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Diana has asked all six questions in twenty minutes. Kenji does not believe that this saves anything. Show him the numbers: how much has this session **used**?',
        accept: ['/usage', '/cost', '/stats'],
        nearly: [
          { match: [/^\/context/], say: 'That shows what is on the desk now. Kenji wants to know how much was used.' },
          { match: [/^\/(bill|price|money|costs|tokens|used)$/], say: 'Good guess, but that command does not exist. Look at the bold word in the text above and make a noun from it.' },
          { match: [/^(usage|cost|how much)/], say: 'Claude itself does not have the exact numbers. Use the command, with a slash.' },
          { match: [/^\/model/], say: 'That shows which model you have, not what it has used.' },
        ],
        hint: 'A slash and the noun that belongs to "used". The word for what something costs works too.',
        answer: '/usage',
        pieces: ['/usage', '/context', '/money'],
        piecesAnswer: [0],
        reply: '  Session\n  Prompt cache (main):\n  7 requests · 86% of input tokens from cache · no misses\n(shortened)',
        good: '"Cache" is the text that Claude keeps ready. 86 percent came from there, at a small part of the price.',
      },
      {
        kind: 'choice', at: 'claude',
        say: ['A big job for the weekend: 5,000 customer emails must be sorted into "question", "complaint" and "thanks". You tried the small model on 50 emails, and all 50 were right.',
          'This is what the reading would cost without a subscription:'],
        screen: `  ${F.opus.name}     ${TEN_MILLION('opus')}\n  ${F.sonnet.name}   ${TEN_MILLION('sonnet')}\n  ${F.haiku.name}    ${TEN_MILLION('haiku')}\n(10 million tokens of short emails)`,
        ask: 'Which one do you take?',
        options: [
          { t: F.haiku.name, ok: true, say: 'The job is simple, there is a lot of it, and your test shows that the small model can do it.' },
          { t: `${F.opus.name}, to be on the safe side`, say: `You would pay about ${F.ratio.opusToHaiku} times as much for the same three piles. Your test has already shown that the small one is safe enough.` },
          { t: `${F.sonnet.name}, the middle is never wrong`, say: `Here it is about ${F.ratio.sonnetToHaiku} times the price, and 50 out of 50 cannot get any better.` },
        ],
      },
    ],
  };

  P['ch10-l04'] = {
    title: 'The right model for each job',
    takeaway: 'Simple and a lot of it: small model. A mistake is expensive: large model. If Claude keeps missing the point, go one up.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: `Three jobs are on your desk this morning. Priya gives you one ticket for ${F.opus.name}, the large model.`,
        ask: 'Which job gets it?',
        options: [
          { t: 'Compare three supplier contracts and find where they contradict each other', ok: true, say: 'Claude must keep many pages in mind and connect them, and a missed point can be expensive.' },
          { t: 'Put 300 addresses into the same format', say: 'Many lines, but no thinking. The small model does this quickly and cheaply.' },
          { t: 'Write the weekly feedback summary with your tested skill', say: 'The skill already says exactly what to do. The middle model can follow a good recipe.' },
        ],
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: `You gave the contracts to ${F.sonnet.name} after all, to save money. Look at how it goes.`,
        screen: '❯ Do the three contracts contradict each other?\n● No, they all have the same delivery terms.\n❯ Contract B says 14 days, contract C says 30.\n● You are right. Apart from that, they match.\n❯ And who pays for returns? A and B say different things.\n● You are right, I missed that too.',
        ask: 'What do you do now?',
        options: [
          { t: 'Stop here and give the job to a larger model', ok: true, say: 'You are finding the mistakes yourself, and there may be more. The job is too hard for this model.' },
          { t: 'Ask once more: "Are there any others?"', say: 'It has missed the point twice. Would you sign a contract after a third "no"?' },
          { t: 'Write: "Please be more careful"', say: 'That adds no facts, and it does not make the model any stronger.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Move the contracts **one** size up. From small to large: Haiku, Sonnet, Opus, Fable. You are on Sonnet. Do it in one line.',
        accept: ['/model opus', '/model best', `/model ${F.opus.id}`],
        nearly: [
          { match: [/^\/model$/], say: 'That opens the list, where you could pick it. Try it in one line, with the name behind the command.' },
          { match: [/^\/model fable/], say: 'That is two sizes up and costs twice as much as the next one. Try the next one first.' },
          { match: [/^\/model haiku/], say: 'That is one size down. The job was already too hard for the middle one.' },
          { match: [/^\/model sonnet/], say: 'You are already on that one. Go one up.' },
          { match: [/^\/effort (high|xhigh|max)$/], say: 'That is a fair idea too: the same model thinks longer. But this time, take the next model.' },
          { match: [/^(\/opus|opus|model|switch|use)\b/], say: 'Right idea. You need the slash command for the model, and then the name.' },
        ],
        hint: 'The command from the lesson about the two dials, and the name to the right of the one you have.',
        answer: '/model opus',
        pieces: ['/model', 'haiku', 'opus', 'fable', '/fast'],
        piecesAnswer: [0, 2],
        reply: `  ⎿  Set model to ${F.opus.name} and saved as your default for new sessions`,
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: `${F.opus.name} found five contradictions, and you have checked them. The last job of the day: write the 40 names from a finished list on address labels.`,
        ask: 'What about the model?',
        options: [
          { t: 'Go down again, to the small one', ok: true, say: 'The hard part is over. People often remember to go up, and forget to come down.' },
          { t: `Stay on ${F.opus.name}. Switching is too much trouble`, say: 'It is one short line. And the large model is saved as your default, so you would use it tomorrow too.' },
          { t: `Go up to ${F.fable.name}, because it is late and you are tired`, say: 'Copying names does not get easier with a larger model. It only costs more.' },
        ],
      },
    ],
  };
})(window.PRACTICE);
