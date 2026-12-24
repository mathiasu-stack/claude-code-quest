// data/practice1.js: "Try it" exercises for the first floor (ch01, ch05, ch06, ch12).
//
// Format and writing rules: docs/practice-authoring.md. Checked by
// scripts/audit/practice.cjs. Terminal output follows real Claude Code
// v2.1.355 sessions (screens, menus and error texts read off the tool on
// 2026-12-22, shortened where a line says so).
window.PRACTICE = window.PRACTICE || {};
(function (P) {
  // Ways to say "leave the rest alone". Used by many message steps.
  const LEAVE = /\b(nothing else|only|leave|keep|untouched|unchanged|as (it|they) (is|are)|without (touching|changing)|(don'?t|do not|never|not) (touch|change|edit|alter|move)|(must|should) (stay|not))\b/i;
  const NO_CHANGES = /\b((don'?t|do not|without|not) (change|changing|edit|editing|touch|touching|make|making|modify|alter)|no (changes|edits)|(only|just) (list|show|look|read|tell)|change nothing|nothing should change)\b/i;
  const EVERY = /\b(all|every|each|everywhere|which files|any file|whole folder|in this folder|across|anywhere)\b/i;
  const PROCEED = [
    'Yes, and use auto mode',
    'Yes, manually approve edits',
    'No, keep planning',
  ];

  // ── ch01 Onboarding ─────────────────────────────────────────────────────

  P['ch01-l01'] = {
    title: 'Answer Linda with the help of Claude',
    takeaway: 'Claude Code works on the files in the folder where you start it. You ask, it reads, you check.',
    steps: [
      {
        kind: 'command', at: 'shell', cwd: 'kedash-support',
        say: ['Linda from HR asks: "What do we have to finish by Friday? It is all in the handover notes."',
          'The notes are in your folder `kedash-support`, and your terminal is already in that folder. Start Claude Code.'],
        accept: ['claude'],
        nearly: [
          { match: [/^claude[- ]code$/], say: 'The product is called Claude Code, but the command is shorter.' },
          { match: [/^(open|start|run|launch) /], say: 'You do not need a word like "start". The name of the program is the whole command.' },
          { match: [/friday|handover|linda/], say: 'Good question, but nobody is listening yet. Start the program first, then ask.' },
        ],
        hint: 'It is one word: the first name of your AI colleague, in small letters.',
        answer: 'claude',
        pieces: ['open', 'claude', 'handover'],
        good: 'Claude Code starts, and it has a question for you first.',
      },
      {
        kind: 'choice', at: 'claude', menu: true,
        say: 'The first time you start Claude Code in a folder, it asks if you trust that folder. You made this one yourself, and you know every file in it.',
        screen: '---\n Trust this folder?\n {{folder}}\n Files here can run code without asking.\n---',
        ask: 'What do you answer?',
        options: [
          { t: 'No, exit', say: 'That closes Claude Code. It is the right answer for a folder from a stranger, for example a download you have not checked. This one is yours.' },
          { t: 'Yes, I trust this folder', ok: true, say: 'It is your own folder, so this is fine. In the real tool, go to this line with the arrow keys, then press Enter.' },
        ],
        reply: '@welcome',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'Claude Code is ready. Now ask it what Linda wants to know. The notes are in the file `handover.txt`. Use your own words.',
        needs: [
          { label: 'where Claude should look', any: [/hand-?over|\bnotes?\b/i], missing: 'Claude does not know which file you mean. Name the notes.' },
          { label: 'what you want to know', any: [/friday/i], missing: 'Say what you are looking for. Linda asked about one day of the week.' },
        ],
        hint: 'Name the file, and name the day Linda asked about.',
        answer: 'What do we have to finish by Friday, according to handover.txt?',
        pieces: ['What do we have to finish', 'Tidy up the notes.', 'by Friday,', 'according to handover.txt?', 'and be quick'],
        piecesAnswer: [0, 2, 3],
        avoid: [{ any: [/tidy up|rewrite|clean up/i], say: 'You only want an answer. If you ask for more, Claude may change the notes.' }],
        reply: '  Read 1 file (ctrl+o to expand)\n● According to handover.txt, two things are due by Friday:\n  - Send the refund list to Finance (due Friday)\n  - Call back Mrs. Novak about her order (by Friday noon)',
        good: 'Claude opened the file itself. You did not have to copy anything into a chat window.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Linda is waiting for your answer.',
        ask: 'What do you do before you send this on to her?',
        options: [
          { t: 'Open `handover.txt` and compare it with the two points', ok: true, say: 'It takes ten seconds. Claude is usually right, but it can be wrong and still sound sure.' },
          { t: 'Nothing. Claude read the file, so it must be right', say: 'Claude can miss a line and still sound sure. Your name is on the message to Linda.' },
          { t: 'Ask Claude "Are you sure?" and send it if it says yes', say: 'That only gives you a second opinion from the same colleague. The file itself is the proof.' },
        ],
      },
    ],
  };

  P['ch01-l02'] = {
    title: 'Set up the new office laptop',
    takeaway: 'Pick the line for your computer, install, open a new window, then check with `claude --version`.',
    steps: [
      {
        kind: 'choice', at: 'shell', shell: 'win',
        say: 'Marcus from IT hands you a new Windows laptop. You opened a terminal, and this is what you see. The letters `PS` mean that this is PowerShell.',
        screen: 'PS C:\\Users\\you>',
        ask: 'Which line do you paste here to install Claude Code?',
        options: [
          { t: '`irm https://claude.ai/install.ps1 | iex`', ok: true, say: 'This is the line for Windows PowerShell. You do not need to install anything else first.' },
          { t: '`curl -fsSL https://claude.ai/install.sh | bash`', say: 'This is the line for a Mac or Linux computer. Look at the start of the terminal line: `PS` means Windows PowerShell.' },
          { t: '`claude update`', say: 'That brings an installed Claude Code up to date. On this laptop there is nothing to update yet.' },
        ],
        reply: 'PS C:\\Users\\you> irm https://claude.ai/install.ps1 | iex\nClaude Code successfully installed!',
      },
      {
        kind: 'command', at: 'shell', shell: 'win',
        say: 'The installer says it worked. Marcus says: "Never believe an installer. Ask Claude Code for its version number." Do that, in the same window.',
        accept: ['claude --version', 'claude -v'],
        nearly: [
          { match: [/^claude$/], say: 'That would start a session. You only want the version number, so add an option after the name.' },
          { match: [/^claude (version|-version|-V|v)$/], say: 'Almost. Long options start with two dashes.' },
          { match: [/^claude (update|doctor)/], say: 'That does more than you need. Just ask for the version.' },
        ],
        hint: 'The name of the program, a space, two dashes, and the word "version".',
        answer: 'claude --version',
        pieces: ['claude', 'version', '--version', 'update'],
        piecesAnswer: [0, 2],
        reply: "claude : The term 'claude' is not recognized as the name of a cmdlet, function, script file, or operable program.",
        good: 'That is the right command. But look at the reply: this window cannot find `claude`.',
      },
      {
        kind: 'choice', at: 'shell', shell: 'win',
        say: 'The installer said it worked, but this window does not know the word `claude`. This happens to many people on day one.',
        ask: 'What do you try first?',
        options: [
          { t: 'Close this window, open a new PowerShell window and ask again', ok: true, say: 'A terminal window learns where programs are when it opens. This one was open before Claude Code arrived.' },
          { t: 'Run the installer again', say: 'The program is already there. This old window just has not noticed.' },
          { t: 'Install Node.js first', say: 'The normal installer brings everything it needs. You do not need Node.js for it.' },
        ],
        reply: '(new window)\nPS C:\\Users\\you> claude --version\n{{version}} (Claude Code)',
      },
    ],
  };

  P['ch01-l03'] = {
    title: 'Pick up where you left off yesterday',
    takeaway: 'Go to the right folder first. Your conversations are saved there, so you can always come back.',
    steps: [
      {
        kind: 'command', at: 'shell',
        say: ['Yesterday you and Claude worked on a letter in the folder `kedash-support`. Next to it are the folders `invoices` and `photos`.',
          'Claude Code works in the folder where you start it. Go to the right folder.'],
        accept: ['cd kedash-support', /^cd \S*[\\/]kedash-support$/],
        nearly: [
          { match: [/^cd (invoices|photos)$/], say: 'That folder exists, but the letter is not in it. Read the situation once more.' },
          { match: [/^cd$/], say: '`cd` needs to know where to go. Add the name of the folder.' },
          { match: [/^kedash-support$/], say: 'That is the right folder. Put the command for "change directory" in front of it.' },
          { match: [/^cd kedash/], say: 'Almost. Type the full name of the folder, with the dash.' },
          { match: [/^claude/], say: 'Too early. Here Claude would look at your whole home folder. Go to the right folder first.' },
        ],
        hint: 'Two letters that stand for "change directory", then a space, then the name of the folder with the letter.',
        answer: 'cd kedash-support',
        pieces: ['cd', 'photos', 'kedash-support', 'open'],
        piecesAnswer: [0, 2],
        good: 'The terminal says nothing, and that is good news. Look at the start of the next line: it now shows the folder.',
      },
      {
        kind: 'command', at: 'shell', cwd: 'kedash-support',
        say: 'You closed the window yesterday in the middle of the work. Open Claude Code so that it still knows what you talked about.',
        accept: ['claude --continue', 'claude -c', 'claude --resume', 'claude -r'],
        nearly: [
          { match: [/^claude$/], say: 'That starts a new, empty conversation. Claude would ask you what letter you mean. Add an option that continues the last one.' },
          { match: [/^\/(resume|continue)/], say: 'That works inside Claude Code. You are still outside, in the ordinary terminal.' },
          { match: [/^claude (continue|resume|-continue|-resume|-C|-R)$/], say: 'Almost. Long options start with two dashes, and short ones are small letters.' },
        ],
        hint: 'The name of the program, then two dashes and the English word for "carry on" that starts with "con".',
        answer: 'claude --continue',
        pieces: ['claude', '--version', '--continue', 'yesterday'],
        piecesAnswer: [0, 2],
        reply: '❯ In letter.txt, change March 3 to March 10. Change nothing else.\n● In letter.txt, line 3 now reads "The offer closes on March 10." Nothing else was changed.',
        good: 'There is the conversation from yesterday. `--continue` opens the last one at once, `--resume` lets you pick from a list.',
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'The letter is finished and it is time for lunch. Leave Claude Code properly.',
        accept: ['/exit', '/quit', 'exit', 'quit'],
        nearly: [
          { match: [/^\/(save|clear|compact)/], say: 'You do not have to save or tidy up. Every conversation is kept by itself. Just leave.' },
          { match: [/^(bye|goodbye|close|stop|\/close|\/bye|\/stop)/], say: 'Friendly, but Claude would just answer you. Use the command that leaves.' },
        ],
        hint: 'A slash, and the word on the green sign above the emergency door.',
        answer: '/exit',
        pieces: ['/exit', '/save', '/clear'],
        reply: 'Resume this session with:\nclaude --resume 95364680-d8a9-4559-a529-c401f62e2489',
        good: 'No saving needed. Claude Code even prints the command that brings you back to this conversation.',
      },
    ],
  };

  P['ch01-l04'] = {
    title: 'Watch over a customer letter',
    takeaway: 'The bottom line shows how much Claude may do alone. When it asks, read before you say yes.',
    steps: [
      {
        kind: 'modes', at: 'claude', start: 'auto', target: 'manual',
        say: ['Today you work on a letter to customers. Linda wants you to see every change **before** it happens.',
          'Look at the bottom line of the terminal. In auto mode, Claude does not stop to ask you. Switch to the mode that asks first.'],
        screen: '@welcome',
        off: {
          auto: 'In this mode Claude works without asking you first.',
          accept: 'In this mode Claude changes files without asking you first.',
          plan: 'In this mode Claude only makes a plan. It does not change the letter at all.',
        },
        good: 'Manual mode asks you before each edit.',
      },
      {
        kind: 'choice', at: 'claude', menu: true, mode: 'manual',
        say: 'You asked for one new date. Claude wants to change the letter now, and it shows you the change first. Lines with a minus go away. Lines with a plus are new.',
        screen: '❯ In letter.txt, change March 3 to March 10. Change nothing else.\n● Update(letter.txt)\n---\n 1  Dear customer,\n 2\n 3 -The offer closes on March 3.\n 4 -Call us on 555-0100 with any question.\n 3 +The offer closes on March 10.\n---',
        ask: 'Do you want to make this edit to letter.txt?',
        options: [
          { t: 'Yes', say: 'The date is right. But count the lines with a minus: there are two, and only one with a plus. The phone number would be gone.' },
          { t: 'Yes, and switch to accept edits for this session', say: 'That accepts this change, and all the next ones without asking. Look at the lines with a minus again.' },
          { t: 'No', ok: true, say: 'The date was right, but the line with the phone number would have been lost.' },
        ],
        reply: '  ⎿  Rejected update to letter.txt',
      },
      {
        kind: 'command', at: 'claude', mode: 'manual',
        say: 'You remember that Claude Code has a command to start a fresh conversation, but not its name. Do not guess. Open the place where Claude Code explains its own commands.',
        accept: ['/help', '/', '?'],
        nearly: [
          { match: [/^\/(clear|new|reset)$/], say: 'You know it already! That one starts fresh. But this time, open the page that lists the commands, for the day you forget one.' },
          { match: [/^(help|--help|claude --help)$/], say: 'Right idea. Inside Claude Code, commands start with a slash.' },
        ],
        hint: 'A slash, and then what you shout when you are in trouble.',
        answer: '/help',
        pieces: ['help', '/help', '/exit'],
        piecesAnswer: [1],
        reply: '  Help  General   Commands   Custom commands\n\n  Shortcuts\n  / for commands          shift+tab to cycle modes\n  @ for file paths        esc twice to clear input\n(shortened)',
        good: 'Commands with a slash go to the program itself. Everything else you type goes to Claude.',
      },
    ],
  };

  P['ch01-l05'] = {
    title: 'The printed guide is wrong',
    takeaway: 'When a guide and the tool disagree, ask the tool: first its version, then its help page.',
    steps: [
      {
        kind: 'command', at: 'shell', cwd: 'kedash-support',
        say: ['Stan lends you his printed guide. It says: "Type `claude --last` to reopen your last conversation." You try it, and you get an error.',
          'The guide was written for version 2.1.114. Find out which version you have.'],
        screen: "(you typed: claude --last)\nerror: unknown option '--last'",
        accept: ['claude --version', 'claude -v'],
        nearly: [
          { match: [/^claude --last$/], say: 'The same line gives the same error. Something may have changed since the guide was printed, so check that first.' },
          { match: [/^claude --help$/], say: 'Good instinct, and that comes next. First find out how old the guide is compared with your version.' },
          { match: [/^claude (version|-version)$/], say: 'Almost. Long options start with two dashes.' },
        ],
        hint: 'You did this in the installation lesson: the program, then two dashes and the word for "which edition is this".',
        answer: 'claude --version',
        pieces: ['claude', '--last', '--version', 'guide'],
        piecesAnswer: [0, 2],
        reply: '{{version}} (Claude Code)',
        good: 'Your version is much newer than the guide. So it is not you, it is the paper.',
      },
      {
        kind: 'command', at: 'shell', cwd: 'kedash-support',
        say: 'Now see which options your version really has.',
        accept: ['claude --help', 'claude -h'],
        nearly: [
          { match: [/^\/help$/], say: 'That works inside Claude Code. Out here in the terminal it is an option, with two dashes.' },
          { match: [/^(help|claude help|claude -help)$/], say: 'Almost. The program name first, then the option with two dashes.' },
        ],
        hint: 'Same shape as before: the program, two dashes, and one word that asks for assistance.',
        answer: 'claude --help',
        pieces: ['claude', '/help', '--help'],
        piecesAnswer: [0, 2],
        reply: 'Usage: claude [options] [command] [prompt]\n\n  -c, --continue   Continue the most recent conversation in the\n                   current directory\n  -n, --name       Set a display name for this session\n  -r, --resume     Resume a conversation by session ID or name,\n                   or pick from a list\n  -v, --version    Output the version number\n(shortened: the real list is much longer)',
      },
      {
        kind: 'command', at: 'shell', cwd: 'kedash-support',
        say: 'Read the list above. Stan wants to reopen his most recent conversation at once, without picking from a list. Type the line that does it today.',
        accept: ['claude --continue', 'claude -c'],
        nearly: [
          { match: [/^claude (--resume|-r)$/], say: 'Close. That one lets you pick from a list. Stan wants the most recent one straight away.' },
          { match: [/^claude --last$/], say: 'That is what the old guide says. Use what your own help page says.' },
          { match: [/^(-c|--continue)$/], say: 'Right option. Put the name of the program in front of it.' },
          { match: [/^claude (-C|continue|-continue)$/], say: 'Almost. Copy the option exactly as the list shows it.' },
        ],
        hint: 'Look for the line in the list that says "most recent". Put the program name in front of that option.',
        answer: 'claude --continue',
        pieces: ['claude', '--resume', '--continue', '--name', '--last'],
        piecesAnswer: [0, 2],
        reply: '❯ Which customers still wait for a refund?\n● Three customers are still waiting, according to refunds.txt.',
        good: 'You repaired the guide yourself. Write it on Stan\'s printout.',
      },
    ],
  };

  // ── ch05 Effective Prompting ────────────────────────────────────────────

  P['ch05-l01'] = {
    title: 'Fix the contact page, and only that',
    takeaway: 'Name the file, say what it should look like when it is done, and say what must stay the same.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['Linda writes: "The contact page is wrong. We close at 18:00 now, not at 17:00. And please leave the phone number alone, it is correct."',
          'The page is the file `contact.html`. Write the message to Claude so that nobody has to guess.'],
        screen: 'contact.html\n  Kedash Support\n  Open Monday to Friday, 9:00 to 17:00\n  Phone: 555-0100',
        needs: [
          { label: 'which file', any: [/contact(\.html|[- ]?page)/i], missing: 'Which page? Claude would have to search for it, and could pick the wrong one. Name the file.' },
          { label: 'what it should say when it is done', any: [/\b(18(:00)?|6 ?(:00)? ?p\.?m\.?|six)\b/i], missing: 'Claude knows where to look, but not what is right. Give the new closing time.' },
          { label: 'what must stay the same', any: [LEAVE],
            out: '● I updated the closing time in contact.html. I also gave the page a new heading and moved the phone number to the bottom.',
            missing: 'The time is right now, but Claude tidied up more than you wanted. Say what must stay the same.' },
        ],
        lost: 'Claude would have to guess what is wrong. Say which file, what it should say, and what must not change.',
        hint: 'Three parts: the file, the new closing time, and a short sentence about what Claude must not touch.',
        answer: 'In contact.html, change the closing time from 17:00 to 18:00. Leave the phone number and everything else as it is.',
        pieces: ['In contact.html,', 'Fix the page.', 'change the closing time from 17:00 to 18:00.', 'Make it look nicer.', 'Leave the phone number and everything else as it is.'],
        piecesAnswer: [0, 2, 4],
        avoid: [{ any: [/look nicer|\bnicer\b|improve|make it better|modern/i],
          out: '● I gave contact.html a new layout, new colours and a new heading.',
          say: 'Words like "nicer" or "better" invite Claude to redesign the page. Linda only asked for a new time. Take that part out.' }],
        reply: '● Update(contact.html)\n  ⎿  Added 1 line, removed 1 line\n      3 -  Open Monday to Friday, 9:00 to 17:00\n      3 +  Open Monday to Friday, 9:00 to 18:00\n● The closing time in contact.html is now 18:00. The phone number and everything else are unchanged.',
        good: 'One line out, one line in. That is what a clear message buys you.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['Kenji calls: "The signup page looks broken. Can your Claude fix it?" Then he hangs up.',
          'You cannot order an exact repair, because nobody told you what is wrong. So let Claude look at the page `signup.html` first and report to you.'],
        needs: [
          { label: 'which page', any: [/sign[- ]?up/i], missing: 'Which page? Name it, or Claude has to search the whole folder.' },
          { label: 'what you want to know', any: [/\b(wrong|broken|problems?|mistakes?|errors?|odd|strange|missing|issues?)\b|\bdoes(n'?t| not) work\b/i], missing: 'Say what Claude should look for on that page.' },
          { label: 'only look for now', any: [NO_CHANGES, /\b(don'?t|do not|without|not) (fix|fixing|repair|repairing|correct|correcting)\b/i],
            out: '● I fixed signup.html. I made the button bigger and wrote a new heading.',
            missing: 'Claude started to repair before you knew what was wrong. Say that nothing may change for now.' },
        ],
        avoid: [{ any: [/(?<!n't |not |nor |to )\b(fix|repair) (it|everything|all|the (page|sign))/i], say: 'You do not know yet what is wrong, so Claude would have to guess. Ask for a report first.' }],
        hint: 'Name the page, ask what is not right on it, and say that this is only an inspection.',
        answer: 'Look at signup.html and list everything that looks wrong. Do not change anything yet.',
        pieces: ['Look at signup.html', 'Fix everything.', 'and list everything that looks wrong.', 'Do not change anything yet.', 'Be very smart about it.'],
        piecesAnswer: [0, 2, 3],
        reply: '  Read 1 file (ctrl+o to expand)\n● I found one problem in signup.html. I have not changed anything.\n  - line 8: the button says "Sing up" instead of "Sign up"',
        good: 'Now you know what "broken" means, and the repair is one exact sentence. When you do not know the problem, ask a question first.',
      },
    ],
  };

  P['ch05-l02'] = {
    title: 'Tell Claude what only you know',
    takeaway: 'Claude can read your files, but not your mind. Say who it is for, why, and what must not happen.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'Many orders will arrive late, and you want Claude to write a short email about it.',
        ask: 'Which piece of information does Claude need most from you?',
        options: [
          { t: 'The warehouse was flooded, and nobody can promise a new date yet', ok: true, say: 'It is not written in any file, and it decides what the email may say.' },
          { t: 'You need it quickly', say: 'That is about you, not about the email. It does not change what the email should say.' },
          { t: 'The email should be good', say: 'Claude tries that anyway. "Good" does not tell it anything about the orders.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'Now write the message. The email goes to customers. Orders are late because the warehouse was flooded. Diana from Compliance warns you: no new delivery date in the email, because nobody knows it.',
        needs: [
          { label: 'who will read it', any: [/customer|client|buyer/i], missing: 'Claude does not know who reads this. An email to customers sounds different from an email to the warehouse.' },
          { label: 'why you are writing', any: [/flood|water|warehouse/i], missing: 'Say what happened. Without a reason, Claude has to stay vague or make one up.' },
          { label: 'what must not be in it', any: [
            /\b(no|not|don'?t|do not|without|never|avoid)\b[^.!?]{0,60}\b(dates?|day|when|promis\w*)\b/i,
            /\bdates?\b[^.!?]{0,40}\b(not|unknown|unclear|isn'?t)\b/i],
            out: '● Here is the email:\n  "Your order is delayed because our warehouse was flooded.\n  It will arrive by next Friday."',
            missing: 'Look at the last sentence. Claude filled the gap with a date that nobody can promise. Tell it what must not be in the email.' },
        ],
        hint: 'Say who reads the email, what happened in the warehouse, and that Claude must not mention one particular thing.',
        answer: 'Write a short email to our customers. Their orders are late because our warehouse was flooded. Do not promise a new delivery date, because we do not know it yet.',
        pieces: ['Write a short email to our customers.', 'Make it perfect.', 'Their orders are late because our warehouse was flooded.', 'Give them a new delivery date.', 'Do not promise a new delivery date.'],
        piecesAnswer: [0, 2, 4],
        avoid: [{ any: [/(?<!not |n't |no )\b(give|tell|promise) (them|customers|everyone)[^.!?]{0,20}\b(new )?(delivery )?date/i],
          say: 'Diana just warned you: nobody knows the new date. Take that part out.' }],
        reply: '● Here is a short email:\n\n  "Dear customer,\n  Your order will arrive later than planned. Our warehouse was\n  flooded, and we are working to get everything moving again.\n  We do not have a new delivery date yet. We will write to you\n  as soon as we do.\n  Kedash Support"',
        good: 'Nothing in this email is made up, because you gave Claude the facts and the limit.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['All emails from your team must end with "Your Kedash Support Team". You have now typed that rule in four different conversations.',
          'Claude Code reads the file `CLAUDE.md` in your folder at the start of every conversation. Ask Claude to write the rule into it.'],
        needs: [
          { label: 'where the rule goes', any: [/claude\.?md\b/i], out: '● Understood. I will end the emails that way.', missing: 'Claude will do it now, but tomorrow it starts empty again. Name the file it reads every time.' },
          { label: 'the exact words', any: [/kedash support team/i], missing: 'Which words? Give them exactly as they should stand under the email.' },
          { label: 'for which emails', any: [/\b(every|all|each|always|any)\b/i], missing: 'Say when the rule counts. For one email, or for every one?' },
        ],
        hint: 'Name the file with your standing instructions, the exact last line, and say that it always counts.',
        answer: 'Add this rule to CLAUDE.md: every email ends with "Your Kedash Support Team".',
        pieces: ['Add this rule to CLAUDE.md:', 'Only today,', 'every email ends', 'with "Your Kedash Support Team".', 'with something friendly.'],
        piecesAnswer: [0, 2, 3],
        avoid: [
          { any: [/\b(only|just) (today|this time|for this|once)\b/i], say: 'The rule should always count, not only today.' },
          { any: [/something (friendly|nice)/i], say: 'Then every email ends differently. Give the exact words.' },
        ],
        reply: '● Update(CLAUDE.md)\n  ⎿  Added 1 line\n      1 +- Every email ends with "Your Kedash Support Team".\n● I added the rule. It counts from the next conversation in this folder.',
        good: 'Written once, and you never type it again. Chapter 6 shows what else belongs in that file.',
      },
    ],
  };

  P['ch05-l03'] = {
    title: 'Correct it, or start again?',
    takeaway: 'Correct a good draft. When two corrections have failed, clear the conversation and write a better first message.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'Claude wrote a first draft for the new colleagues\' first morning. Linda likes it, but she needs only 15 minutes for the company history. Tell Claude what to change.',
        screen: '❯ Draft an agenda for the first morning of our new colleagues.\n● Here is a first draft:\n  09:00  Welcome and coffee\n  09:30  Company history (60 minutes)\n  10:30  Tour of the building\n  11:00  Set up your laptop',
        needs: [
          { label: 'which part to change', any: [/history/i], missing: 'Which part? There are four on the list.' },
          { label: 'what you want instead', any: [/\b(15|fifteen)\b|quarter (of an )?hour/i], missing: 'Claude knows which part, but not how long it should be. Give the number.' },
          { label: 'what is already good', any: [/\b(rest|everything else|other (parts|points|items|things)|others|nothing else|only|keep|leave|same|as (it|they) (is|are))\b/i],
            out: '● I shortened the history part to 15 minutes. I also swapped the tour for a quiz.',
            missing: 'The history part is right now, but Claude changed a part that Linda liked. Say what should stay.' },
        ],
        avoid: [{ any: [/start (over|again)|from scratch|new (agenda|draft)|do it again/i], say: 'Do not throw it away. Most of this draft is good. Change only the part that is wrong.' }],
        hint: 'Name the part, give the new length in minutes, and say that the other parts are fine.',
        answer: 'Shorten the company history to 15 minutes. Keep the rest as it is.',
        pieces: ['Start over.', 'Shorten the company history', 'to 15 minutes.', 'Surprise me.', 'Keep the rest as it is.'],
        piecesAnswer: [1, 2, 4],
        reply: '● Here is the new version:\n  09:00  Welcome and coffee\n  09:30  Company history (15 minutes)\n  09:45  Tour of the building\n  10:15  Set up your laptop\n  The other parts are the same. They just start earlier.',
        good: 'A short correction was enough, because the draft was already good.',
      },
      {
        kind: 'command', at: 'claude', mode: 'auto', clear: true,
        say: 'An hour later, another job. You have corrected the same thing twice, and Claude still gets it wrong. A third correction rarely helps. Start a new, empty conversation without leaving Claude Code.',
        screen: '❯ The poster must say Thursday, not Tuesday.\n● Done. I moved the date to the 14th.\n❯ No. Only the day. Thursday.\n● Done. The title now says "Thursday News".',
        accept: ['/clear', '/new', '/reset'],
        nearly: [
          { match: [/^\/compact/], say: 'That makes the conversation shorter, but the two wrong turns stay in the summary. You want an empty page.' },
          { match: [/^\/(exit|quit)$/], say: 'That would also work, but then you have to start Claude Code again. There is a command that stays inside.' },
          { match: [/^\/(rewind|undo)$/], say: 'Not bad. That goes back a few steps. Here you want a completely empty conversation.' },
          { match: [/thursday|poster/], say: 'That would be the third correction. Clean up first.' },
        ],
        hint: 'A slash, and the word for what you do with a messy desk: you ... it.',
        answer: '/clear',
        pieces: ['/compact', '/clear', '/exit'],
        piecesAnswer: [1],
        reply: '@welcome',
        good: 'An empty conversation. The old one is not lost: `/resume` can open it again.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['Claude now knows nothing about the poster. You have learned what goes wrong, so use it. The file is `poster.txt`, and the day must change from Tuesday to Thursday.',
          'Last time, Claude moved the **date** first and then changed the **title**. Write a first message that prevents both.'],
        needs: [
          { label: 'which file', any: [/poster/i], missing: 'The conversation is empty. Claude does not know that you mean the poster.' },
          { label: 'the right day', any: [/thursday/i], missing: 'Say which day should stand there.' },
          { label: 'what must stay', any: [LEAVE],
            out: '● Done. The title now says "Thursday News".',
            missing: 'The same mistake as last time. Protect what is already right.' },
        ],
        avoid: [{ any: [/same (job|thing|task) as before|get it right this time|\blike before\b/i], say: 'There is no "before" any more. The conversation is empty, so say what you mean.' }],
        hint: 'Name the file and the correct day, and protect the two things that went wrong last time.',
        answer: 'In poster.txt, change the day from Tuesday to Thursday. Leave the date and the title as they are.',
        pieces: ['Same job as before:', 'In poster.txt,', 'change the day from Tuesday to Thursday.', 'Get it right this time.', 'Leave the date and the title as they are.'],
        piecesAnswer: [1, 2, 4],
        reply: '● Update(poster.txt)\n  ⎿  Added 1 line, removed 1 line\n      2 -Tuesday, 12 May\n      2 +Thursday, 12 May\n● Only the day has changed.',
        good: 'Your two failed tries were not wasted. They told you what the first message had to say.',
      },
    ],
  };

  P['ch05-l04'] = {
    title: 'Write one message with four parts',
    takeaway: 'One job per message: what to do, where, why, and what must not change.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'Tania from Finance has two wishes: "Customers overlook the amount in our payment reminder, please fix that. Oh, and find a date for the summer party."',
        ask: 'How do you give this to Claude?',
        options: [
          { t: 'Two separate messages, the reminder first', ok: true, say: 'The two jobs have nothing to do with each other. One at a time is easier to check.' },
          { t: 'One message with both wishes, to save time', say: 'Then you get one long answer with two topics, and it is easy to miss a mistake in one of them.' },
          { t: 'Forward Tania\'s text and let Claude sort it out', say: 'Claude does not know which file the reminder is in, or why the amount matters.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['Write the message for the reminder. The file is `reminder.txt`. The amount and the due date should come first, because customers overlook them.',
          'The last line, about interest, is a legal text. It must stay word for word.'],
        screen: 'reminder.txt\n  1  Dear customer,\n  2  We always enjoy working with you.\n  3  Invoice 2041 over 380 euros was due on May 2.\n  4  Late payments may be charged interest.',
        needs: [
          { label: 'where: the file', any: [/reminder\.txt|payment reminder|reminder[- ](file|letter|text|email|mail)/i], missing: 'Which reminder? Give the name of the file.' },
          { label: 'what to do with the amount and the date', any: [/\b(move|put|place|start|begin|rewrite|bring|show|mention|open|make|change|reorder|swap)\b.{0,80}\b(amount|due|date|invoice|380|line 3|sum)\b/i, /\b(amount|due date|invoice|380|line 3)\b.{0,80}\b(first|top|start|beginning|above|before)\b/i],
            missing: 'Say what should happen, and with what: the amount and the due date.' },
          { label: 'why', any: [/so that|so (the )?(customers?|readers?|people|they|nobody|no one)|because|in order to|customers? (can |will |do not |don'?t |to )?(overlook|see|miss|notice|find)/i],
            missing: 'Add the reason. When Claude knows why, it makes better choices about the rest.' },
          { label: 'what must not change', any: [/\b(interest|last (line|sentence)|line 4|legal)\b/i],
            out: '● I moved the amount and the due date to the top. I also made the last line friendlier: "Please pay soon to avoid extra costs."',
            missing: 'Claude rewrote the legal line, because nobody told it not to. Protect that line.' },
        ],
        avoid: [
          { any: [/party/i], say: 'One job per message. The party can wait.' },
          { any: [/\b(remove|delete|drop|rewrite|shorten|soften)\b[^.!?]{0,25}\b(interest|last line|line 4|legal)/i], say: 'Careful: the line about interest must stay word for word.' },
        ],
        hint: 'Four parts: do this, in this file, so that customers ..., and do not touch the line about ...',
        answer: 'In reminder.txt, move the amount and the due date to the first sentence so that customers see them at once. Keep the last line about interest word for word.',
        pieces: ['In reminder.txt,', 'move the amount and the due date to the first sentence', 'so that customers see them at once.', 'Also find a date for the party.', 'Keep the last line about interest word for word.'],
        piecesAnswer: [0, 1, 2, 4],
        reply: '● Update(reminder.txt)\n  ⎿  Added 2 lines, removed 2 lines\n      1  Dear customer,\n      2 -We always enjoy working with you.\n      3 -Invoice 2041 over 380 euros was due on May 2.\n      2 +Invoice 2041 over 380 euros was due on May 2.\n      3 +We always enjoy working with you.\n      4  Late payments may be charged interest.\n● The amount and the due date now come first. The last line is unchanged, word for word.',
        good: 'What, where, why and the limit: all four parts are there.',
      },
    ],
  };

  // ── ch06 Working with Files ─────────────────────────────────────────────

  P['ch06-l01'] = {
    title: 'Find the answer in the files',
    takeaway: 'Ask a question about a file, and ask to see the exact line. Then you can check the answer yourself.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['A customer is on the phone: "How many days do I have to return my headphones?" The answer is somewhere in the file `returns-policy.txt`.',
          'Ask Claude. You will read the answer out loud to the customer, so ask to see the exact line too.'],
        needs: [
          { label: 'which file to read', any: [/returns?[- ]?policy|policy/i], missing: 'Name the file. There may be an old version in the folder too.' },
          { label: 'the question', any: [/headphone|headset/i], missing: 'Ask about the thing the customer bought. Different products can have different rules.' },
          { label: 'the exact line, as proof', any: [/\b(quote|exact|line|word for word|sentence|passage|where (it|does it|exactly)|show me)\b/i],
            missing: 'You would get a number, but no proof. Ask Claude to show the line it comes from.' },
        ],
        hint: 'Name the file, ask how many days for this product, and ask for the exact line.',
        answer: 'Read returns-policy.txt. How many days do customers have to return headphones? Quote the exact line.',
        pieces: ['Read returns-policy.txt.', 'Tell me everything.', 'How many days do customers have to return headphones?', 'Quote the exact line.', 'Change it to 60 days.'],
        piecesAnswer: [0, 2, 3],
        avoid: [{ any: [/\b(change|set|update|extend)\b[^.!?]{0,20}\b\d+ days/i], say: 'You only want to read the policy, not change it.' }],
        reply: '  Read 1 file (ctrl+o to expand)\n● Customers have 14 days to return headphones. Line 4 says:\n  "Headphones: 14 days, box unopened."\n  The general rule in line 2 is 30 days, but headphones are an exception.',
        good: 'Now you can read the line to the customer, and it even warns you about the general rule.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'Management may change the general rule from "30 days" to something else. Before anybody decides, find out where "30 days" is written in all the files of this folder. Nothing may change yet.',
        needs: [
          { label: 'look in all files', any: [EVERY], missing: 'Claude could stop after the first file. Tell it how far to look.' },
          { label: 'what to look for', any: [/\b(30|thirty)[- ]?days?\b/i], missing: 'Say which words Claude should look for.' },
          { label: 'only look, do not change', any: [NO_CHANGES], missing: 'Nobody has decided yet. Say clearly that Claude should only look, not change anything.' },
        ],
        hint: 'Say how far to look, which two words to look for, and that this is only a search.',
        answer: 'List every file in this folder that mentions "30 days" and show the line. Do not change anything.',
        pieces: ['List every file in this folder that mentions "30 days"', 'Look in the policy', 'and show the line.', 'Do not change anything.', 'Replace it.'],
        piecesAnswer: [0, 2, 3],
        avoid: [{ any: [/\breplace\b|change (it|them|this) to/i], say: 'Too early. Nobody has decided on a new number yet.' }],
        reply: '  Searched for 1 pattern (ctrl+o to expand)\n● "30 days" appears in three files:\n  - returns-policy.txt, line 2: "You can return products within 30 days."\n  - faq.txt, line 8: "You have 30 days to change your mind."\n  - welcome-email.txt, line 5: "Not happy? 30 days, no questions."\n  I have not changed anything.',
        good: 'Three places, not one. Now management knows how big the change is.',
      },
    ],
  };

  P['ch06-l02'] = {
    title: 'Change one number, then undo a mistake',
    takeaway: 'Ask for exactly one change, compare the lines, and know how to go back.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: 'Tania has a new desk phone. In the file `phone-list.txt`, her number must change from 214 to 241. Everybody else keeps their number.',
        needs: [
          { label: 'which file', any: [/phone[- ]?list/i], missing: 'Name the file.' },
          { label: 'whose number', any: [/tania/i], missing: 'Whose number? There are more people on the list.' },
          { label: 'the new number', any: [/\b241\b/], missing: 'Give the new number. Otherwise Claude has to ask.' },
          { label: 'what stays the same', any: [LEAVE], missing: 'Say what happens to the other numbers.' },
        ],
        hint: 'The file, the person, the new number, and one short sentence about the others.',
        answer: "In phone-list.txt, change Tania's number from 214 to 241. Change nothing else.",
        pieces: ['In phone-list.txt,', "change Tania's number", 'from 214 to 241.', 'Check all the numbers and correct them.', 'Change nothing else.'],
        piecesAnswer: [0, 1, 2, 4],
        avoid: [{ any: [/correct them|fix (all|the others|them)|clean ?up|sort/i], say: 'That gives Claude permission to change the whole list. You only want one number.' }],
        reply: '● Update(phone-list.txt)\n  ⎿  Added 2 lines, removed 2 lines\n      2  Marcus   210\n      3 -Tania    214\n      3 +Tania    241\n      4 -Stan     230\n      4 +Stan     203\n      5  Diana    222',
        good: 'Your message was clear. Now do the second half of the job: read what really changed.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Compare the lines with a minus (old) and the lines with a plus (new).',
        ask: 'What do you see?',
        options: [
          { t: 'Stan\'s number changed too, and it should not have', ok: true, say: 'It takes seconds to spot in the changed lines, and weeks if you wait until nobody can reach Stan.' },
          { t: 'Everything is fine: Tania now has 241', say: 'Tania is right. But there is a second pair of lines with a minus and a plus.' },
          { t: 'Tania still has her old number', say: 'The line with the minus is the old one. The line with the plus is the new one, and it says 241.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'accept',
        say: 'Go back to the moment before this change. You can use a command, a key, or simply tell Claude to undo it.',
        accept: ['/rewind', '/undo', '/checkpoint', /^(please |can you |could you )*(undo|revert|take back|roll back|reverse)\b.*\b(change|edit|that|it|last|this)\b/, /\bput\b.*\bback\b/],
        keys: [['esc', 'esc']],
        wrongKeys: {
          'ctrl+c': 'Ctrl+C stops things or leaves Claude Code. It does not bring the old list back.',
          'shift+tab': 'Shift+Tab changes the mode. It does not bring the old list back.',
        },
        nearly: [
          { match: [/^\/clear$/], say: 'That empties the conversation, but the wrong number stays in the file.' },
          { match: [/^(ctrl|control|cmd).?z$/], say: 'That is how many other programs do it. Claude Code has its own command.' },
        ],
        hint: 'Think of an old video tape: you press this button to go back to the start. Put a slash in front. Or press Esc two times.',
        answer: '/rewind',
        reply: '---\n  Rewind\n  Restore the code and/or conversation to the point before…\n\n    In phone-list.txt, change Tania\'s number from 214 to 241. …\n    phone-list.txt +2 -2\n  ❯ (current)\n---\n(You pick your message, then "Restore code and conversation". The list is back as it was.)',
        good: 'Claude Code remembers how your files looked before each of your messages. To keep Stan safe next time, name him: "Stan keeps 230."',
      },
    ],
  };

  P['ch06-l03'] = {
    title: 'A new product name in every file',
    takeaway: 'First ask how big the change is. Then change. Then search for leftovers.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'The product "HomeBox" gets a new name: "Kedash Box". You do not know how many files use the old name. Before anything changes, find out.',
        needs: [
          { label: 'the old name', any: [/home ?box/i], missing: 'Say which name Claude should look for.' },
          { label: 'all files', any: [EVERY], missing: 'One missed file means two names on the website. Tell Claude how far to look.' },
          { label: 'no changes yet', any: [NO_CHANGES, /\b(yet|first|before)\b/i], missing: 'Claude might start replacing right away. Say that you only want the list for now.' },
        ],
        hint: 'Ask for a list. Name the old product name, say how far to look, and say that nothing changes for now.',
        answer: 'List every file that mentions HomeBox and show how it is used. Do not change anything yet.',
        pieces: ['List every file that mentions HomeBox', 'Rename it now', 'and show how it is used.', 'Do not change anything yet.'],
        piecesAnswer: [0, 2, 3],
        avoid: [{ any: [/^(?!.*\b(don'?t|do not|not|before)\b).*\b(rename|replace)\b/i, /rename it now/i], say: 'Slow down. If you start now, you find out afterwards what else was hit. Ask for the list first.' }],
        reply: '  Searched for 1 pattern (ctrl+o to expand)\n● HomeBox appears in four files:\n  - website.html: heading and two sentences\n  - price-list.txt: one line\n  - faq.txt: three answers\n  - contract-2024.txt: a signed contract with a customer\n  I have not changed anything.',
        good: 'Good thing you asked. One of the four files is a signed contract.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: 'You made a safe copy of the folder. Now give the order to rename. Diana reminds you: nobody may change a signed contract.',
        needs: [
          { label: 'the old name', any: [/home ?box/i], missing: 'Say which name has to go.' },
          { label: 'the new name', any: [/kedash ?box/i], missing: 'Say what the new name is, spelled the way it should appear.' },
          { label: 'the file that must stay as it is', any: [/contract/i],
            out: '● I replaced HomeBox with Kedash Box in 4 files, including contract-2024.txt.',
            missing: 'Now the signed contract says something nobody signed. Tell Claude which file is off limits.' },
        ],
        hint: 'The old name, the new name, and the one file that is off limits.',
        answer: 'Replace HomeBox with Kedash Box in all files, but do not touch contract-2024.txt.',
        pieces: ['Replace HomeBox', 'with Kedash Box', 'in all files,', 'including contract-2024.txt.', 'but do not touch contract-2024.txt.'],
        piecesAnswer: [0, 1, 2, 4],
        avoid: [{ any: [/(including|also)( in)?( the)? (signed )?contract/i], say: 'Diana would not be happy. A signed contract must stay as it was signed.' }],
        reply: '● Update(website.html)\n  ⎿  Added 3 lines, removed 3 lines\n● Update(price-list.txt)\n  ⎿  Added 1 line, removed 1 line\n● Update(faq.txt)\n  ⎿  Added 3 lines, removed 3 lines\n● HomeBox is now Kedash Box in three files. I did not touch contract-2024.txt.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: 'Claude says it is done. Do not just believe it. Ask for one last search.',
        needs: [
          { label: 'the old name', any: [/home ?box|old name/i], missing: 'Say what to search for: the name that should be gone.' },
          { label: 'that you look for leftovers', any: [/\b(left|remain\w*|still|missed|anywhere|any|again|leftovers?|every|all)\b/i], missing: 'Say that you want to know if any are left.' },
          { label: 'that Claude should look, not remember', any: [/\b(search|check|look|find|scan|verify|list|grep|go through|show)\b/i], missing: 'Ask Claude to search the files again, not to answer from memory.' },
        ],
        hint: 'Ask Claude to look through the folder one more time and tell you what is left of the old product name.',
        answer: 'Search all files again. Is HomeBox still used anywhere?',
        pieces: ['Search all files again.', 'Thanks, great job.', 'Is HomeBox still used anywhere?'],
        piecesAnswer: [0, 2],
        avoid: [{ any: [/great job/i], say: 'Kind of you, but check first and thank later.' }],
        reply: '  Searched for 1 pattern (ctrl+o to expand)\n● One mention is left: contract-2024.txt, line 2. That is the file you asked me not to touch. All other files use Kedash Box.',
        good: 'The only one left is the one you wanted to keep. Now you are done.',
      },
    ],
  };

  P['ch06-l04'] = {
    title: 'Look before you accept',
    takeaway: 'Ask for the plan and the list of files first. Afterwards, compare the result with what you asked for.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'The office has moved to 8 Harbour Street, and the address on the website must change. Diana from Compliance wants to know **in advance** what Claude will do and which files it will change. Write a message that makes Claude wait.',
        needs: [
          { label: 'the job: the address', any: [/address/i], missing: 'Say what the job is about.' },
          { label: 'wait, no changes yet', any: [/\b(before|first|yet|wait|until)\b/i, NO_CHANGES], missing: 'Claude would start right away. Tell it to wait.' },
          { label: 'explain what you will do', any: [/\b(plan|explain|describe|tell me|show me|how you|what you|steps|outline)\b/i], missing: 'Ask Claude to tell you what it is going to do.' },
          { label: 'the list of files', any: [/\b(files?|pages?)\b/i], missing: 'Diana also wants to know which files will change. Ask for them.' },
        ],
        hint: 'Name the job. Then ask for two things that come first: an explanation, and a list of what will be touched.',
        answer: 'Our office address on the website changes to 8 Harbour Street. Before you change anything, explain your plan and list every file you will change.',
        pieces: ['Our office address on the website changes to 8 Harbour Street.', 'Before you change anything,', 'Just do it.', 'explain your plan', 'and list every file you will change.'],
        piecesAnswer: [0, 1, 3, 4],
        avoid: [{ any: [/just do it|go ahead|right away/i], say: 'That tells Claude to start now. Diana wants to see the plan first.' }],
        reply: '  Searched for 1 pattern (ctrl+o to expand)\n● Here is my plan. I would replace the old address with 8 Harbour Street in two files:\n  - contact.html, line 12\n  - footer.html, line 3\n  Nothing else needs to change. Shall I go ahead?',
        good: 'Two files. Remember that number.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'You said yes, and Claude is finished. Compare its report with the plan.',
        screen: '❯ Yes, go ahead.\n● Done. I changed three files:\n  - contact.html: new address\n  - footer.html: new address\n  - prices.html: rounded the prices to full euros',
        ask: 'Which file should make you stop?',
        options: [
          { t: '`prices.html`', ok: true, say: 'It was not in the plan, and it has nothing to do with the address.' },
          { t: '`contact.html`', say: 'That one was in the plan, and the change is the one you asked for.' },
          { t: '`footer.html`', say: 'That one was in the plan too: line 3, the address.' },
          { t: 'None. Claude reported everything honestly', say: 'The report is honest, but an honest report can still contain a change nobody wanted. Compare it with the plan.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'The new address is fine and should stay. The prices must be as they were. Tell Claude.',
        needs: [
          { label: 'the file with the problem', any: [/prices?/i], missing: 'Say which file is wrong.' },
          { label: 'put it back', any: [/\b(undo|revert|restore|original|back|as (it|they) (was|were)|reverse)\b/i], missing: 'Say what should happen to that file.' },
          { label: 'what stays', any: [/\b(keep|leave|other|only|address|contact|footer|nothing else|rest)\b/i],
            out: '● I undid my changes in all three files.',
            missing: 'Now the new address is gone too. Say what should stay.' },
        ],
        hint: 'Name the file, say it should look like before, and say what may stay.',
        answer: 'Put prices.html back as it was. Keep the new address in the other two files.',
        pieces: ['Put prices.html back as it was.', 'Undo everything.', 'Keep the new address in the other two files.'],
        piecesAnswer: [0, 2],
        avoid: [{ any: [/(undo|revert|reverse) (everything|all)/i], out: '● I undid my changes in all three files.', say: 'Now the new address is gone too. Undo only the part that is wrong.' }],
        reply: '● Update(prices.html)\n  ⎿  Added 4 lines, removed 4 lines\n● prices.html has its original prices again. The new address in contact.html and footer.html is still there.',
        good: 'You stayed in charge: a plan before, a check after, and one precise correction.',
      },
    ],
  };

  P['ch06-l05'] = {
    title: 'Write the checks first',
    takeaway: 'Write down how you will judge the result before you ask for it. Then Claude can check its own work.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['You need a standard answer for customers who want their money back. Before anybody writes it, you make a list of **checks**.',
          'A good check can be answered with yes or no by anyone. "The answer sounds nice" is not one, because two people can disagree. Write one good check for the answer.'],
        needs: [
          { label: 'what you look at', any: [/\b(answers?|repl(y|ies)|letters?|texts?|emails?|messages?|words?|sentences?|lines?)\b/i], missing: 'What is being checked? Start with "The answer ...".' },
          { label: 'something you can count or see', any: [/\b(under|fewer than|less than|at most|no more than|maximum|shorter than|exactly) (\d+|one|two|three|four|five|ten|twenty|fifty|eighty|a hundred)\b|\b(never|contains?|mentions?|names|includes?|starts?|begins?|ends?|gives?|uses?|says?)\b|\b(has|have) (the|a|an|no|one|two|three|\d+)\b/i],
            missing: 'How would somebody see that? Name something to count, or something that must stand in the text.' },
        ],
        avoid: [{ any: [/\b(nice|nicely|good|better|friendly|quality|professional|polite|clear|clearly|perfect|great|well)\b/i], say: 'Two people can read the text and disagree about that. Choose something that you can count or point at.' }],
        hint: 'Think of the length, or of a fact that no customer should have to ask for. Then make it a sentence that is true or not true.',
        answer: 'The answer has fewer than 80 words.',
        pieces: ['The answer', 'sounds nice.', 'has fewer than', '80 words.', 'is of high quality.'],
        piecesAnswer: [0, 2, 3],
        reply: '● That works as a check: everybody who looks will come to the same result.\n  You could add: it mentions the order number.',
        good: 'There is nothing to argue about. Now you collect a few more like this one.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: 'Your list is ready. A customer wants the money back for order 5512. Ask Claude to write the answer into the file `reply.txt`, using your list. Claude should also go through the checks afterwards and tell you the result.',
        screen: 'checks.txt\n  1  Fewer than 80 words\n  2  Mentions the order number\n  3  Says when the money arrives\n  4  Does not blame the customer',
        needs: [
          { label: 'your list of checks', any: [/checks\.txt|\b(my|the|your|our) (list|checks)\b|(every|each|all)( the| my| four)? checks?\b/i], missing: 'Claude does not know that your list exists. Name the file with the checks.' },
          { label: 'what to write, and where', any: [/reply|refund|money back/i], missing: 'Say what Claude should write, and into which file.' },
          { label: 'check it and report back', any: [/\b(report|tell me|show me|let me know|go through|test|verify|check (it|each|every|the|your|them|again|that|whether|if))\b/i],
            missing: 'Claude would write the text and stop. Ask it to go through the checks and tell you the result.' },
        ],
        hint: 'Three parts: write this file, follow the list in that file, then go through the list and say what passes.',
        answer: 'Write reply.txt, an answer to the refund request for order 5512 that passes every check in checks.txt. Then go through the checks one by one and tell me which ones pass.',
        pieces: ['Write reply.txt, an answer to the refund request for order 5512', 'that passes every check in checks.txt.', 'Make it sound professional.', 'Then go through the checks one by one', 'and tell me which ones pass.', 'Change the checks if you need to.'],
        piecesAnswer: [0, 1, 3, 4],
        avoid: [{ any: [/(change|adjust|remove|edit) the checks/i], say: 'Never let the student rewrite the exam. The checks stay as they are.' }],
        reply: '● Write(reply.txt)\n  ⎿  Wrote 5 lines to reply.txt\n● I checked reply.txt against your list:\n  1. Fewer than 80 words: pass (52 words)\n  2. Mentions the order number: pass\n  3. Says when the money arrives: fail. I do not know how long a refund takes.\n  4. Does not blame the customer: pass',
        good: 'Claude found the gap itself, because your list told it what to look for.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: 'Tania from Finance tells you: "The money arrives within 5 working days." Give Claude the missing fact. The other three checks must still pass afterwards.',
        needs: [
          { label: 'the missing fact', any: [/\b(5|five)\b[^.!?]{0,12}\bdays?\b/i], missing: 'Claude is missing one fact. Give it the number of days.' },
          { label: 'the other checks still count', any: [/\b(other|rest|still|all|every|each|again|keep|without|checks)\b/i],
            out: '● I added a paragraph about the 5 working days. reply.txt now has 94 words.',
            missing: 'Now check 3 passes, but the text is too long and check 1 fails. Remind Claude of the other checks.' },
        ],
        hint: 'One sentence with the number of days, and one sentence about the three checks that already pass.',
        answer: 'The money arrives within 5 working days. Add that to reply.txt and make sure the other checks still pass.',
        pieces: ['The money arrives', 'soon.', 'within 5 working days.', 'Add that to reply.txt', 'and make sure the other checks still pass.'],
        piecesAnswer: [0, 2, 3, 4],
        avoid: [{ any: [/\bsoon\b/i], say: '"Soon" is not something a customer can count on. Use the number from Tania.' }],
        reply: '● Update(reply.txt)\n  ⎿  Added 1 line, removed 1 line\n● All four checks pass now. The text has 59 words.',
        good: 'Four out of four, and you never had to argue about taste.',
      },
    ],
  };

  // ── ch12 Plan Mode ──────────────────────────────────────────────────────

  P['ch12-l01'] = {
    title: 'See the plan before 40 files move',
    takeaway: 'In plan mode Claude reads and thinks, but your files stay as they are until you approve the plan.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'Sarah wants the shared folder tidied up: about 40 files get new names and new places. Everybody in the office uses this folder.',
        ask: 'How should Claude Code work on this?',
        options: [
          { t: 'Plan mode: it studies the folder and shows a plan first', ok: true, say: 'Forty files that everybody needs: you want to see the list before anything moves.' },
          { t: 'Accept edits: it changes files without asking each time', say: 'That is handy for small jobs. Here you would see the result only after 40 files have moved.' },
          { t: 'Manual mode: it asks before each change', say: 'That is safe, but you would answer about 40 questions one by one and never see the whole picture.' },
        ],
      },
      {
        kind: 'command', at: 'shell', cwd: 'shared-folder',
        say: 'You are in the right folder. Start Claude Code so that it is in plan mode from the first second.',
        accept: ['claude --permission-mode plan', /^claude --permission-mode plan \S/],
        nearly: [
          { match: [/^claude$/], say: 'That starts Claude Code in its normal mode. Add the option that sets the permission mode.' },
          { match: [/^claude --plan$/], out: "error: unknown option '--plan'", say: 'There is no option with that name. The option is called "permission mode", and "plan" is its value.' },
          { match: [/^claude --permission-mode$/], say: 'Good, that is the option. Now add which mode you want.' },
          { match: [/^claude --permission-mode (auto|manual|default|acceptedits)$/], say: 'Right option, wrong mode. Sarah wants to see a plan first.' },
          { match: [/^claude (--?permission[- ]mode|--permission|--mode) ?plan$/, /^claude plan$/], say: 'Very close. The option has two dashes in front and one dash in the middle: "permission", dash, "mode".' },
          { match: [/^\/plan/], say: 'That works inside Claude Code. You are still outside, so use an option when you start it.' },
        ],
        hint: 'After the program name comes an option with two dashes: "permission", a dash, "mode". Then a space and the name of the mode.',
        answer: 'claude --permission-mode plan',
        pieces: ['claude', '--version', '--permission-mode', 'auto', 'plan'],
        piecesAnswer: [0, 2, 4],
        reply: ' Claude Code v{{version}}\n {{model}} · Claude Pro\n---\n❯\n---\n  ⏸ plan mode on (shift+tab to cycle)',
        good: 'The bottom line confirms it: plan mode is on.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'You described the job, and Claude shows you this. Stan looks over your shoulder: "Oh no, are my files moved already?"',
        screen: '---\n Ready to code?\n Here is Claude\'s plan:\n  1. Create the folders Contracts, Invoices and Photos\n  2. Move 38 files into them\n  3. Leave 2 files that I could not sort: notes.txt, misc.xlsx\n Would you like to proceed?\n---',
        ask: 'What do you tell Stan?',
        options: [
          { t: '"No. Nothing has moved. Claude is waiting for my yes."', ok: true, say: 'So far there is only a plan. You can still change it, or throw it away.' },
          { t: '"Yes, 38 files have moved already."', say: 'Read the last line of the screen: Claude is asking if it may start.' },
          { t: '"The first folders are there, the rest comes later."', say: 'Not even the folders exist yet. All three points are only planned.' },
        ],
      },
    ],
  };

  P['ch12-l02'] = {
    title: 'Change gears with Shift+Tab',
    takeaway: 'Plan first, approve, then choose how closely you want to watch. The bottom line always shows the mode.',
    steps: [
      {
        kind: 'modes', at: 'claude', start: 'auto', target: 'plan',
        say: 'Kenji wants new opening hours in several files. You want to see a plan before anything changes. Claude Code is already open and in auto mode. Press Shift+Tab until the bottom line shows the mode you need.',
        screen: '@welcome',
        off: {
          auto: 'Here Claude starts to work at once.',
          manual: 'Here Claude asks before each change, but it does not make a plan first.',
          accept: 'Here Claude changes files at once. That is the opposite of a plan.',
        },
        good: 'Three presses from auto mode: manual, accept edits, plan. One more press would bring you back to auto.',
      },
      {
        kind: 'choice', at: 'claude', menu: true, mode: 'plan',
        say: 'Claude has written its plan, and it looks right. But these are pages that customers read, so you want to look at **each change** before it is made.',
        screen: '❯ Change the opening hours to 9:00 to 18:00 in all files.\n---\n Ready to code?\n Here is Claude\'s plan:\n  - contact.html, line 3: change 17:00 to 18:00\n  - faq.txt, line 6: change 17:00 to 18:00\n---',
        ask: 'Would you like to proceed?',
        options: [
          { t: PROCEED[0], say: 'Then Claude makes all the changes without stopping. You want to see each one first.' },
          { t: PROCEED[1], ok: true, say: 'The plan is approved, and Claude still shows you each change before it makes it.' },
          { t: PROCEED[2], say: 'You use this when the plan is wrong. This plan is fine.' },
        ],
        reply: '● Update(contact.html)\n---\n      3 -Open Monday to Friday, 9:00 to 17:00\n      3 +Open Monday to Friday, 9:00 to 18:00\n Do you want to make this edit to contact.html?\n---',
      },
      {
        kind: 'modes', at: 'claude', start: 'manual', target: 'accept',
        say: 'You looked at the first change, and it was right. The others are all the same. Now let Claude edit the files without asking every time, but not more than that.',
        off: {
          auto: 'That lets Claude do more than edit files. You wanted to open the gate only a little.',
          manual: 'Here Claude still asks you every time.',
          plan: 'Back to planning? You approved the plan already.',
        },
        good: 'File changes now go through without a question.',
      },
    ],
  };

  P['ch12-l03'] = {
    title: 'Plan it, or just do it?',
    takeaway: 'Ask yourself: if this goes wrong, how long does the repair take? More than five minutes means plan first.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['First job on your desk: the lunch menu for Friday, `lunch-menu.txt`, says "Tomatoe soup". It should say "Tomato soup". One file, one word.',
          'If this goes wrong, you repair it in ten seconds. Plan, or just do it? Decide, and write the message to Claude.'],
        needs: [
          { label: 'which file', any: [/menu/i], missing: 'Name the file, so that Claude does not have to search.' },
          { label: 'what is right', any: [/\btomato\b/i], missing: 'Say what the word should be.' },
        ],
        avoid: [{ any: [/\bplan\b/i], say: 'You can, but a plan takes longer to read than this repair takes. Just ask for the change.' }],
        hint: 'Name the file with the dishes, and give Claude the word in its correct spelling.',
        answer: 'In lunch-menu.txt, correct "Tomatoe soup" to "Tomato soup".',
        pieces: ['Make a plan first.', 'In lunch-menu.txt,', 'correct "Tomatoe soup"', 'to "Tomato soup".'],
        piecesAnswer: [1, 2, 3],
        reply: '● Update(lunch-menu.txt)\n  ⎿  Added 1 line, removed 1 line\n      3 -Tomatoe soup\n      3 +Tomato soup',
        good: 'Done in one message. A plan would have taken longer than the job.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Second job: a customer company has a new name, and it must change in 60 contracts and in the customer list.',
        ask: 'What do you do?',
        options: [
          { t: 'Just ask Claude to change it', say: 'If it goes wrong, somebody has to check 60 contracts by hand. That takes much longer than five minutes.' },
          { t: 'Ask for a plan first', ok: true, say: 'Many files, and they matter. Some contracts may even have to keep the old name, and a plan shows you that.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Claude Code is already open. Make it plan the name change first, before it does any work. This time use a command, not the keys. You can add the job on the same line.',
        accept: ['/plan', /^\/plan \S+ \S+/],
        nearly: [
          { match: [/^plan\b/], say: 'Without the slash, this is just a message, and Claude may start at once. Put a slash in front.' },
          { match: [/^claude /], say: 'You are already inside Claude Code. Use a command with a slash.' },
          { match: [/^\/permissions/], say: 'That shows what Claude may do without asking. You want a plan.' },
        ],
        hint: 'A slash, and the four-letter word for what you want to see first.',
        answer: '/plan Change the company name in all contracts and in the customer list',
        pieces: ['/clear', '/plan', 'claude'],
        piecesAnswer: [1],
        reply: '  ⎿  Turned on plan mode',
        good: 'Small job, just do it. Big job, plan it. You decide which is which.',
      },
    ],
  };

  P['ch12-l04'] = {
    title: 'Find the mistake in the plan',
    takeaway: 'Read a plan like a contract: does every step fit what you asked for? If not, say what is wrong and get a new plan.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'plan',
        say: 'You asked Claude to tidy up the January invoices. Read your message first, then the plan.',
        screen: '❯ Move the January invoices to the archive. Leave unpaid invoices where they are.\n---\n Ready to code?\n Here is Claude\'s plan:\n  1. Create the folder archive/january\n  2. Move all 24 January invoices into it\n  3. Write the new places into invoice-list.csv\n---',
        ask: 'Which step does not fit your message?',
        options: [
          { t: 'Making a new folder', say: 'You asked for an archive, so a folder for it makes sense.' },
          { t: 'Moving all 24 invoices', ok: true, say: '"All" includes the unpaid ones, and you said they must stay. In the archive, nobody would send a reminder for them.' },
          { t: 'Updating the list', say: 'That keeps the list correct. You did not ask for it, but it fits the job.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'plan',
        say: 'You choose "No, keep planning", and Claude waits for your correction. The file `invoice-list.csv` has a column that says which invoices are paid. Tell Claude how to correct step 2.',
        needs: [
          { label: 'the difference between paid and unpaid', any: [/\b(un)?paid\b/i], missing: 'Say which invoices this is about.' },
          { label: 'what should happen to them', any: [/\b(only|leave|stay|skip|except|not|don'?t|keep|exclude|without)\b/i], missing: 'Say what Claude should do with the unpaid ones.' },
          { label: 'where Claude can look it up', any: [/invoice[- ]?list|\.csv|\bcolumn\b|\bthe list\b/i], missing: 'How should Claude know which ones are paid? Tell it where that is written.' },
        ],
        hint: 'Say which invoices may move, which ones stay, and in which file Claude can see the difference.',
        answer: 'In step 2, move only the paid invoices and leave the unpaid ones where they are. invoice-list.csv shows which ones are paid.',
        pieces: ['In step 2,', 'move only the paid invoices', 'and delete the unpaid ones.', 'and leave the unpaid ones where they are.', 'invoice-list.csv shows which ones are paid.'],
        piecesAnswer: [0, 1, 3, 4],
        avoid: [{ any: [/\bdelete\b(?! (nothing|none))/i], say: 'Careful! Nobody asked to delete anything. The unpaid invoices should simply stay.' }],
        reply: '  Read 1 file (ctrl+o to expand)\n---\n Ready to code?\n Here is Claude\'s plan:\n  1. Create the folder archive/january\n  2. Move the 19 paid January invoices into it\n     5 unpaid invoices stay: 1007, 1011, 1015, 1016, 1022\n  3. Write the new places into invoice-list.csv\n---',
        good: 'The plan is corrected, and not a single file has moved yet.',
      },
      {
        kind: 'choice', at: 'claude', menu: true, mode: 'plan',
        say: 'Read the new plan once more. 19 invoices move, 5 stay, and you know their numbers. It fits what you asked for.',
        ask: 'Would you like to proceed?',
        options: [
          { t: PROCEED[0], ok: true, say: 'You checked the plan, so Claude can do the work alone. "Manually approve edits" would be fine too.' },
          { t: PROCEED[1], ok: true, say: 'You will see each file change before it is made. After such a careful check, auto mode would be fine too.' },
          { t: PROCEED[2], say: 'What would you change? The plan now does what you asked. At some point, good is good.' },
        ],
      },
    ],
  };

  P['ch12-l05'] = {
    title: 'Stop, go back, say it better',
    takeaway: 'Press Esc early, go back with `/rewind`, and remember that some things cannot be undone.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'auto', busy: true,
        say: 'You wanted the draft for June made shorter. But look: Claude is working on the newsletter from May, which went out weeks ago. Do not wait until it is finished. Stop it now.',
        screen: '❯ Make the newsletter shorter.\n● Update(newsletter-may.txt)\n  ⎿  Added 6 lines, removed 21 lines\n● Next I will shorten the introduction.\n✻ Working… (8s)',
        keys: [['esc'], ['ctrl+c']],
        accept: [],
        wrongKeys: { 'shift+tab': 'Shift+Tab changes the mode for what comes next. It does not stop the work.' },
        nearly: [
          { match: [/^\/?(stop|cancel|wait|no|halt)\b/], say: 'Claude is busy, so your message would wait in line. Use a key, not a message.' },
          { match: [/^(esc|escape)$/], say: 'Right key! Do not type its name, press it. Empty the line first, or tap the button below.' },
        ],
        hint: 'It is the key in the top left corner of your keyboard.',
        answer: { keys: ['esc'] },
        reply: '∷ Interrupted · What should Claude do instead?',
        good: 'Claude stops at once. What it has done so far stays, so there is still something to repair.',
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Claude has already shortened the May newsletter. Go back to the moment before your message, so that the file looks as it did before.',
        accept: ['/rewind', '/undo', '/checkpoint'],
        keys: [['esc', 'esc']],
        wrongKeys: {
          'ctrl+c': 'Nothing is running any more. Here Ctrl+C would lead you out of Claude Code.',
          'shift+tab': 'That changes the mode. The May newsletter would stay damaged.',
        },
        nearly: [
          { match: [/^\/clear$/], say: 'That empties the conversation, but the May newsletter stays damaged.' },
          { match: [/^(undo|revert|put|restore|go back)\b/], say: 'Asking works too, but then Claude repairs it from memory. Claude Code has saved the old file for you: use the command.' },
        ],
        hint: 'A slash and the button on an old tape recorder that takes you back. Or press the key from the last step two times.',
        answer: '/rewind',
        reply: '---\n  Rewind\n    Make the newsletter shorter.\n    newsletter-may.txt +6 -21\n  ❯ 1. Restore code and conversation\n    2. Restore conversation\n    3. Restore code\n---\n(You choose number 1. The May newsletter is back, and your message is in the line again.)',
        good: '"Code" simply means your files here. Choice 1 brings back both the files and the conversation.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'Your first message was "Make the newsletter shorter." The folder has `newsletter-may.txt` (already sent) and `newsletter-june.txt` (the draft). Say it again, so that Claude cannot pick the wrong one.',
        needs: [
          { label: 'the right file', any: [/june/i], missing: 'Two files have "newsletter" in their name. Say which one you mean.' },
          { label: 'what to do with it', any: [/\b(short|shorter|shorten|cut|half|words|trim|reduce)\b/i], missing: 'Say what should happen to the draft.' },
          { label: 'what is off limits', any: [/\bmay\b.{0,80}\b(alone|untouched|not|sent|as it is|unchanged)\b/i, /\b(don'?t|do not|leave|keep|not)\b.{0,80}\b(may|other|anything else)\b/i, /\b(nothing else|only)\b/i],
            missing: 'Good, now it finds the right file. Add one sentence that protects the old newsletter.' },
        ],
        hint: 'Name the month of the draft, say what should happen to it, and say what must be left alone.',
        answer: 'Make newsletter-june.txt shorter. Do not touch newsletter-may.txt, it has already been sent.',
        pieces: ['Make newsletter-june.txt shorter.', 'Make both newsletters shorter.', 'Do not touch newsletter-may.txt.'],
        piecesAnswer: [0, 2],
        avoid: [{ any: [/\bboth\b/i], say: 'The May newsletter has been sent. There is no point in changing it now.' }],
        reply: '● Update(newsletter-june.txt)\n  ⎿  Added 5 lines, removed 18 lines\n● The June newsletter is now about half as long. I did not touch newsletter-may.txt.',
        good: 'The repair took one key, one command and one better sentence.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['Tomorrow Claude will clean up the folder `old-letters`. It will rename and delete many files with terminal commands, and `/rewind` does **not** bring those back.',
          'What do you ask Claude for today, before the clean-up starts?'],
        needs: [
          { label: 'your way back', any: [/\b(copy|copies|backup|back up|duplicate)\b/i], missing: '`/rewind` will not help here. What else would bring the files back?' },
          { label: 'of what', any: [/old[- ]?letters|\b(whole|entire|this|the) folder\b/i], missing: 'Say which folder.' },
          { label: 'nothing else for now', any: [/\b(before|yet|first|nothing else|only)\b|\b(don'?t|do not|without) (delete|rename|move|touch|change|clean|deleting|renaming)/i],
            out: '● I made the copy and then deleted 212 old letters.',
            missing: 'Claude went straight on with the clean-up. Say that nothing is deleted or renamed for now.' },
        ],
        avoid: [{ any: [/(?<!n't |not |before you |before )\b(delete|clean up|remove) (all|the old|everything|old)/i], say: 'Not yet. First you want a way back.' }],
        hint: 'You want a second set of the files, and you want the clean-up to wait. Say which folder you mean.',
        answer: 'Make a copy of the folder old-letters and call it old-letters-backup. Do not delete or rename anything yet.',
        pieces: ['Make a copy of the folder old-letters', 'and call it old-letters-backup.', 'Delete the old letters.', 'Do not delete or rename anything yet.'],
        piecesAnswer: [0, 1, 3],
        reply: '● I copied old-letters to old-letters-backup: 640 files in both folders.\n  I have not deleted or renamed anything.',
        good: 'Now the clean-up can go wrong, and you lose ten minutes, not ten years of letters.',
      },
    ],
  };
})(window.PRACTICE);
