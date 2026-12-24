// data/practice2.js: "Try it" exercises for floor 2 (ch11, ch03, ch02, ch04).
//
// Format and writing rules: docs/practice-authoring.md. Checked by
// scripts/audit/practice.cjs. Screens and answers follow real Claude Code
// v2.1.355 sessions in a small office folder (2026-12-22), shortened where a
// line says so.
window.PRACTICE = window.PRACTICE || {};
(function (P) {
  const NO_CHANGES = /\b((don'?t|do not|without|not) (change|changing|edit|editing|touch|touching|make|making|modify|alter|correct|fix)|(no|any) (changes|edits)|(only|just) (list|show|look|read|tell|report|compare)|change nothing|nothing should change)\b/i;
  const CLAUDE_MD = /claude\.?md\b/i;
  const VOICE = /voice(\.md|[- ]?(file|guide))|brand\/voice|business[- ]?brain/i;

  // ── ch11 Slash Commands & Workflow ──────────────────────────────────────

  P['ch11-l01'] = {
    title: 'Three moments, three commands',
    takeaway: 'You do not have to learn the list. Know what you want to happen, type `/`, and read what Claude Code offers.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: ['You and Claude have worked on the new price list all morning, and you are **not finished**. The conversation is very long now, and the answers are getting vague.',
          'Make the conversation shorter, but stay in it: Claude must still know which prices you decided.'],
        screen: '❯ So the Team plan stays at 49 euros. Next: the Premium plan.\n● Which Premium plan do you mean? We discussed several.',
        accept: ['/compact', /^\/compact \S/],
        nearly: [
          { match: [/^\/(clear|new|reset)\b/], say: 'That gives you an empty conversation. Claude would forget every price you decided this morning. You want it shorter, not empty.' },
          { match: [/^\/(exit|quit)$/], say: 'You are not finished yet. There is a command that shortens the conversation while you stay in it.' },
          { match: [/^\/(rewind|undo)$/], say: 'That goes back to an earlier point, and you would lose the newest decisions.' },
          { match: [/^\/context/], say: 'Good for a look: it shows how full the conversation is. But it does not make anything shorter.' },
        ],
        hint: 'Think of the small powder box in a handbag, or a car that needs little space. Put a slash in front of that word.',
        answer: '/compact Keep the prices we decided',
        pieces: ['/clear', '/compact Keep the prices we decided', '/exit'],
        piecesAnswer: [1],
        reply: '  ⎿  Compacted (ctrl+o to see full summary)',
        good: 'Claude replaced the long talk with a summary. You can add what matters most after the command, for example "Keep the prices we decided".',
      },
      {
        kind: 'choice', at: 'claude', menu: true, mode: 'auto',
        say: 'Next you want to start a big job. First you want to know how much of your plan you have already used this week. You do not remember the command, so you type `/us` and look at the list.',
        screen: '❯ /us',
        ask: 'Which line do you pick?',
        options: [
          { t: '/usage: Show session cost, plan usage, and activity stats', ok: true, say: 'A slash and two letters were enough. The list explains each command.' },
          { t: '/usage-credits: Configure usage credits or request them from your admin when you hit a limit', say: 'That one is about getting more once you have reached a limit. You only want to see where you are.' },
          { t: '/focus: Toggle focus view: just your prompt, summary, and response', say: 'That changes how the screen looks. It says nothing about how much you have used.' },
        ],
        reply: '  Current session\n  ███████                 37% used\n  Current week (all models)\n  ██                      10% used\n(shortened)',
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Kenji calls about the newsletter. You wrote it with Claude yesterday, in **another** conversation. Claude Code is open. Get the list of your earlier conversations.',
        accept: ['/resume', '/continue', /^\/resume \S/],
        nearly: [
          { match: [/^\/(rewind|undo)$/], say: 'That goes back inside the conversation you are in now. The newsletter is in a different one.' },
          { match: [/^claude /], say: 'That is what you type in the ordinary terminal. You are already inside Claude Code, so use a command with a slash.' },
          { match: [/^\/(clear|new|reset)$/], say: 'That opens an empty conversation. You want an old one.' },
          { match: [/^\/(history|sessions?|open|back)$/], say: 'Good guess, but the command has another name. It means "carry on after a break".' },
        ],
        hint: 'A slash, and the English word for "carry on after a break". It starts with "re".',
        answer: '/resume',
        pieces: ['/rewind', '/clear', '/resume'],
        piecesAnswer: [2],
        reply: '  Resume session\n  ❯ Newsletter for customers\n    1 day ago\n    New price list\n    2 minutes ago\n(shortened)',
        good: 'Nothing is lost. You pick the newsletter, and Claude knows all about it again.',
      },
    ],
  };

  P['ch11-l02'] = {
    title: 'A first CLAUDE.md, and what it got wrong',
    takeaway: '`/init` writes a good first draft from the files. Only you know what the files do not say.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: ['The folder `kedash-support` is full of reply templates and price lists, but it has no `CLAUDE.md` yet. So you explain the same things to Claude every morning.',
          'Let Claude Code look at the folder and write a first draft.'],
        accept: ['/init', /^\/init \S/],
        nearly: [
          { match: [/^\/memory$/], say: 'That opens a `CLAUDE.md`, but it does not write one for you. You want Claude to look at the files and make a draft.' },
          { match: [/^init$/], say: 'Right word. Commands start with a slash.' },
          { match: [/^\/(start|setup|create|new-project|initialize|initialise)\b/], say: 'Good idea, but the name is shorter: the first four letters of "initialize".' },
          { match: [/claude\.md/], say: 'Asking in your own words works too. But there is a ready-made command for exactly this. Use that one.' },
        ],
        hint: 'A slash, and the beginning of the word "initial". Four letters.',
        answer: '/init',
        pieces: ['/memory', '/init', '/help'],
        piecesAnswer: [1],
        reply: '● Write(CLAUDE.md)\n  ⎿  Wrote 32 lines to CLAUDE.md\n● I created CLAUDE.md. This is a small customer-support workspace, not a software project.',
        good: 'Claude read the files and wrote a description of the folder. Now it is your turn to read.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'You know something that no file says: since May you send parcels from the new warehouse, and nobody may use the old shipping letter any more. Read the draft.',
        screen: 'CLAUDE.md (shortened)\n  1  prices.csv: current plan prices\n  2  templates/: reply templates (refund.md, shipping.md,\n     shipping-new.md)\n  3  faqs/: opening hours in English and French\n  4  internal-notes/: never quote these to customers',
        ask: 'Which line will cause trouble?',
        options: [
          { t: 'The line about the templates', ok: true, say: 'It lists the old and the new shipping letter as if both were fine. Claude could not know: it sees two files, not your new warehouse.' },
          { t: 'The line about the prices', say: 'That one is right. Claude found the price list and described it.' },
          { t: 'The line about the internal notes', say: 'That one is right, and useful. You would have written it yourself.' },
          { t: 'None. Claude read all the files, so it must be right', say: 'It read the files, but not your mind. Compare the draft with what only you know: the old shipping letter.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: 'Repair the draft. In `CLAUDE.md`, Claude should learn that `shipping-new.md` is the right letter and that `shipping.md` is out of date.',
        needs: [
          { label: 'which file to correct', any: [CLAUDE_MD, /\bthe draft\b/i], missing: 'Say where Claude should write this down. Otherwise it only holds for this conversation.' },
          { label: 'the right letter', any: [/shipping[- ]?new|new (shipping )?(letter|template|one)/i], missing: 'Say which letter is the right one now.' },
          { label: 'what is wrong with the old one', any: [/\b(old|outdated|out of date|out-of-date|no longer|not any ?more|never|(don'?t|do not|not) use|stop using|instead of|ignore|retired|replaced)\b/i],
            out: '● I added a note about shipping-new.md. shipping.md is still listed as a template.',
            missing: 'The old letter is still on the list, so Claude may still use it. Say what is wrong with it.' },
        ],
        avoid: [{ any: [/\bdelete\b.{0,20}\bshipping\.md|\bboth\b/i], say: 'Careful. You only want to correct the instructions. Nobody asked to delete a letter or to use both.' }],
        hint: 'Three parts: the file with the instructions, the letter that counts today, and what is wrong with the other one.',
        answer: 'In CLAUDE.md, say that shipping letters always use templates/shipping-new.md. The file shipping.md is out of date, never use it.',
        pieces: ['In CLAUDE.md,', 'say that shipping letters always use shipping-new.md.', 'Use both letters.', 'The file shipping.md is out of date, never use it.'],
        piecesAnswer: [0, 1, 3],
        reply: '● Update(CLAUDE.md)\n  ⎿  Added 2 lines, removed 1 line\n      2 -templates/: reply templates (refund.md, shipping.md,\n      2 -shipping-new.md)\n      2 +templates/: reply templates (refund.md, shipping-new.md)\n      3 +shipping.md is out of date. Never use it.',
        good: 'From now on, every new conversation in this folder starts with the right letter.',
      },
    ],
  };

  P['ch11-l03'] = {
    title: 'A strange folder, a ready recipe',
    takeaway: 'Look what is there before you build something new, and ask what it does before you run it.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: ['Sarah is on holiday, and you must write her Friday report. You opened Claude Code in **her** folder.',
          'Maybe she saved a recipe for it. Saved recipes are called skills. See which ones this folder has.'],
        accept: ['/skills'],
        nearly: [
          { match: [/^\/skill$/], say: 'Almost. You want to see more than one.' },
          { match: [/^\/help$/], say: 'That shows the commands of Claude Code itself. You are looking for recipes that people like Sarah made.' },
          { match: [/^\/agents$/], say: 'That is about helpers that work on the side. You want the saved recipes.' },
          { match: [/^(skills|\/list-skills|\/recipes?)$/], say: 'Close. A slash, and then the name for these recipes in the plural.' },
        ],
        hint: 'A slash, and what a trained person has: a good carpenter has many of them.',
        answer: '/skills',
        pieces: ['/agents', '/skills', '/help'],
        piecesAnswer: [1],
        reply: '  Skills\n  ❯ ✔ refund-reply     project · < 20 tokens\n    ✔ weekly-report    project · < 20 tokens\n(shortened)',
        good: '"weekly-report" sounds right. "project" means that it is stored in this folder.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'The list only shows a name. Before you run something that a colleague made, find out what `weekly-report` does, and what it does **to your files**.',
        needs: [
          { label: 'which recipe', any: [/weekly[- ]?report/i], missing: 'Say which one you mean. There are two on the list.' },
          { label: 'what it does', any: [/\bwhat\b.{0,60}\b(do|does|is|happens)\b|\b(explain|describe|how)\b/i], missing: 'Ask Claude to tell you what it does.' },
          { label: 'which files it changes', any: [/\b(files?|chang\w*|overwrit\w*|writes?|touch\w*|edits?|modif\w*|delet\w*)\b/i],
            out: '● weekly-report builds the Friday report from tickets.csv.',
            missing: 'Good to know, but does it change anything in Sarah\'s folder? Ask that too.' },
        ],
        avoid: [{ any: [/^(please )?(run|start|use|do|make|execute)\b(?!.{0,60}\bbefore\b)/i, /\b(then|and) (run|start) it\b/i, /\brun it now\b/i], say: 'Too early. It is not your folder, and you do not know what the recipe does. Ask first.' }],
        hint: 'Name the recipe and ask two things: what is its job, and what happens to the documents here.',
        answer: 'What does the skill weekly-report do, and which files does it change? Do not run it yet.',
        pieces: ['What does weekly-report do,', 'Run it now.', 'and which files does it change?', 'Do not run it yet.'],
        piecesAnswer: [0, 2, 3],
        reply: '● The weekly-report skill builds a Friday report from tickets.csv. I didn\'t run it.\n  - tickets.csv: read only, not changed.\n  - report.md: overwritten with the new numbers. Any existing content is lost.',
        good: 'Read the last line again. That is why you ask first.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['Tania from Finance still needs **last** week\'s numbers. They are in `report.md`, and the skill `weekly-report` writes over that file.',
          'Tell Claude what to do, in the right order, so that Tania keeps her numbers and you get your report.'],
        needs: [
          { label: 'the old file', any: [/report\.md|\bold (report|file|numbers)\b|last week/i], missing: 'Which file would be lost? Name it.' },
          { label: 'how to keep it', any: [/\b(copy|copies|backup|back up|duplicate|rename|save (it|report))\b|\b(another|different|new) name\b/i], out: '● Write(report.md)\n● The report for this week is ready.', missing: 'The new report is there, and last week\'s numbers are gone. Say how the old file is kept.' },
          { label: 'then the recipe', any: [/\b(run|use|start|then|after)\b.{0,60}\b(weekly[- ]?report|skill|recipe|it)\b/i], missing: 'Tania is safe. Now you also need your own report.' },
        ],
        avoid: [{ any: [/^(please )?(run|use|start) (the )?(skill |recipe )?(weekly[- ]?report|skill|recipe)\b(?!.*\b(after|but first|first)\b)/i], say: 'Careful with the order. If the skill runs first, the old numbers are gone before anybody copies them.' }],
        hint: 'Two steps: first save the file that would be lost, then let the recipe do its work.',
        answer: 'Copy report.md to report-last-week.md. Then run the skill weekly-report.',
        pieces: ['Run the skill weekly-report at once.', 'Copy report.md', 'to report-last-week.md.', 'Then run the skill weekly-report.'],
        piecesAnswer: [1, 2, 3],
        reply: '● I copied report.md to report-last-week.md.\n● Skill(weekly-report)\n● Write(report.md)\n● The report for this week is in report.md.',
        good: 'Tania keeps her numbers, and your report has the form that the team knows.',
      },
    ],
  };

  P['ch11-l04'] = {
    title: 'Old job done, new job next',
    takeaway: 'A new job gets an empty conversation and a clear first message.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'accept',
        say: 'All morning you worked with Claude on the new refund rules. Four files are changed and checked. Three small jobs are left on your list.',
        ask: 'For which one do you start a **new** conversation?',
        options: [
          { t: 'Count last week\'s open tickets for Jordan', ok: true, say: 'It has nothing to do with refund rules. The old conversation would only get in the way.' },
          { t: 'Translate the four changed files into French', say: 'Claude still knows which four files you mean and what changed in them. Stay where you are.' },
          { t: 'Check that all four files now say "14 days"', say: 'That is the last part of the same job. Claude knows the files and the new rule. Stay where you are.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'accept',
        say: 'The refund rules are done, translation included. Now it is time for Jordan\'s tickets. Get an empty conversation, without leaving Claude Code.',
        accept: ['/clear', '/new', '/reset', /^\/clear \S/],
        nearly: [
          { match: [/^\/compact/], say: 'That is for a long job that goes on. Here the job is finished, and even a summary of the refund rules does not help with tickets.' },
          { match: [/^\/(exit|quit)$/], say: 'That works, but then you have to start Claude Code again. There is a quicker way.' },
          { match: [/ticket|jordan/], say: 'Wait. Four files of refund rules are still in this conversation. Start with an empty one first.' },
        ],
        hint: 'A slash, and what the weather report calls a sky without clouds.',
        answer: '/clear',
        pieces: ['/compact', '/resume', '/clear'],
        piecesAnswer: [2],
        reply: '@welcome',
        good: 'An empty page. If you ever need the refund talk again, `/resume` brings it back.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['Now the first message. Jordan wants to know: how many **open** tickets do we have for each topic? The list is in `tickets.csv`.',
          'One more thing: ticket 83 is only a test. It must not be counted.'],
        screen: 'tickets.csv\n  ticket  topic   status\n  81      login   open\n  82      refund  closed\n  83      login   open\n  88      refund  open',
        needs: [
          { label: 'where to look', any: [/tickets?\.csv|\bticket (list|file)\b/i], missing: 'The conversation is empty, so Claude does not know which list you mean. Name the file.' },
          { label: 'what to count', any: [/\bopen\b/i], missing: 'Say which tickets count. Jordan does not care about the closed ones.' },
          { label: 'sorted by topic', any: [/\b(topics?|subjects?|login|categor\w*)\b/i], missing: 'You would get one number for everything. Jordan wants a number for each topic.' },
          { label: 'what to leave out', any: [/\b83\b|\btest\b/i],
            out: '● There are 3 open tickets:\n  login: 2\n  refund: 1',
            missing: 'One login ticket too many: Claude counted the test. Nobody told it to leave ticket 83 out.' },
        ],
        avoid: [{ any: [/\b(delete|remove) (ticket )?(#|no\.? ?)?83\b(?! from (the|your) (count|result|numbers?))/i], say: 'Ticket 83 should stay in the list. It just should not be counted. Say "leave out" and nothing gets deleted.' },
          { any: [/refund rules/i], say: 'That job is finished. Keep it out of the new conversation.' }],
        hint: 'Name the list, say what to count and how to group it, and mention the one that is only a test.',
        answer: 'Read tickets.csv and count the open tickets for each topic. Leave out ticket 83, it is only a test.',
        pieces: ['Read tickets.csv', 'and count the open tickets for each topic.', 'Leave out ticket 83, it is only a test.', 'Then go on with the refund rules.'],
        piecesAnswer: [0, 1, 2],
        reply: '  Read 1 file\n● Excluding ticket 83, there are two open tickets:\n  login: 1 (ticket 81)\n  refund: 1 (ticket 88)',
        good: 'The job, the place and the limit in two sentences. Jordan can have her numbers.',
      },
    ],
  };

  P['ch11-l05'] = {
    title: 'Share your recipe with Stan',
    takeaway: 'A plugin packs your work for people in other folders. Look inside before you share one, and before you install one.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'You have a skill, a saved recipe, that writes good answers to refund requests. It lives in the shared folder `kedash-support`. Now everybody wants it.',
        ask: 'For whom do you need a plugin?',
        options: [
          { t: 'Stan. His team works in a different folder', ok: true, say: 'He does not have your folder, so he does not have the recipe. A plugin brings it to him, and later your updates too.' },
          { t: 'Jordan. She works in the same shared folder as you', say: 'Then she has the recipe already. Everybody who opens this folder with Claude Code can use it.' },
          { t: 'Yourself, so that the recipe becomes official', say: 'It already works for you. A plugin is for people who do not have your folder.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['You do not have to build a plugin by hand. Ask Claude. The folder has two skills: `refund-reply` and `weekly-report`. Stan only needs the refund answers.',
          'Call the plugin `kedash-support`.'],
        needs: [
          { label: 'which skill', any: [/refund[- ]?(reply|repl|answer|skill)/i], missing: 'There are two skills in this folder. Say which one goes into the package.' },
          { label: 'what it should become', any: [/\bplug-?in\b/i], missing: 'Say what Claude should make out of it.' },
          { label: 'the name', any: [/kedash[- ]?support/i], missing: 'Give the plugin its name. Everybody will see it in front of the command.' },
        ],
        avoid: [{ any: [/\b(both|all|every)\b.{0,20}\bskills?\b|\b(and|plus|with|include|including) (the )?(skill )?weekly/i], say: 'Stan only needs the refund answers. Your weekly report would not work in his folder.' }],
        hint: 'Name the one recipe that Stan needs, the kind of package you want, and what it should be called.',
        answer: 'Turn my skill refund-reply into a plugin called kedash-support. Leave weekly-report out.',
        pieces: ['Turn my skill refund-reply', 'and weekly-report', 'into a plugin', 'called kedash-support.', 'Leave everything else out.'],
        piecesAnswer: [0, 2, 3, 4],
        reply: '● I created the plugin with refund-reply as its skill. weekly-report is left out.\n  One thing to check: the letter templates/refund.md begins with\n  "Dear Ms. Novak". That looks like a real customer name.\n  I copied it as it is.\n(shortened)',
        good: 'The package is there. But read what Claude noticed.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: 'Ms. Novak is a real customer, and the plugin may travel far. Stan is waiting for it. Tell Claude what to do with her name before you share the plugin.',
        needs: [
          { label: 'whose name', any: [/novak|(customer|her|real) ?'?s? name/i], missing: 'Say which name you mean.' },
          { label: 'what stands there instead', any: [/\[[^\]]+\]|placeholder|\bcustomer name\b|\b(general|neutral)\b|dear customer|\b(remove|delete|take out)\b/i], missing: 'Say what should stand there, so that the letter still works for everybody.' },
          { label: 'where', any: [/plug-?in|refund\.md|\b(letter|template|everywhere|all files)\b/i], missing: 'Say where Claude should change it.' },
        ],
        avoid: [{ any: [/(change|swap|replace).{0,40}(with|to|by) (mr|mrs|ms)\.? (?!novak)[a-z]/i], say: 'Another name is still a name. The letter is for every customer, so leave a gap.' }],
        hint: 'Say whose details must go, what kind of gap should be left, and in which package.',
        answer: 'In the plugin, replace the name Ms. Novak with [customer name].',
        pieces: ['In the plugin,', 'replace the name Ms. Novak', 'with Ms. Weber.', 'with [customer name].'],
        piecesAnswer: [0, 1, 3],
        reply: '● Update(kedash-support/skills/refund-reply/templates/refund.md)\n      1 -Dear Ms. Novak,\n      1 +Dear [customer name],\n● There is no other customer name in the plugin.',
        good: 'No customer data in something that gets passed on. Today it is Stan, next month it is ten people.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'The other way round: a stranger writes to you. "Free plugin that answers all your customer emails! Just install it." You work on an office computer.',
        ask: 'What do you do?',
        options: [
          { t: 'Do not install it. Show it to Marcus from IT first', ok: true, say: 'A plugin can run commands on your computer with your rights. Only take one from people you trust.' },
          { t: 'Install it and remove it again if it is bad', say: 'By then it may have done its work. A plugin can run commands on your computer from the first minute.' },
          { t: 'Install it. A plugin only contains text', say: 'Not only. It can also bring small automatic actions that run on your computer.' },
        ],
      },
    ],
  };

  P['ch11-l06'] = {
    title: 'Check the offer before it goes out',
    takeaway: 'Look at what really changed, then ask for a second check with fresh eyes. Claude\'s summary is not the proof.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'accept',
        say: ['An offer for the customer Northcliff goes out in ten minutes. You asked Claude for one new price, and it says that it is done.',
          'Do not take its word for it. Let Claude Code show you what is different in the file. The folder uses git, so this works.'],
        screen: '❯ In offer.md, the Basic plan now costs 21.00 a month.\n● The Basic plan in offer.md is now 21.00 a month.',
        accept: ['/diff'],
        nearly: [
          { match: [/^\/(code-review|review)\b/], say: 'That looks for mistakes in program code. First you just want to see the changed lines with your own eyes.' },
          { match: [/^\/(rewind|undo)$/], say: 'You do not know yet if anything is wrong. Look first.' },
          { match: [/^(diff|\/difference|\/changes|\/compare)$/], say: 'Close. It is a slash and a short form of "difference".' },
        ],
        hint: 'A slash, and the first four letters of the word for "what is not the same".',
        answer: '/diff',
        pieces: ['/rewind', '/diff', '/clear'],
        piecesAnswer: [1],
        reply: ' 1 file changed +1 -2\n offer.md\n---\n      1  Offer for Northcliff\n      2\n      3 -Basic plan: 19.00 a month\n      4 -Setup is included.\n      3 +Basic plan: 21.00 a month\n      4  Team plan: 45.00 a month\n      5  Valid until 30 June.\n---',
        good: 'Lines with a minus are gone. Lines with a plus are new.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'accept',
        say: 'Count the lines with a minus and the lines with a plus.',
        ask: 'Can the offer go out?',
        options: [
          { t: 'No. The promise that setup is included has disappeared', ok: true, say: 'Two lines went out and only one came in. Claude\'s summary did not mention it, but the comparison shows it.' },
          { t: 'Yes. The new price is right', say: 'The price is right. But there are two lines with a minus and only one with a plus. What was in the second one?' },
          { t: 'No. The date is wrong', say: 'The line with the date has no minus and no plus, so it is the same as before. Look at the lines with a minus.' },
        ],
        reply: '❯ Put the line about setup back.\n● Update(offer.md)\n  ⎿  Added 1 line\n      4 +Setup is included.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto', clear: true,
        say: ['The line is back. For the last check you started a new conversation, so Claude looks at the offer with fresh eyes.',
          'The right prices are in `prices.csv`. Let Claude find out if every price in `offer.md` is correct. It should only report.'],
        screen: '@welcome',
        needs: [
          { label: 'the offer', any: [/offer/i], missing: 'Say which text should be checked. This conversation is empty.' },
          { label: 'what to compare it with', any: [/prices?\.csv|price ?list|prices file/i], missing: 'Claude needs something to compare with. Where are the right prices?' },
          { label: 'the job: find differences', any: [/\b(compare|check|match\w*|differ\w*|wrong|mismatch\w*|verify|same|correct|mistakes?|errors?)\b/i], missing: 'Say what Claude should look for.' },
          { label: 'only report', any: [NO_CHANGES, /\b(list|tell me|show|report|which|is|are|does|do)\b/i], missing: 'Say what you want to get back: a list of the differences.' },
        ],
        avoid: [{ any: [/(?<!(don'?t|do not|not|without|never) )\b(correct|fix|change|update|repair|adjust) (it|them|every|all|any|the (offer|wrong|prices?|numbers?)|offer|prices?\.csv)\b/i], say: 'Claude could correct in the wrong direction. Let it only report, and decide yourself.' }],
        hint: 'Name both files, ask for a comparison, and ask for a list of what is not the same.',
        answer: 'Compare offer.md with prices.csv. List every number that does not match. Do not change anything.',
        pieces: ['Compare offer.md with prices.csv.', 'Check my English.', 'List every number that does not match.', 'Fix all numbers.'],
        piecesAnswer: [0, 2],
        reply: '  Read 2 files\n● One number does not match:\n  - offer.md, line 5: the Team plan costs 45.00 a month.\n    prices.csv says 49.00.\n  The Basic plan matches at 21.00 a month. I didn\'t change any files.',
        good: 'Nobody had looked at the Team price. One question saved you a wrong offer.',
      },
    ],
  };

  // ── ch03 CLAUDE.md & Context Management ─────────────────────────────────

  P['ch03-l01'] = {
    title: 'Say it once, not every morning',
    takeaway: 'Rules that always count go into `CLAUDE.md`. Claude reads it at the start of every conversation, but it is an instruction, not a lock.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'You write replies to customers with Claude every day. This morning you said three things to it.',
        ask: 'Which one belongs in `CLAUDE.md`, the file with your standing instructions?',
        options: [
          { t: '"Never mention our internal notes to a customer."', ok: true, say: 'That counts for every reply, today and next year. Write it down once.' },
          { t: '"Ticket 88 is urgent, please do it first."', say: 'That counts for one morning. Tomorrow the line would only be in the way.' },
          { t: '"Make this reply two sentences shorter."', say: 'That is about one reply. It belongs in your message, not in the standing instructions.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: 'Let Claude write the rule down so that every future conversation knows it. The notes are in the folder `internal-notes`.',
        needs: [
          { label: 'where to write it', any: [CLAUDE_MD, /standing instructions/i], missing: 'Claude would follow the rule today and forget it tomorrow. Say in which file it should be written.' },
          { label: 'what it is about', any: [/internal[- ]?notes?/i], missing: 'Say what customers must not hear about.' },
          { label: 'the limit itself', any: [/\b(never|not|don'?t|no|keep .{0,40} (secret|private|internal|out))\b/i], missing: 'Say clearly what must not happen.' },
        ],
        avoid: [{ any: [/\b(only )?(for|in) this (reply|ticket|answer)|\bjust (today|this once|for today)\b/i], say: 'The rule should always count, not only today. Leave that part out.' }],
        hint: 'Name the file with the standing instructions, and give Claude the rule in one sentence.',
        answer: 'Add this rule to the CLAUDE.md in this folder: Never mention anything from internal-notes to a customer.',
        pieces: ['Add this rule to the CLAUDE.md in this folder:', 'Only for this reply:', 'Never mention anything', 'from internal-notes to a customer.'],
        piecesAnswer: [0, 2, 3],
        reply: '● Update(CLAUDE.md)\n  ⎿  Added 1 line\n      3  - Prices come only from prices.csv.\n      4 +- Never mention anything from internal-notes to a customer.\n● I added the rule to the project\'s CLAUDE.md.',
        good: 'Tomorrow you just write "reply to ticket 88", and the rule is already there.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Diana from Compliance has a question: "One folder holds medical files of employees. By law, Claude must **never** open it. Is a line in `CLAUDE.md` enough?"',
        ask: 'What do you tell her?',
        options: [
          { t: '"No. Claude usually follows that file, but we need a real lock. I will ask Marcus from IT."', ok: true, say: 'There are permission rules for that. They block the folder, whatever Claude decides. You will meet them in a later chapter.' },
          { t: '"Yes. Claude reads the file every time, so nothing can happen."', say: 'Claude reads it and usually follows it. "Usually" is not enough when the law says never.' },
          { t: '"Yes, if we write it in capital letters."', say: 'Louder letters do not turn an instruction into a lock.' },
        ],
      },
    ],
  };

  P['ch03-l02'] = {
    title: 'Claude forgot your rule',
    takeaway: 'In a very long conversation, early rules get lost. Put them in `CLAUDE.md` and start fresh between jobs.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'At nine o\'clock you told Claude: never use the word "cheap". Since then it has read 40 files with you. Now it is eleven.',
        screen: '❯ Write one sentence about the Basic plan.\n● Our cheap Basic plan has everything a small team needs.',
        ask: 'What has most likely happened?',
        options: [
          { t: 'Your rule got lost among everything that came after it', ok: true, say: 'It was one sentence at the very beginning, and 40 files came on top of it.' },
          { t: 'Claude decided that your rule was wrong', say: 'Claude did not argue with your rule. It lost sight of it among 40 files.' },
          { t: 'Claude does not understand the word "never"', say: 'It understood, and it followed the rule for two hours. Then too much other text came on top.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Do not guess. Claude\'s memory for one conversation is like a desk, and there is only so much space on it. Let Claude Code show you how full the desk is.',
        accept: ['/context', '/context all'],
        nearly: [
          { match: [/^\/(usage|cost|stats)$/], say: 'That shows how much of your plan you have used. You want to know how full this one conversation is.' },
          { match: [/^\/memory$/], say: 'That opens the files with your instructions. It does not show how full the conversation is.' },
          { match: [/^\/(compact|clear|new|reset)\b/], say: 'You are already cleaning up. First have a look at how full it is.' },
          { match: [/^\/(status|desk|space|window)$/], say: 'Not that one. The lesson has a special name for this desk: the ... window.' },
        ],
        hint: 'The lesson calls the desk "the ... window". Put a slash in front of the missing word.',
        answer: '/context',
        pieces: ['/usage', '/context', '/memory'],
        piecesAnswer: [1],
        reply: '  ⎿  Context usage\n     {{model}}\n     352.6k/400k tokens (88%)\n     Memory files: 1.4k (0.4%)\n     Messages: 311k (78%)\n     Free space: 14.4k (4%)\n(shortened)',
        good: 'The desk is 88 percent full, and nearly all of it is your long conversation ("Messages").',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['You have ten more texts to write today, and none of them may say "cheap". You will start a new conversation for them.',
          'Before you do, make sure that the rule is on the desk from the first minute, today and next week. Tell Claude where to write it.'],
        needs: [
          { label: 'the file that is always read', any: [CLAUDE_MD], out: '● Understood, I will not use that word.', missing: 'In this conversation, perhaps. The next one starts empty. Which file does Claude read at every start?' },
          { label: 'the word', any: [/cheap/i], missing: 'Say which word you mean.' },
          { label: 'the limit', any: [/\b(never|not|don'?t|avoid|no|without|ban(ned)?|forbid(den)?)\b/i], missing: 'Say clearly that the word must not be used.' },
        ],
        avoid: [{ any: [/\b(all|the) (40 )?files (in|into|to)\b|all 40/i], say: 'Then every new conversation starts with a full desk. Only write down what counts every time.' }],
        hint: 'Name the file with your standing instructions, and give the rule in one short sentence.',
        answer: 'Add this rule to the CLAUDE.md in this folder: Never use the word "cheap".',
        pieces: ['Add this rule', 'to the CLAUDE.md in this folder:', 'and add all 40 files too:', 'Never use the word "cheap".'],
        piecesAnswer: [0, 1, 3],
        reply: '● Update(CLAUDE.md)\n  ⎿  Added 1 line\n      5 +- Never use the word "cheap".',
        good: 'Now type `/clear` or open a new session. The desk is empty, and the rule is on it.',
      },
    ],
  };

  P['ch03-l03'] = {
    title: 'Clean out CLAUDE.md',
    takeaway: 'Every line is read every time. Keep what always matters, and point to the rest.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'The `CLAUDE.md` of your team has grown and grown. Test each line with one question: would Claude do something **wrong** without it?',
        screen: 'CLAUDE.md (shortened)\n  1  Replies to customers of the ticket system.\n  2  Never change prices.csv without asking.\n  3  Kedash moved to Harbour Street in 1998. The founder\n     painted the first office herself.\n  4  faqs/ = public pages, internal-notes/ = not for customers',
        ask: 'Which line can go?',
        options: [
          { t: 'The one about the move in 1998', ok: true, say: 'A nice story, but no reply gets worse without it. Claude would still read it every single time.' },
          { t: 'The one about prices.csv', say: 'Without it, Claude might change a price while it tidies up. This line earns its place.' },
          { t: 'The one about the folders', say: 'Without it, Claude might show internal notes to a customer. A short map is useful.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['Further down, somebody pasted the whole voice guide: four pages about how Kedash writes. You only need it for texts to customers.',
          'Tell Claude to move the guide into its own file, `voice-guide.md`. But `CLAUDE.md` must still say **when** to open that file.'],
        needs: [
          { label: 'what to move', any: [/voice|guide/i], missing: 'Say which part should move.' },
          { label: 'move it out', any: [/\b(move|put|take|cut|extract|transfer|shift|place)\b/i], missing: 'Say what should happen to the four pages.' },
          { label: 'a pointer that stays', any: [/\b(line|pointer|point|link|refer\w*|note|mention|sentence|say(s|ing)?|tell|read|open)\b/i],
            out: '● I moved the voice guide to voice-guide.md. CLAUDE.md no longer mentions it.',
            missing: 'Now nobody tells Claude that the guide exists. Leave one line behind that points to it.' },
          { label: 'when Claude should read it', any: [/\b(customers?|clients?|before|when(ever)?)\b/i], missing: 'Say when Claude should open the guide. Otherwise it opens it too often, or never.' },
        ],
        avoid: [{ any: [/\b(delete|remove|throw away) (the )?(whole )?(voice )?guide\b(?! from)/i], say: 'Do not throw the guide away. You need it for every text to a customer. It just has to live somewhere else.' }],
        hint: 'First say where the four pages go. Then say what one sentence should stay behind, and for which kind of work it counts.',
        answer: 'Move the voice guide out of CLAUDE.md into voice-guide.md. Leave one line in CLAUDE.md: read voice-guide.md before you write a text for customers.',
        pieces: ['Move the voice guide', 'Delete the voice guide.', 'out of CLAUDE.md into voice-guide.md.', 'Leave one line in CLAUDE.md:', 'read it before you write a text for customers.'],
        piecesAnswer: [0, 2, 3, 4],
        reply: '● Write(voice-guide.md)\n● Update(CLAUDE.md)\n● I moved the voice guide into a new file, voice-guide.md. CLAUDE.md now has this line at the end:\n  "Read voice-guide.md before you write a text for customers."',
        good: 'Four pages became one line. The guide is still there on the days you need it.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: ['Stan did it another way. His rules for letters are in a small file in the folder `.claude/rules`. At the top it says: only for files in `templates/`.',
          'He starts a new conversation and complains: "Claude has not read my rules!" Then you open one of the templates.'],
        screen: '❯ Open templates/refund.md and tell me the first word.\n  Read 1 file\n  ⎿  Loaded .claude/rules/customer-replies.md\n● The first word is "Dear".',
        ask: 'What do you tell Stan?',
        options: [
          { t: '"It works. Claude reads your rules when it opens one of the templates."', ok: true, say: 'Look at the line that starts with "Loaded". Until then, the rules take up no space at all.' },
          { t: '"Your file is broken. Copy the rules into `CLAUDE.md`."', say: 'Look at the screen again. The line "Loaded" shows that Claude did read his rules, at the right moment.' },
          { t: '"You must remind Claude of the rules each time."', say: 'No need. Look at the line "Loaded" on the screen: it happened by itself.' },
        ],
      },
    ],
  };

  P['ch03-l04'] = {
    title: 'A new rule for the whole team',
    takeaway: 'The team file holds rules that count for everyone, in exact words. Your own taste goes in your own file.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'Ten colleagues share the folder `kedash-support` and its `CLAUDE.md`. One new line changes how Claude works for all of them. Three people sent you a suggestion.',
        ask: 'Which one do you accept?',
        options: [
          { t: 'Tania: "Prices come only from `prices.csv`."', ok: true, say: 'It counts for everybody, it is short, and it names the exact file.' },
          { t: 'Stan: "Always answer me in French."', say: 'Then Claude would answer all ten colleagues in French. This is a personal wish, and it belongs in Stan\'s own file.' },
          { t: 'Kenji: "The password for the ticket system is on line 12."', say: 'Never. Everybody who gets this folder would also get the password.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['Jordan suggests: "Use the refund template and be careful with dates." Good idea, but too vague. One colleague promised a customer "by Tuesday", and it went wrong.',
          'The template is `templates/refund.md`. The agreed words are "within 14 days". Tell Claude to add the rule to the team file, in exact words.'],
        needs: [
          { label: 'the team file', any: [CLAUDE_MD, /team file/i], missing: 'Say where the rule goes, so that it counts for all ten colleagues.' },
          { label: 'the exact template', any: [/refund\.md/i], missing: '"The refund template" could be any file. Give its exact name.' },
          { label: 'the exact words', any: [/\b(14|fourteen) days\b/i],
            out: '● Added to CLAUDE.md:\n  "Refunds: use templates/refund.md and be careful with dates."',
            missing: '"Careful" means something different to each of ten people. Give the exact words that are allowed.' },
        ],
        avoid: [{ any: [/\bbe careful\b/i], say: 'What does "careful" mean? Ten people, ten answers. Say exactly which words are allowed.' }],
        hint: 'Name three things: the file with the team rules, the exact file of the template, and the words that a customer may read.',
        answer: 'Add this to the CLAUDE.md in this folder: for refunds, use templates/refund.md and say "within 14 days". Never promise a date.',
        pieces: ['Add this to the CLAUDE.md in this folder:', 'for refunds, use templates/refund.md', 'be careful with dates.', 'and say "within 14 days".', 'Never promise a date.'],
        piecesAnswer: [0, 1, 3, 4],
        reply: '● Update(CLAUDE.md)\n  ⎿  Added 1 line\n      4 +- Refunds: use templates/refund.md and say "within 14 days".\n      4 + Never promise a date.\n● I added this line to the project CLAUDE.md.',
        good: 'Nobody has to guess any more. Let one colleague read the line before you share it.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['You prefer short answers. That is only your taste, but you want it in **all** your folders, not just in this one.',
          'Tell Claude which file the wish goes into. The team must not notice anything.'],
        needs: [
          { label: 'which file', any: [/~[\/\\]\.claude|\bhome (folder|directory)\b|\b(personal|global|private)\b.{0,20}(claude|file|instructions)|\bmy own\b.{0,20}(claude|file)|(claude|file).{0,30}\ball (of )?my (folders|projects)/i],
            out: '● Update(CLAUDE.md)\n● I added the wish to the CLAUDE.md of the team folder.',
            missing: 'There are several files with that name, and Claude took the one of the team. Say that you mean the one in your home folder.' },
          { label: 'your wish', any: [/\b(short|shorter|brief|concise)\b/i], missing: 'Say how you want your answers.' },
        ],
        avoid: [{ any: [/claude\.local/i], say: 'That file counts for you, but only in this one folder. You want the wish in all of them.' }],
        hint: 'The file has the same name as the one of the team, but it lives in another place: with you, not in the shared folder.',
        answer: 'Add this to my personal file ~/.claude/CLAUDE.md: Keep your answers short.',
        pieces: ['Add this to CLAUDE.local.md:', 'Add this to my personal file', '~/.claude/CLAUDE.md:', 'Keep your answers short.'],
        piecesAnswer: [1, 2, 3],
        reply: '● Update(~/.claude/CLAUDE.md)\n  ⎿  Added 1 line\n      2 +- Keep your answers short.\n● This counts for you in every folder on this computer. The team file has not changed.',
        good: 'Your taste stays with you, and the team keeps its own rules.',
      },
    ],
  };

  // ── ch02 Business Brain ─────────────────────────────────────────────────

  P['ch02-l01'] = {
    title: 'Make it sound like Kedash',
    takeaway: 'Claude writes well, but it does not know your company. Write down what makes you different, and let Claude read it.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'The ticket list was slow this morning, and your clients want to know what happened. Claude\'s text could come from any company in the world.',
        screen: '❯ Write two sentences about the problem this morning for our clients.\n● We apologise for any inconvenience caused by the recent service\n  disruption. Our team is working hard to improve your experience.',
        ask: 'You start a file `voice.md` about how Kedash writes. Which line would have helped here?',
        options: [
          { t: '"Say what happened, when, and what it means for the client."', ok: true, say: 'Claude can follow that. It asks for facts, and it leaves no room for empty phrases.' },
          { t: '"We are friendly, professional and innovative."', say: 'Every company says that. Claude would write exactly the same text again.' },
          { t: '"Kedash is proud of its long history."', say: 'Nice, but it does not tell Claude how to write about a slow ticket list.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['The line is now in `voice.md`. Ask again: two sentences for your clients. This time, let Claude read the file first.',
          'The facts: the ticket list was slow from 9:10 to 9:40. It is fixed. No tickets were lost.'],
        needs: [
          { label: 'the file about your voice', any: [VOICE, /\bvoice\b/i], missing: 'Claude does not open the file by itself yet. Tell it to read it.' },
          { label: 'when it happened', any: [/9[:.]10|9[:.]40|half an hour|30 minutes/i],
            out: '● The ticket list was slow this morning. It is working again.',
            missing: 'Your file asks for "when", and Claude does not know the time. Give it the facts.' },
          { label: 'that nothing was lost', any: [/\b(lost|lose|missing|safe|gone|losing)\b/i], missing: 'What does it mean for the client? That is the first thing they will worry about. Give Claude that fact too.' },
        ],
        hint: 'Name the file with the writing rules. Then give the times, and the good news about the tickets.',
        answer: 'Read voice.md. Then write two sentences for our clients: the ticket list was slow from 9:10 to 9:40, it is fixed, and no tickets were lost.',
        pieces: ['Read voice.md.', 'Say sorry many times.', 'Write two sentences for our clients: the ticket list was slow', 'from 9:10 to 9:40, it is fixed,', 'and no tickets were lost.'],
        piecesAnswer: [0, 2, 3, 4],
        avoid: [{ any: [/sorry many times|apologi[sz]e (a lot|many times)/i], say: 'More apologies do not help the client. Facts do. Take that part out.' }],
        reply: '  Read 1 file\n● The ticket list was slow from 9:10 to 9:40 this morning, and it is fixed. No tickets were lost, so your ticket list is complete.',
        good: 'Same Claude, same question. The difference is one file and three facts.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Stan is excited: "Let\'s copy the whole company drive into the Business Brain! 20 years of documents!"',
        ask: 'What do you answer?',
        options: [
          { t: '"Let\'s start with one page about our voice, and add what we miss."', ok: true, say: 'One page that is right beats 20 years of papers that contradict each other.' },
          { t: '"Great. The more Claude knows, the better."', say: 'In 20 years there are many old prices and old rules. Claude cannot tell which ones still count.' },
          { t: '"Yes, but only the files with customer data."', say: 'Please not those. Private data of customers and passwords do not belong in there at all.' },
        ],
      },
    ],
  };

  P['ch02-l02'] = {
    title: 'The guide that nobody opened',
    takeaway: 'Give each fact its place, and put a line in `CLAUDE.md` that says which file to read, and when.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['You are filling your new Business Brain folder. In the last meeting, Kedash decided: "We will not build a mobile app." Sales keeps asking about it.',
          'Choose **one** file from the list, and tell Claude what to write into it.'],
        screen: '.business-brain/\n  brand/voice.md           how we write\n  clients/overview.md      who our clients are\n  product/decisions.md     what we decided, and why\n  team/glossary.md         our special words',
        needs: [
          { label: 'the right file', any: [/decisions?(\.md)?\b/i], missing: 'Which file? Read the list again: what kind of fact is this?' },
          { label: 'what it is about', any: [/\bapp\b/i], missing: 'Say what the decision was about.' },
          { label: 'what was decided', any: [/\b(no|not|never|against|won'?t|don'?t|without|ruled out|rejected)\b/i], missing: 'Yes or no? Next month, somebody will read this without having been in the meeting.' },
        ],
        avoid: [
          { any: [/overview|voice|glossary/i], say: 'One fact, one place. This is a decision about the product, so next month you would look for it there.' },
          { any: [/\ball (four )?files\b/i], say: 'If the decision changes one day, you will forget to correct one of the four. One fact, one place.' },
        ],
        hint: 'Look for the file that keeps what was settled, and why. Then say what Kedash will leave alone.',
        answer: 'Add to product/decisions.md: We will not build a mobile app.',
        pieces: ['Add to product/decisions.md:', 'Add to clients/overview.md:', 'We will not build', 'a mobile app.'],
        piecesAnswer: [0, 2, 3],
        reply: '● Update(.business-brain/product/decisions.md)\n  ⎿  Added 1 line\n      6 +- We will not build a mobile app.\n● Would you like to add the date and the reason?',
        good: 'Good question from Claude: add the date and the reason, because somebody will ask again.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['The folder is finished, but Claude still writes "unfortunately", and your `voice.md` forbids that word. The reason: Claude does not open the folder by itself. Nobody told it to.',
          'Have a line added to `CLAUDE.md`. It should say **which file** to read, and **for which work**. The file is `.business-brain/brand/voice.md`.'],
        needs: [
          { label: 'where the line goes', any: [CLAUDE_MD], missing: 'Which file does Claude read at the start of every conversation? That is where the line has to go.' },
          { label: 'which file to read', any: [/voice/i], missing: 'Say which file Claude should open.' },
          { label: 'for which work', any: [/\b(customers?|clients?|texts?|letters?|emails?|repl(y|ies)|writ\w+)\b/i],
            out: '● Added to CLAUDE.md: "See .business-brain/brand/voice.md."',
            missing: 'A line that only names the file is easy to skip. Say for which work Claude should read it.' },
        ],
        avoid: [{ any: [/\b(copy|paste|put|move)\b.{0,30}\b(whole|entire|content|contents|everything)\b/i], say: 'Do not copy the guide itself into `CLAUDE.md`. Then Claude reads all of it every time. One line that points to it is enough.' }],
        hint: 'Name the file that Claude reads every morning, the file with the writing rules, and the kind of work it is for.',
        answer: 'Add a line to CLAUDE.md: before you write any text for customers, read .business-brain/brand/voice.md.',
        pieces: ['Add a line to CLAUDE.md:', 'Copy the whole guide.', 'before you write any text for customers,', 'read .business-brain/brand/voice.md.'],
        piecesAnswer: [0, 2, 3],
        reply: '● Update(CLAUDE.md)\n  ⎿  Added 1 line\n      4 +- Before you write any text for customers, read .business-brain/brand/voice.md.\n● I added the line to the project\'s CLAUDE.md, as the last bullet.',
        good: 'Now the guide has a signpost.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'You want to be sure that the signpost works.',
        ask: 'How do you test it?',
        options: [
          { t: 'Start a new conversation, ask for a customer text, and see if Claude opens the guide', ok: true, say: 'A new conversation knows nothing but `CLAUDE.md`, just like the one your colleague starts tomorrow.' },
          { t: 'Ask in this conversation: "Do you know our voice guide?"', say: 'Of course it says yes. You have just talked about it. A new conversation is the honest test.' },
          { t: 'Look if the line is in `CLAUDE.md`', say: 'It is. But you want to know if Claude also follows it. Try it with a real text.' },
        ],
        reply: '(new conversation)\n❯ Write two sentences for clients who cannot log in. The login is slow today.\n  Read 1 file\n● Today, logging in to your account is slow, so you may not be able to get in right now. (…)\n  I followed the voice guide in .business-brain/brand/voice.md.',
      },
    ],
  };

  P['ch02-l03'] = {
    title: 'Where does this wrong price come from?',
    takeaway: 'An old Business Brain gives wrong answers that sound sure. Ask for the source, and clean up regularly.',
    steps: [
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['Jordan is about to send this letter. You stop her: the Basic plan has not cost 17 euros for a year!',
          'Do not just correct the letter. Find out where Claude got this price. Otherwise the next letter is wrong too.'],
        screen: '❯ Write one sentence about the Basic plan for a new customer.\n● The Basic plan costs 17 euros a month and is ready to use today.',
        needs: [
          { label: 'what you are asking about', any: [/\b(17|seventeen)\b|\bprices?\b|\bcosts?\b|\bnumber\b/i], missing: 'Say what looks wrong to you. There is more than one fact in that sentence.' },
          { label: 'the source', any: [/\b(where|which|what) .{0,50}\b(files?|from|source|document|find|found|read|get|got|says?)\b|\bwhere\b|\bsource\b/i], missing: 'Ask where it comes from. You want to repair the cause, not only this letter.' },
        ],
        avoid: [{ any: [/^(please )?(correct|change|fix|write|replace|set)\b(?!.*\b(where|which file|source)\b)/i, /^correct the letter\b/i], say: 'That repairs one letter. Tomorrow the same old price comes back. Ask where it comes from first.' }],
        hint: 'Name the detail that is wrong, and ask Claude in which document it is written.',
        answer: 'Which file does the price of 17 euros come from?',
        pieces: ['Correct the letter.', 'Which file', 'does the price of 17 euros', 'come from?'],
        piecesAnswer: [1, 2, 3],
        reply: '  Searched for 1 pattern, read 2 files\n● The 17 euros come from .business-brain/product/decisions.md:\n  "Basic plan costs 17 euros a month."\n  But prices.csv lists it at 19.00 monthly, so one of the two files is out of date.',
        good: 'Claude did nothing wrong. It read your own file, and nobody had updated it.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['`prices.csv` is the live list, and Tania keeps it up to date. The line with 17 euros is in `.business-brain/product/decisions.md`.',
          'If you only write 19 there, it is wrong again at the next price change. Have the line repaired so that this cannot come back.'],
        needs: [
          { label: 'which file to repair', any: [/decisions|business[- ]?brain/i], missing: 'Say where the old line stands.' },
          { label: 'where the price really lives', any: [/prices?\.csv|price list|live list/i], out: '● Update(.business-brain/product/decisions.md)\n      9 +- Basic plan costs 19 euros a month.', missing: 'Right for today. At the next change you have two places again. Point to the list that Tania looks after.' },
          { label: 'what happens to the old price', any: [/\b(remove|delete|take out|replace|drop|cut|instead of|instead|swap|change|point|refer|see)\b/i], missing: 'Say what should happen to the line with the old price.' },
        ],
        avoid: [{ any: [/\b(to|with|by|says?) 19\b/i], say: 'Right for today. At the next price change you have two places again, and somebody forgets one.' }],
        hint: 'The price should stand in one place only. Say which line goes, and where a reader should look for the number.',
        answer: 'In .business-brain/product/decisions.md, replace the line about 17 euros with: "For prices, see prices.csv."',
        pieces: ['In .business-brain/product/decisions.md,', 'replace the line about 17 euros', 'with 19 euros.', 'with: "For prices, see prices.csv."'],
        piecesAnswer: [0, 1, 3],
        reply: '● Update(.business-brain/product/decisions.md)\n      9 -- Basic plan costs 17 euros a month.\n      9 +- For prices, see prices.csv.',
        good: 'Now the price stands in one place, and Tania looks after it. This mistake cannot come back.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'If one fact was old, there may be more. Ask Claude to go through the folder `.business-brain` and find everything that is old or does not fit together. **You** decide later what is right, so nothing may change now.',
        needs: [
          { label: 'where to look', any: [/business[- ]?brain/i], missing: 'Say which folder Claude should go through.' },
          { label: 'what to look for', any: [/\b(old|outdated|out of date|out-of-date|contradict\w*|conflict\w*|inconsisten\w*|(not|n'?t) (fit|match|agree)|stale|expired|wrong|disagree)\b/i], missing: 'Say what kind of problem you are looking for.' },
          { label: 'only look, do not change', any: [NO_CHANGES], missing: 'Claude might tidy up on its own and choose the wrong one of two facts. Say clearly that nothing may change.' },
        ],
        avoid: [{ any: [/\b(and|then|please) (fix|correct|repair|update|clean) (it|them|everything|all|up)\b/i], say: 'Claude cannot know which of two facts is the right one. Let it make a list, and decide yourself.' }],
        hint: 'Name the folder, say what kind of facts you are hunting, and make clear that this is only an inspection.',
        answer: 'Read all files in .business-brain and list everything that is old or contradicts another file. Do not change anything.',
        pieces: ['Read all files in .business-brain', 'and list everything that is old or contradicts another file.', 'Then fix it.', 'Do not change anything.'],
        piecesAnswer: [0, 1, 3],
        reply: '  Read 3 files\n● Nothing was changed. I found one contradiction:\n  - Mobile app. decisions.md says "we decided against a mobile app."\n    strategy.md says "The mobile app comes out this summer."\n    Nothing records that the decision was reversed.\n(shortened)',
        good: 'Only a person at Kedash can say which one is true. Do this check every few months, and give each file an owner.',
      },
    ],
  };

  // ── ch04 The Memory Framework ───────────────────────────────────────────

  P['ch04-l01'] = {
    title: 'Who told Claude to do that?',
    takeaway: 'Claude also keeps notes of its own. They stay on your computer, so firm rules belong in `CLAUDE.md`.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: ['Since last week, Claude puts the order number in the first line of each refund letter. Everybody likes it. But you checked `CLAUDE.md`, the Business Brain and your skills: the rule is not written anywhere.',
          'You only remember that you corrected Claude once, last Tuesday.'],
        ask: 'Where does Claude know it from?',
        options: [
          { t: 'From its own notes. It wrote your correction down', ok: true, say: 'This is called auto-memory. Claude may note a correction that will help later, and it reads those notes at the start.' },
          { t: 'It remembers last Tuesday\'s conversation', say: 'A new conversation starts empty. Something must have been written down.' },
          { t: 'It is a coincidence', say: 'Every day for a week? No. You corrected it once, and Claude made a note.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'You want to see these notes with your own eyes, and to know where you can correct or delete them. Open the place for that.',
        accept: ['/memory'],
        nearly: [
          { match: [/^\/context/], say: 'That shows how full the conversation is. You want to read what Claude wrote down.' },
          { match: [/^\/(notes?|auto-?memory|remember|memories)$/], say: 'Very close. The name is one word: what you lose when you forget things.' },
          { match: [/^\/(skills|config|init|resume)$/], say: 'Not there. You are looking for the things that Claude remembers.' },
          { match: [/^memory$/], say: 'Right word. Commands start with a slash.' },
        ],
        hint: 'A slash, and what an elephant is famous for having.',
        answer: '/memory',
        pieces: ['/context', '/skills', '/memory'],
        piecesAnswer: [2],
        reply: '  Memory\n    Auto-memory  on\n    User instructions      Saved in ~/.claude/CLAUDE.md\n    Project instructions   Checked in at ./CLAUDE.md\n  ❯ Open auto-memory folder\n---\n(You open the folder and find the note:)\n  Refund letters: put the order number in the first line.',
        good: 'There it is. These are ordinary text files. You can change them or delete them.',
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['Jordan works in the same shared folder, on her own computer. Her Claude does **not** put the order number first, because Claude\'s own notes stay on your computer.',
          'From now on, all refund letters should look the same. Tell Claude where to write the rule, and what it says.'],
        needs: [
          { label: 'the file that everybody shares', any: [CLAUDE_MD], out: '  Wrote 1 memory\n● Noted. I will keep doing that.', missing: 'That is a note on your computer again. Jordan does not have it. Which file travels with the folder?' },
          { label: 'the order number', any: [/order (number|no\b|nr)/i], missing: 'Say what must stand in the letter.' },
          { label: 'where it stands', any: [/\b(first|top|start|starts|begin|begins|beginning)\b/i], missing: 'Say in which place of the letter it belongs.' },
        ],
        avoid: [{ any: [/~[\/\\]\.claude|home folder|my personal/i], say: 'That file counts for you in all your folders, but Jordan never sees it.' }],
        hint: 'Name the file with the instructions of the shared folder. Then give the rule: what stands where in each letter?',
        answer: 'Add this rule to the CLAUDE.md in this folder: Refund letters start with the order number in the first line.',
        pieces: ['Remember for me:', 'Add this rule to the CLAUDE.md in this folder:', 'Add this rule to ~/.claude/CLAUDE.md:', 'Refund letters start', 'with the order number in the first line.'],
        piecesAnswer: [1, 3, 4],
        reply: '● Update(CLAUDE.md)\n  ⎿  Added 1 line\n      7 +- Refund letters start with the order number in the first line.',
        good: 'This file travels with the folder. From her next session on, Jordan\'s Claude does it too.',
      },
    ],
  };

  P['ch04-l02'] = {
    title: 'Three notes, three places',
    takeaway: 'Ask who needs it, how often, and for how long. Then put it in one place only.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'Three notes are on your desk. The first one: the seven work steps for the Friday report. Somebody has pasted them into `CLAUDE.md`.',
        ask: 'Where do they belong?',
        options: [
          { t: 'In a skill, a saved recipe that you call on Fridays', ok: true, say: 'Seven steps, one kind of job, every week. The rest of the time they are not in the way.' },
          { t: 'They can stay in `CLAUDE.md`', say: 'Then Claude reads them for every letter from Monday to Thursday too, and nobody needs them there.' },
          { t: 'In the Business Brain, next to the voice guide', say: 'That is for knowledge about your company. These are steps to follow, and Claude Code has a better place for steps.' },
        ],
      },
      {
        kind: 'choice', at: 'claude',
        say: 'The second note: "No changes to the website until 30 May." All ten colleagues who share this folder need to know it.',
        ask: 'Where does it go?',
        options: [
          { t: 'In the shared `CLAUDE.md`, with the end date. On 31 May you delete it', ok: true, say: 'It is only true for a while, but everybody needs it now. The date reminds you to take it out again.' },
          { t: 'In your auto-memory: tell Claude to remember it', say: 'Your colleagues do not see the notes on your computer, and no note disappears by itself on 31 May.' },
          { t: 'In a skill', say: 'A skill is a recipe for a job. This is a fact that everybody must know until a certain day.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['The third note is **only for you**, and only in this folder: Jordan is on holiday until 12 June, and until then you send difficult cases to Sarah.',
          'Do not leave it to Claude\'s own notebook. Put it in the file for your own additions to this folder, `CLAUDE.local.md`, where you can see it and delete it again.'],
        needs: [
          { label: 'your own file', any: [/claude[. ]local/i],
            out: '● Got it. I will send difficult cases to Sarah.',
            missing: 'That sounds good, but where is it written? Name your own file, so that you can find the line again.' },
          { label: 'who takes over', any: [/sarah/i], missing: 'Say who gets the difficult cases now.' },
          { label: 'until when', any: [/12(th)?( of)? june|june (the )?12|12\/0?6|0?6\/12|12\.0?6/i],
            missing: 'Without an end date, Claude would still send cases to Sarah in autumn. Say how long this is true.' },
        ],
        avoid: [{ any: [/(?<!local\.md.*)(?<!local.*)\bclaude\.md\b/i], say: 'Ten people share that file, and this note is only for you. Your own file has the word "local" in its name.' }],
        hint: 'Name your own file for this folder. Then say who takes the cases, and the last day on which this is true.',
        answer: 'Add this to CLAUDE.local.md: Jordan is on holiday until 12 June. Until then, difficult cases go to Sarah.',
        pieces: ['Add this to CLAUDE.md:', 'Add this to CLAUDE.local.md:', 'Jordan is on holiday', 'until 12 June.', 'Until further notice,', 'Difficult cases go to Sarah.'],
        piecesAnswer: [1, 2, 3, 5],
        reply: '● Write(CLAUDE.local.md)\n  ⎿  Wrote 2 lines to CLAUDE.local.md\n      1 - Jordan is on holiday until 12 June.\n      2   Until then, difficult cases go to Sarah.',
        good: 'Only you need it, and you know where it is. On 13 June you open the file and delete the line.',
      },
    ],
  };
})(window.PRACTICE);
