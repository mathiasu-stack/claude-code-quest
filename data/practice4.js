// data/practice4.js: "Try it" exercises for floor 4 and the lobby bench (ch13, ch14, ch15, ch16, ch17).
//
// Format and writing rules: docs/practice-authoring.md. Checked by
// scripts/audit/practice.cjs. Commands, error texts and menus follow real
// Claude Code v2.1.355 sessions (2026-12-22): connection commands and menus,
// permission rules, hooks, helpers, background sessions, /loop, /goal and
// `claude -p` were all run. Screens that could not be run here follow
// code.claude.com/docs and say "(shortened)" or are described in brackets.
window.PRACTICE = window.PRACTICE || {};
(function (P) {
  const ONLY_LOOK = /\b((don'?t|do not|without|not|never) (\w+ ){0,3}(change|changing|close|closing|answer|answering|edit|editing|touch|touching|reply|replying|write|writing|delete|deleting|modify)|no changes|(only|just) (list|show|look|read|tell|name)|(list|show|look|read) only|read[- ]only|change nothing)\b/i;
  const HELPERS = /\b(sub-?agents?|agents?|helpers?)\b/i;

  // ── ch13 Connections (MCP) ──────────────────────────────────────────────

  P['ch13-l01'] = {
    title: 'Let Claude look into the room planner',
    takeaway: 'Claude sees your folder, not your other programs. An MCP server is the connection that opens one of them.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: ['Linda asks: "Which meeting rooms are free on Thursday?" The answer is not in your folder. It is in the room planner, an online program that changes all day.',
          'You ask Claude, and this comes back.'],
        screen: '❯ Which meeting rooms are free on Thursday?\n● I could not find anything about meeting rooms in this folder, and I am not connected to a room planner.',
        ask: 'What is the best way to help Claude, today and next week?',
        options: [
          { t: 'Connect the room planner to Claude Code', ok: true, say: 'Once it is connected, Claude can look up the rooms itself whenever you ask. Such a connection is called an MCP server.' },
          { t: 'Copy the planner into a text file', say: 'That works for five minutes. As soon as somebody books a room, your file is wrong.' },
          { t: 'Tell Claude to try harder', say: 'Claude cannot see the planner, however hard it tries. It might even start to guess.' },
        ],
      },
      {
        kind: 'command', at: 'shell',
        say: ['Marcus from IT has checked the connection and sends you a note with its name and address. It is an online service, so the way to reach it is `http`. Fill in the pattern from the help page.'],
        screen: "Marcus's note\n  name:     planner\n  address:  https://planner.kedash.example/mcp\n\nThe help page\n  claude mcp add --transport http <name> <address>",
        accept: [/^claude mcp add (?=.*(?:-t|--transport) http\b)(?:(?:-t|--transport) http |(?:-s|--scope) (?:local|user) )*planner (?:(?:-t|--transport) http |(?:-s|--scope) (?:local|user) )*https:\/\/planner\.kedash\.example\/mcp\/?(?: (?:-t|--transport) http| (?:-s|--scope) (?:local|user))*$/],
        nearly: [
          { match: [/<|>/], say: 'The words in pointed brackets are gaps. Put the name and the address from the note there, without the brackets.' },
          { match: [/^claude mcp add (?:(?:-t|--transport) http )?planner$/], out: "error: missing required argument 'commandOrUrl'", say: 'Claude Code knows the name now, but not where to find it. Add the address from the note.' },
          { match: [/^claude mcp add (?:-t|--transport) http https?:\/\/\S+$/], out: "error: missing required argument 'commandOrUrl'", say: 'The name is missing. It comes before the address.' },
          { match: [/^claude mcp add planner https?:\/\/\S+$/], out: "Warning: The command looks like a URL, but is treated as a stdio server because --transport wasn't set.\n(shortened)", say: 'Claude Code now thinks the address is a program on your own computer. Say that it is an online service: `--transport http`.' },
          { match: [/^claude mcp add .*https?:\/\/\S+ planner/], say: 'The name and the address have changed places. The name comes first.' },
          { match: [/^claude mcp add .*--scope project/, /^claude mcp add .*-s project/], say: 'That would switch it on for the whole team. That is the next lesson. For now, leave out the scope.' },
          { match: [/^claude mcp add .*planner/], say: 'Close. Compare it with the note, letter by letter: the name, then the full address.' },
          { match: [/^\/mcp/], say: 'That works inside Claude Code and shows the connections you have. This one has to be added first, out here in the terminal.' },
        ],
        hint: 'Copy the pattern, and replace each gap in pointed brackets with a line from the note.',
        answer: 'claude mcp add --transport http planner https://planner.kedash.example/mcp',
        pieces: ['claude mcp add', '--transport http', '<name>', 'planner', 'https://planner.kedash.example/mcp', 'thursday'],
        piecesAnswer: [0, 1, 3, 4],
        reply: 'Added HTTP MCP server planner with URL: https://planner.kedash.example/mcp to local config',
        good: 'The planner is connected, for you and for this folder. You only do this once.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'manual', menu: true, clear: true,
        say: ['You start Claude Code again and ask the same question. Now Claude can use the planner, but it asks you first.'],
        screen: '❯ Which meeting rooms are free on Thursday?\n---\n Tool use\n  planner - Find Free Rooms Tool: (MCP)\n  day: "2026-12-24"\n About the planner - Find Free Rooms Tool:\n  Find free meeting rooms on a day\n---',
        ask: 'Do you want to proceed?',
        options: [
          { t: 'Yes', ok: true, say: 'It only looks something up, and it is what you asked for. "Don\'t ask again" would be fine here too.' },
          { t: "Yes, and don't ask again for this tool in this project", ok: true, say: 'This tool only looks something up, so there is no need to ask every time. For a tool that books or deletes, keep the question.' },
          { t: 'No', say: 'Read what the tool does: it finds free rooms. It does not book anything. That is exactly what Linda needs.' },
        ],
        reply: '  Called planner (ctrl+o to expand)\n● On Thursday, the planner shows two free rooms:\n  - Room 2: free all day\n  - Room 5: free from 13:00',
      },
    ],
  };

  P['ch13-l02'] = {
    title: 'Share a connection, but not the password',
    takeaway: 'A connection for the team lives in the file `.mcp.json` in the shared folder. Passwords stay out of that file.',
    steps: [
      {
        kind: 'command', at: 'shell', cwd: 'kedash-support',
        say: ['You added the room planner only for yourself. Now everybody who works in the shared folder `kedash-support` needs it.',
          'The option `--scope` decides who gets the connection. Read the list, then add the missing value to the command.'],
        screen: '--scope local     only you, only in this folder\n--scope user      only you, in all your folders\n--scope project   everybody in this folder\n\nclaude mcp add --scope ____ --transport http planner https://planner.kedash.example/mcp',
        accept: [/^claude mcp add (?=.*(?:-t|--transport) http\b)(?=.*(?:-s|--scope) project\b)(?:(?:-t|--transport) http |(?:-s|--scope) project )*planner (?:(?:-t|--transport) http |(?:-s|--scope) project )*https:\/\/planner\.kedash\.example\/mcp\/?(?: (?:-t|--transport) http| (?:-s|--scope) project)*$/],
        nearly: [
          { match: [/(?:-s|--scope) (local|user)\b/], say: 'That connection would be yours alone. Your colleagues would open the folder and find nothing. Look at the third line of the list.' },
          { match: [/(?:-s|--scope) (team|everybody|everyone|all|shared|public)\b/], out: 'Invalid scope: team. Must be one of: local, user, project\n(shortened)', say: 'Right idea, but the list has its own word for "everybody in this folder".' },
          { match: [/____/], say: 'Replace the line with one of the three words from the list.' },
          { match: [/^(--scope )?project$/], say: 'That is the right word. Now put it into the whole command.' },
          { match: [/^claude mcp add (?!.*(-s|--scope))/], say: 'Without `--scope`, the connection is only for you. Add the option.' },
        ],
        hint: 'Which line of the list talks about more than one person? Use its word, and copy the rest of the command.',
        answer: 'claude mcp add --scope project --transport http planner https://planner.kedash.example/mcp',
        pieces: ['claude mcp add', '--scope user', '--scope project', '--scope local', '--transport http', 'planner https://planner.kedash.example/mcp'],
        piecesAnswer: [0, 2, 4, 5],
        reply: 'Added HTTP MCP server planner with URL: https://planner.kedash.example/mcp to project config\nFile modified: .mcp.json\n(shortened)',
        good: 'The connection is now written in the file `.mcp.json` in the shared folder, so it reaches everybody who uses that folder.',
      },
      {
        kind: 'choice', at: 'shell', cwd: 'kedash-support',
        say: ['The planner wants a password, called a key. Stan suggests: "Just type it into `.mcp.json`. Then it works for everybody."',
          'Remember: everybody with access to the folder can read this file, and copies of it stay around for years.'],
        ask: 'What do you write in the shared file?',
        options: [
          { t: '`"Authorization": "Bearer ${PLANNER_KEY}"`', ok: true, say: 'The file only says "use the key named PLANNER_KEY". Each colleague keeps the real key on their own computer.' },
          { t: '`"Authorization": "Bearer kp-8841-tulip-22"`', say: 'Now the real key is in a shared file. If one copy gets out, anybody can use the planner in your name.' },
          { t: 'The real key, and a note: "Please keep secret"', say: 'A note does not lock anything. Leave a named gap in the file and keep the key on each computer.' },
        ],
      },
      {
        kind: 'choice', at: 'claude', menu: true, clear: true,
        say: 'Next morning, Tania opens Claude Code in the shared folder. She calls you: "It asks me something strange. Is that a virus?" You told the team about the planner yesterday.',
        screen: '---\n New MCP server found in this project: planner\n MCP servers may execute code or access system resources. All\n tool calls require approval.\n---',
        ask: 'What should Tania choose?',
        options: [
          { t: 'Use this MCP server', ok: true, say: 'She knows it and she knows who added it. In a normal session, Claude Code asks each person once, so that nobody gets a connection without knowing.' },
          { t: 'Use this and all future MCP servers in this project', say: 'That also says yes to every connection somebody adds later, before she has seen it. Say yes to this one only.' },
          { t: 'Continue without using this MCP server', say: 'The right answer for a connection nobody told her about. This one is the planner you announced.' },
        ],
      },
    ],
  };

  P['ch13-l03'] = {
    title: 'Ask the ticket system, and only look',
    takeaway: 'Use a connection when the answer lives in another program. Say if Claude may only look, and read what a tool does before you say yes.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'manual',
        say: 'Your team keeps customer requests in a ticket system, and it is connected to Claude Code. You have three small jobs on your desk.',
        ask: 'For which job does Claude need the connection?',
        options: [
          { t: 'Find out which customers have been waiting since last week', ok: true, say: 'Only the ticket system knows that, and it changes every hour.' },
          { t: 'Shorten the letter `reminder.txt`', say: 'The letter is in your folder. Claude can read it without any connection.' },
          { t: 'Explain what a delivery note is', say: 'Claude knows that already. No other program is needed.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'manual',
        say: 'Write the message. You want to know which tickets have been open for **more than three days**. Diana from Compliance warns you: nobody may close a ticket or write to a customer by accident.',
        needs: [
          { label: 'where to look', any: [/ticket/i], missing: 'Claude has several places to look. Say that this is about the tickets.' },
          { label: 'which ones', any: [/\b(3|three)\b[^.!?]{0,12}\bdays?\b/i], missing: 'You would get every ticket. Say how long they must have been open.' },
          { label: 'only look', any: [ONLY_LOOK], out: '● Two tickets are older than three days: #481 and #485. I wrote a friendly answer to both customers.',
            missing: 'Diana will not like that. Say that Claude should only look.' },
        ],
        avoid: [{ any: [/(?<!not |n't |without |never |nor |or )\b(close|answer|reply to|closing|answering)\b (them|all|each|every|the)/i], say: 'That is an order to change something. Today you only want a list.' }],
        hint: 'Say what kind of thing to look for, how old it must be, and that nothing should be changed.',
        answer: 'Which tickets have been open for more than three days? Only list them, do not close or answer any.',
        pieces: ['Which tickets have been open', 'for more than three days?', 'Answer them all.', 'Only list them.', 'Be quick.'],
        piecesAnswer: [0, 1, 3],
        reply: '  Called tickets (ctrl+o to expand)\n● Two tickets have been open for more than three days:\n  - #481 Late parcel, 6 days\n  - #485 Wrong invoice, 5 days',
        good: 'Two customers, found in seconds, and nothing has changed in the ticket system.',
      },
      {
        kind: 'choice', at: 'claude', menu: true, mode: 'manual',
        say: 'You ask Claude to prepare an answer for ticket 481, so that you can read it. Then this question appears. Read the line with the name of the tool.',
        screen: '❯ Draft an answer for ticket 481. I will check it first.\n---\n Tool use\n  tickets - Close Ticket Tool: (MCP)\n  id: "481"\n About the tickets - Close Ticket Tool:\n  Close a support ticket\n---',
        ask: 'Do you want to proceed?',
        options: [
          { t: 'Yes', say: 'Read it again: this tool closes the ticket. The customer would never get your answer.' },
          { t: "Yes, and don't ask again for this tool in this project", say: 'Then Claude could close tickets without asking you, today and later. You only wanted a draft.' },
          { t: 'No', ok: true, say: 'You asked for a draft, and this would close the ticket. A connection can do things as well as read, so look at the name of the tool each time.' },
        ],
      },
    ],
  };

  P['ch13-l04'] = {
    title: 'Build a small connection for the canteen',
    takeaway: 'Look for a ready-made connection first. Build your own only for something nobody else has, and keep it small.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'Three colleagues want a connection built for them.',
        ask: 'Which one should you really build yourself?',
        options: [
          { t: 'The canteen menu, which Kedash keeps in its own file', ok: true, say: 'No other company has this file, so nobody has made a connection for it.' },
          { t: 'A well-known online calendar', say: 'Thousands of companies use it, so a ready-made connection very likely exists. Look for it first and save yourself the work.' },
          { t: 'A well-known chat program', say: 'Big programs usually bring their own connection. Look for it first.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['You do not have to program it yourself. Claude writes it, and you say what it should do.',
          'The menu is in the file `menu.csv`. People will ask only one thing: what is the dish on a given day? Nobody should be able to change the menu through this connection.'],
        needs: [
          { label: 'what to build', any: [/\bmcp\b|connection|connector|\bserver\b/i], missing: 'Claude would just read you the menu. Say that you want a connection (an MCP server).' },
          { label: 'where the facts are', any: [/menu/i], missing: 'Where does the connection get its answers from? Name the file.' },
          { label: 'the one question it answers', any: [/\b(dish|meal|lunch|food|what is (there )?to eat|what('s| is) on)\b/i], missing: 'Say which question people will ask.' },
          { label: 'read only', any: [ONLY_LOOK, /\b(only|just)\b[^.!?]{0,25}\bread/i, /\bread[^.!?]{0,15}\bonly\b/i, /(can'?t|cannot|must not|may not|not be able to|nobody|no one)\b[^.!?]{0,30}\bchange/i], out: '● canteen.js has two tools: dish_of_the_day and change_dish.',
            missing: 'Now anybody can swap the soup for ice cream. Say that the connection may only read.' },
        ],
        avoid: [{ any: [/anything else|everything (you|people|they)|whatever|as much as/i], say: 'Keep it small. Every extra ability is one more thing that can go wrong.' }],
        hint: 'Four parts: what Claude should build, the file with the facts, the one question, and that it must not change the file.',
        answer: 'Build a small MCP server in canteen.js that reads menu.csv and answers one question: what is the dish on a given day? It must only read the file.',
        pieces: ['Build a small MCP server in canteen.js', 'that reads menu.csv', 'and answers one question: what is the dish on a given day?', 'Add anything else that could be useful.', 'It must only read the file.'],
        piecesAnswer: [0, 1, 2, 4],
        reply: '● Write(canteen.js)\n● I wrote canteen.js, an MCP server with one tool: it gives you the dish for a day. It only reads menu.csv.\n  To connect it: claude mcp add canteen -- node canteen.js\n  I have not tested it yet.\n(shortened)',
        good: 'One file, one question, no way to change anything. And look at the last sentence: it is not tested yet.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'manual', clear: true,
        say: 'You connected it with the command Claude gave you and opened Claude Code again. The file `menu.csv` says: Thursday, Chicken curry.',
        screen: 'menu.csv\n  Wednesday, Tomato soup\n  Thursday, Chicken curry\n  Friday, Pizza',
        ask: 'How do you find out if the connection works?',
        options: [
          { t: 'Ask "What is for lunch on Thursday? Ask the canteen server." and compare with the file', ok: true, say: 'You know the right answer already, so one question is enough to test it.' },
          { t: 'Ask Claude "Did you build it correctly?"', say: 'Claude just told you that it has not tested it. A question with a known answer is better than an opinion.' },
          { t: 'Tell the whole company and wait for complaints', say: 'Your colleagues are not your test. Try it yourself first; it takes one question.' },
        ],
        reply: '❯ What is for lunch on Thursday? Ask the canteen server.\n  Called canteen (ctrl+o to expand)\n● Lunch on Thursday is chicken curry, according to the canteen server.',
      },
    ],
  };

  // ── ch14 Helpers (subagents) and parallel work ──────────────────────────

  P['ch14-l01'] = {
    title: 'Send a helper through 200 emails',
    takeaway: 'A helper (a subagent) reads a lot and brings back a little. It knows only what is in its order.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: ['Claude can send out a helper, called a subagent. The helper works at its own desk, reads what it needs, and comes back with a short report. Your own conversation stays tidy.'],
        ask: 'Which job is right for a helper?',
        options: [
          { t: 'Read 200 customer emails and find the complaints about late parcels', ok: true, say: 'A lot to read, and a short result. You do not want 200 emails in your own conversation.' },
          { t: 'Correct one typing mistake in `welcome.txt`', say: 'Claude does that in seconds. Explaining it to a helper takes longer than the job.' },
          { t: 'Find the right tone for a delicate letter, together with you', say: 'You will go back and forth many times. That is easier in your own conversation.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'The emails are in the folder `inbox`. Kenji only needs two things: **how many** customers complain about late parcels, and the **three oldest** cases. Ask Claude to send a helper.',
        needs: [
          { label: 'that a helper does it', any: [HELPERS], out: '  Read 200 files (ctrl+o to expand)\n● I read all the emails. Our conversation is now rather full, so I may forget earlier details.',
            missing: 'Claude read all 200 emails itself. Say that a helper (a subagent) should do it.' },
          { label: 'where to look', any: [/\b(inbox|e-?mails?|mails?|messages)\b/i], missing: 'Where should the helper look? Name the folder.' },
          { label: 'what to look for', any: [/\b(late|delay\w*|parcels?|complain\w*|deliver\w*)\b/i], missing: 'Say what the helper should look for.' },
          { label: 'what to bring back', any: [/\b(how many|number|count|total|three|3|oldest|only (report|tell|bring))\b/i], out: '● Here is the report from the helper:\n  Email 1: Mrs. Novak writes that …\n  Email 2: Mr. Brandt writes that …\n(200 more lines)',
            missing: 'The helper brought back everything. Say what the report should contain.' },
        ],
        avoid: [{ any: [/\b(copy|show|bring|give|send) (me )?(all|every|the whole|each)\b/i, /everything you find/i], say: 'Then you would get all the emails back. The point of a helper is a short answer.' }],
        hint: 'Say who should do it, which folder, what to look for, and the two facts that Kenji needs.',
        answer: 'Use a subagent to read the emails in the inbox folder and find complaints about late parcels. Report only how many there are and the three oldest.',
        pieces: ['Use a subagent', 'to read the emails in the inbox folder', 'and find complaints about late parcels.', 'Show me every email.', 'Report only how many there are and the three oldest.'],
        piecesAnswer: [0, 1, 2, 4],
        reply: '● Agent(Find late parcel complaints)\n  ⎿  Backgrounded agent (↓ to manage · ctrl+o to expand)\n● Agent "Find late parcel complaints" finished · 48s\n● 23 customers complain about late parcels. The three oldest:\n  - Mrs. Novak, 2 December\n  - Mr. Brandt, 3 December\n  - Mrs. Osei, 5 December',
        good: '200 emails read, five lines in your conversation. You could even keep working while the helper was busy.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'An hour ago, you told Claude: "Mr. Brandt is my neighbour, he was only testing the address." Still, the helper reported him.',
        ask: 'Why did the helper not know this?',
        options: [
          { t: 'It starts fresh and only knows the order it was given', ok: true, say: 'A helper does not hear your earlier conversation. Put everything that matters into the order.' },
          { t: 'It ignored you', say: 'It never heard you. A helper does not see your conversation, only its order.' },
          { t: 'It was too fast', say: 'Speed is not the reason. Nobody had told this helper about Mr. Brandt.' },
        ],
      },
    ],
  };

  P['ch14-l02'] = {
    title: 'Write a job description for a proofreader',
    takeaway: 'A helper of your own is one small text file: a name, when to use it, what it may use, and how it should work.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: ['You want a helper that checks every text before it goes to customers. It should **find** mistakes, but never change a text by itself.',
          'The job description is a file in the folder `.claude/agents`. One line is still missing: which tools the helper may use.'],
        screen: '.claude/agents/proofreader.md\n---\nname: proofreader\ndescription: Finds spelling mistakes in texts for customers.\n  Use before a text is sent.\ntools: ?\n---\nYou check texts for spelling mistakes.\nList each mistake with its line and the right spelling.',
        ask: 'Which line fits?',
        options: [
          { t: '`tools: Read, Grep, Glob`', ok: true, say: 'Read opens a file. Grep and Glob search in files and for files. None of them can change anything.' },
          { t: '`tools: Read, Edit, Write`', say: 'With Edit and Write, the helper can change the texts. You only want to be told about the mistakes.' },
          { t: 'Leave the line out', say: 'Then the helper gets every tool, including the ones that change and delete. No line means no limit.' },
        ],
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'Kenji read your file and wants to shorten the description.',
        ask: 'Which description helps Claude choose this helper at the right moment?',
        options: [
          { t: '"Finds spelling mistakes in texts for customers. Use before a text is sent."', ok: true, say: 'It says what the helper does and when to call it. Claude reads this line to decide.' },
          { t: '"A very good helper"', say: 'Good at what? Claude would not know when to use it.' },
          { t: '"Helps with everything about texts"', say: 'Then Claude might also send it to write or translate. A narrow job is easier to hand over.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: 'The file is saved, and Claude Code notices it by itself. The invitation for the summer party, `invitation.txt`, goes out in an hour. Give it to **your** helper, not to just any helper.',
        needs: [
          { label: 'the helper, by its name', any: [/proof-?\s?reader/i], out: '● I read invitation.txt and corrected two words.',
            missing: 'Claude did it alone and changed the file. Call your helper by the name in the file.' },
          { label: 'which text', any: [/invitation/i], missing: 'Which text should the helper check? Name the file.' },
        ],
        avoid: [{ any: [/(?<!not |n't )\b(correct|fix|rewrite|improve)\b (it|the|all|every|invitation)/i], say: 'This helper has no tools for changing texts, and you wanted it that way. Ask it to check.' }],
        hint: 'Use the name from the first line of the file, and say which text needs a check.',
        answer: 'Use the proofreader subagent to check invitation.txt',
        pieces: ['Use the proofreader subagent', 'Rewrite the text', 'to check', 'invitation.txt'],
        piecesAnswer: [0, 2, 3],
        reply: '● proofreader(Proofread invitation.txt)\n  ⎿  Backgrounded agent (↓ to manage · ctrl+o to expand)\n● Agent "Proofread invitation.txt" finished · 4s\n● The proofreader found two spelling mistakes in invitation.txt:\n  - Line 2: "welcom" should be "welcome"\n  - Line 3: "untill" should be "until"\n  I haven\'t edited the file. Do you want me to apply the two fixes?',
        good: 'Your helper found both mistakes and changed nothing. The decision is yours.',
      },
    ],
  };

  P['ch14-l03'] = {
    title: 'All at once, or one after the other?',
    takeaway: 'Ask: does the second job need the result of the first? No: send the helpers together. Yes: one after the other.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'Job one: the letter `welcome.txt` must be translated into French, German and Italian. Each translation gets its own file.',
        ask: 'How do you send the helpers?',
        options: [
          { t: 'Three helpers at the same time', ok: true, say: 'The German translation does not need the French one. Nobody has to wait for anybody.' },
          { t: 'One after the other', say: 'It works, but it takes three times as long. Does the German translator need the French text? No.' },
        ],
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'Job two: first somebody must find out which customers were charged twice. Then each of them gets a letter.',
        ask: 'How do you send the helpers?',
        options: [
          { t: 'Two helpers at the same time', say: 'The second helper would start writing letters without knowing to whom. It needs the list first.' },
          { t: 'One after the other', ok: true, say: 'The letters need the list of names. First the search, then the letters.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: 'Now start job one: `welcome.txt` in French, German and Italian. Say clearly that the helpers should work at the same time, and that each one writes its **own** file, so that they do not overwrite each other.',
        needs: [
          { label: 'the three languages', any: [/(?=.*\bfrench\b)(?=.*\bgerman\b)(?=.*\bitalian\b)/i], missing: 'Name all three languages.' },
          { label: 'helpers, working at the same time', any: [/(?=.*\b(sub-?agents?|agents?|helpers?)\b)(?=.*\b(parallel|same time|at once|together|simultaneous(ly)?|three (sub-?agents|agents|helpers)|3 (sub-?agents|agents|helpers)|one (sub-?agent|agent|helper) (per|for each)|each language)\b)/i], missing: 'Claude might do them one by one. Say that you want helpers who work at the same time.' },
          { label: 'one file for each', any: [/\b(own|separate|different|new|another) files?\b|\bfile (per|for each)\b|\b(per|each) (language|file)\b|welcome[-_.]?(fr|de|it)/i], out: '● Three helpers are done. All of them saved the text as welcome-translated.txt. The last one is still there: Italian.',
            missing: 'French and German are gone, because all three wrote into the same file. Give each helper its own file.' },
        ],
        avoid: [{ any: [/\b(one (after|by) (the other|another|one)|(into|in) (one|the same|a single) file)\b/i], say: 'Together means: at the same time, and in different files.' }],
        hint: 'Name the languages, say how many helpers and when they work, and where each one saves the result.',
        answer: 'Start three subagents at the same time to translate welcome.txt: one into French, one into German, one into Italian. Each one writes its own file.',
        pieces: ['Start three subagents at the same time', 'to translate welcome.txt', 'into French, German and Italian.', 'Save everything in the same file.', 'Each one writes its own file.'],
        piecesAnswer: [0, 1, 2, 4],
        reply: '● Agent(Translate into French)\n● Agent(Translate into German)\n● Agent(Translate into Italian)\n✻ Waiting for 3 background agents to finish\n● All three are done:\n  - welcome-fr.txt\n  - welcome-de.txt\n  - welcome-it.txt',
        good: 'Three texts in the time of one. Two or three helpers are plenty: somebody still has to read the results, and that is you.',
      },
    ],
  };

  P['ch14-l04'] = {
    title: 'Three jobs are running. Who needs you?',
    takeaway: 'With several sessions, you do not read every line. You look for the one that waits, and you decide where work must stop for your yes.',
    steps: [
      {
        kind: 'command', at: 'shell', cwd: 'kedash-support',
        say: ['You started three Claude sessions this morning, and they are all working in the background, without a window. Now you want one list that shows how each of them is doing.',
          'This part of the help page has the command.'],
        screen: 'claude --help (shortened)\n  agents     Manage background agents\n  mcp        Configure and manage MCP servers\n  update     Check for updates and install',
        accept: ['claude agents', /^claude agents --(all|cwd \S+)$/],
        nearly: [
          { match: [/^\/?agents$/], say: 'Right word. It is a command for the ordinary terminal, so the name of the program comes first.' },
          { match: [/^claude --agents?$/], say: 'Without the dashes. In the help page, this is a word of its own.' },
          { match: [/^claude agent$/], say: 'Almost. You have more than one, and so does the command.' },
          { match: [/^claude (-r|--resume|-c|--continue)$/], say: 'That opens one conversation. You want to see all three jobs in one list.' },
          { match: [/^claude$/], say: 'That starts a fourth session. You want to look at the three that are running.' },
        ],
        hint: 'The name of the program, then the word from the list that is about workers in the background.',
        answer: 'claude agents',
        pieces: ['claude', 'mcp', 'agents', '--continue'],
        piecesAnswer: [0, 2],
        reply: 'Needs input\n  newsletter\n    May I send this to 4,000 customers?   6m\n\nWorking\n  photo sorting\n    Moving pictures into folders          2m\n\nCompleted\n  price list\n    Prices for 2027 are in prices.csv    31m\n(shortened)',
        good: 'One line for each job, sorted by what they need from you.',
      },
      {
        kind: 'choice', at: 'shell', cwd: 'kedash-support',
        say: 'You have five minutes before your next meeting. Look at the list.',
        ask: 'Which job do you open first?',
        options: [
          { t: 'The newsletter', ok: true, say: 'It stands still until you answer. And its question is a big one: an email to 4,000 people cannot be taken back, so read the text before you say yes.' },
          { t: 'The photo sorting', say: 'It is working and does not need you. If you watch it, the newsletter still waits.' },
          { t: 'The price list', say: 'It is finished, so it can wait until after your meeting. One of the others is standing still.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'manual', clear: true,
        say: ['The newsletter asked you before sending, but only by luck. Next month you want to be sure.',
          'Write a rule for Claude: **before** a newsletter is sent, it must stop, give you a **short summary**, and wait for your **yes**.'],
        needs: [
          { label: 'when to stop', any: [/\b(before|prior to|until)\b/i], missing: 'Say at which moment Claude must stop.' },
          { label: 'what it is about', any: [/\b(send\w*|sent|newsletters?|e-?mails?)\b/i], missing: 'Say for which action the rule counts.' },
          { label: 'what you want to see', any: [/\b(summar\w*|overview|show me|tell me|list)\b/i], missing: 'Claude would only ask "Is that ok?". Say what it should show you, so that you can decide.' },
          { label: 'wait for your yes', any: [/\b(approv\w*|wait\w*|ask me|confirm\w*|my (ok|okay|yes|permission|go)|i (say|have said|agree)|say yes|permission)\b/i], out: '● Summary: 4,000 readers, subject "Winter offers". I have sent the newsletter.',
            missing: 'You got the summary, and then the newsletter went out anyway. Say that Claude must wait for your answer.' },
        ],
        avoid: [{ any: [/\bafter (sending|it (is|was) sent|you (send|sent))/i], say: 'After sending is too late. The stop must come first.' }],
        hint: 'One or two sentences: the moment, the short text you want to see, and what Claude has to wait for.',
        answer: 'Before you send a newsletter, stop and give me a short summary: the subject, the number of readers and the main points. Wait for my approval.',
        pieces: ['Before you send a newsletter,', 'stop and give me a short summary.', 'After sending, tell me.', 'Wait for my approval.', 'Use your best judgement.'],
        piecesAnswer: [0, 1, 3],
        reply: '● Understood. Before I send a newsletter, I will stop, show you the subject, the number of readers and the main points, and wait for your approval.',
        good: 'Put this rule into the file `CLAUDE.md`, and Claude reads it every time. Use such a stop wherever something cannot be undone.',
      },
    ],
  };

  P['ch14-l05'] = {
    title: 'Let three investigators argue',
    takeaway: 'Helpers report to you. A team also talks among itself. That costs much more, so keep it for questions where you want an argument.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: ['In a normal job, each helper reports back to you alone. In an **agent team**, the members also write to each other and can disagree. Each member is a full session of its own, so a team uses much more of your plan.',
          'Agent teams are still experimental. Marcus has switched them on for you.'],
        ask: 'Which job is worth a team?',
        options: [
          { t: 'Find out why complaints doubled in November. There are three theories.', ok: true, say: 'One investigator alone often stops at the first explanation that sounds good. A team can attack each other\'s theories.' },
          { t: 'Translate a page into three languages', say: 'The translators have nothing to discuss. Three ordinary helpers do the same for less.' },
          { t: 'Change the opening hours on one page', say: 'One small change. Claude does that alone in seconds.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'auto',
        say: ['Start the team, in your own words. The three theories: the **new warehouse**, the **new parcel service**, or the **holiday season**.',
          'One member for each theory. The important part: they must try to **prove each other wrong**. The complaints are in the folder `inbox`.'],
        needs: [
          { label: 'a team', any: [/\b(team(mates?)?|members|investigators?|agents)\b/i], missing: 'Say that you want a team, or teammates. There is no special command for it.' },
          { label: 'the three theories', any: [/(?=.*warehouse)(?=.*(parcel service|courier|carrier|delivery service|service))(?=.*(holiday|season|christmas))/i], missing: 'The members do not know our conversation. Name all three theories.' },
          { label: 'that they argue with each other', any: [/\b(each other|one another|argue|debate|challenge|disprove|prove .{0,20}wrong|discuss|disagree|against)\b/i], out: '● Three reports are in. Member 1: "It is the warehouse." Member 2: "It is the parcel service." Member 3: "It is the season."',
            missing: 'Three answers, and you are no wiser. Say that they should talk to each other and try to prove each other wrong.' },
        ],
        avoid: [{ any: [/\b(10|ten|15|fifteen|20|twenty)\b (team|members|agents|people)/i], say: 'Every member costs as much as a session of its own. Three theories, three members.' }],
        hint: 'Ask for a team, name the three possible reasons, and tell the members what to do with the theories of the others.',
        answer: 'Create an agent team with three teammates to find out why complaints doubled in November. The complaints are in the inbox folder. One checks the new warehouse, one the new parcel service, one the holiday season. Let them talk to each other and try to prove each other wrong.',
        pieces: ['Create an agent team with three teammates', 'to find out why complaints in the inbox folder doubled.', 'One checks the new warehouse, one the new parcel service, one the holiday season.', 'Use twenty agents to be sure.', 'Let them try to prove each other wrong.'],
        piecesAnswer: [0, 1, 2, 4],
        reply: '(Three teammates work and write to each other. Here is the end.)\n● The team agrees on the new parcel service:\n  - Season: ruled out. Complaints were normal last November.\n  - Warehouse: ruled out. Parcels leave on time.\n  - Parcel service: 41 of 46 complaints are about its region.',
        good: 'The theory that survives the attacks of the others is worth more than the first good idea.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'Now the members should write down the result for management. Kenji says: "Let all three write into `report.txt`, then it goes faster."',
        ask: 'What do you answer?',
        options: [
          { t: '"Each one gets their own file, and one of them puts the parts together at the end."', ok: true, say: 'Two members in one file overwrite each other. Separate files, then one editor.' },
          { t: '"Good idea, they will sort it out."', say: 'They will not. The one who saves last overwrites the work of the others.' },
          { t: '"Let us add two more members so that it goes even faster."', say: 'More hands in the same file only means more lost work, and a higher bill.' },
        ],
      },
    ],
  };

  P['ch14-l06'] = {
    title: 'Start a long job and keep your desk free',
    takeaway: 'Send a long job to the background with `--bg`. If two sessions change the same files, give each one its own copy.',
    steps: [
      {
        kind: 'command', at: 'shell', cwd: 'letters',
        say: ['Claude should check 300 old letters for spelling mistakes. That takes half an hour, and you need your terminal for something else.',
          'Start the job in the background. Your order for Claude has several words, so put it in quotation marks. They keep the words together.'],
        screen: 'claude --help (shortened)\n  --bg, --background\n      Start the session in the background\n      and return immediately\n  -c, --continue\n      Continue the most recent conversation\n      in the current directory\n\nYour order:\n  List the spelling mistakes in all letters',
        accept: [/^claude (?:--\S+(?: [\w.-]+)? )*(?:--bg|--background) (?:--name \S+ )?(?:"[^"]*(?:spell|mistake|letter)[^"]*"|'[^']*(?:spell|mistake|letter)[^']*')$/, /^claude (?:"[^"]*(?:spell|mistake|letter)[^"]*"|'[^']*(?:spell|mistake|letter)[^']*') (?:--bg|--background)$/],
        nearly: [
          { match: [/^claude (--bg|--background)$/], say: 'And what should it do in the background? Add your order, in quotation marks.' },
          { match: [/^claude (--bg|--background) [^"']+$/], say: 'Without quotation marks, the terminal sees seven separate words, and your order does not arrive in one piece. Put the whole order in quotation marks.' },
          { match: [/^claude ["'].+["']$/, /^claude (-p|--print) /], say: 'That works, but it keeps this window busy for half an hour. Add the option that sends it to the background.' },
          { match: [/^claude (-bg|bg|background)\b/], say: 'Almost. Two dashes in front of the option.' },
          { match: [/^\/(bg|background)/], say: 'That moves a session you are already in. You are in the ordinary terminal, so use the option with two dashes.' },
          { match: [/^list /], say: 'That is the order. Put the program and the option in front of it.' },
        ],
        hint: 'Three parts: the program, the option from the first line of the help page, and your order between quotation marks.',
        answer: 'claude --bg "List the spelling mistakes in all letters"',
        pieces: ['claude', '--continue', '--bg', '"List the spelling mistakes in all letters"', 'List the spelling mistakes in all letters'],
        piecesAnswer: [0, 2, 3],
        reply: 'backgrounded · da750c2f · spelling-mistakes\n  claude agents             list sessions\n  claude attach da750c2f    open in this terminal\n  claude logs da750c2f      show recent output\n  claude stop da750c2f      stop this session',
        good: 'Your terminal is free again. Claude keeps working, even if you close this window. It only stops if the computer is switched off.',
      },
      {
        kind: 'choice', at: 'shell', cwd: 'letters',
        say: 'While it runs, you want to start a second session that gives all letters a new address. If you like, both sessions could also correct what they find.',
        ask: 'What must you avoid?',
        options: [
          { t: 'Two sessions changing the same files at the same time', ok: true, say: 'They would undo each other\'s work. Let one only read, wait until it is done, or give each session its own copy of the folder.' },
          { t: 'Two sessions reading the same files at the same time', say: 'Reading is harmless. The trouble starts when both of them change a file.' },
          { t: 'Two sessions running at the same time', say: 'That is no problem at all, as long as they do not change the same files. It just uses more of your plan.' },
        ],
      },
      {
        kind: 'command', at: 'shell', cwd: 'letters', clear: true,
        say: ['Half an hour later, you want to open the first job in this window and talk to Claude about the result. Every job in the background has a short code. Use the lines that you saw at the start.'],
        screen: 'backgrounded · da750c2f · spelling-mistakes\n  claude agents             list sessions\n  claude attach da750c2f    open in this terminal\n  claude logs da750c2f      show recent output\n  claude stop da750c2f      stop this session',
        accept: ['claude attach da750c2f', 'claude attach spelling-mistakes', 'claude agents'],
        nearly: [
          { match: [/^claude stop/], say: 'Careful, that ends the job. You want to open it.' },
          { match: [/^claude logs/], say: 'That shows the last lines, but you cannot answer there. You want to talk to Claude.' },
          { match: [/^claude attach$/], out: 'Usage: claude attach <id|name>', say: 'Which job? Add its code.' },
          { match: [/^claude attach /], out: "No session matching '…'. Run 'claude agents' to list running sessions.", say: 'Check the code: letters and numbers, exactly as in the list.' },
          { match: [/^claude$/, /^claude (-c|--continue)$/], say: 'This job runs in the background, with its own code. Use the line that opens it in this terminal.' },
          { match: [/^attach/], say: 'Put the name of the program in front.' },
        ],
        hint: 'Which of the four lines says that it opens the job here? Take that one, with the code.',
        answer: 'claude attach da750c2f',
        pieces: ['claude', 'stop', 'attach', 'logs', 'da750c2f'],
        piecesAnswer: [0, 2, 4],
        reply: '❯ List the spelling mistakes in all letters\n● I checked 300 letters and found 12 spelling mistakes in 9 of them:\n  - letter-014.txt, line 1: "custommer" should be "customer"\n(shortened)\n❯',
        good: 'You are back in the conversation, and nothing has been lost.',
      },
    ],
  };

  // ── ch15 Settings, permissions and hooks ────────────────────────────────

  P['ch15-l01'] = {
    title: 'Put each rule in the right drawer',
    takeaway: 'Three files: one for you everywhere, one for the team, one for you in this folder. The closest one wins.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: ['Claude Code reads its settings from three files. The sign `~` means your own home folder.'],
        screen: '~/.claude/settings.json\n  you, in every folder\n\n.claude/settings.json\n  everybody in this folder\n\n.claude/settings.local.json\n  you, only in this folder',
        ask: 'Diana from Compliance decides: nobody in the team may let Claude read the salary lists. Where does this rule go?',
        options: [
          { t: '`.claude/settings.json`', ok: true, say: 'This file lies in the shared folder, so the rule counts for everybody who works there.' },
          { t: '`~/.claude/settings.json`', say: 'That file is on your computer only. Stan\'s Claude would never hear about the rule.' },
          { t: '`.claude/settings.local.json`', say: 'That one is private: it is meant only for you, in this folder. The rule must reach the whole team.' },
        ],
      },
      {
        kind: 'choice', at: 'claude',
        say: ['Two files disagree about the model, which is the version of Claude that does the work. The rule: the file that is **closest to you in this folder** wins.'],
        screen: '.claude/settings.json\n  "model": "sonnet"\n\n.claude/settings.local.json\n  "model": "opus"',
        ask: 'You start Claude Code in this folder. What happens?',
        options: [
          { t: 'You work with Opus, your colleagues with Sonnet', ok: true, say: 'Your local file wins, but only for you. The team file has not changed.' },
          { t: 'Everybody works with Opus', say: 'Your local file is private. Your colleagues do not have it, so they keep Sonnet.' },
          { t: 'You work with Sonnet, because the team decides', say: 'The local file is stronger than the team file. If a company wants to force something, the administrator can use a managed file that beats all three.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'manual', clear: true,
        say: 'You saved Diana\'s rule. Did Claude Code really load the file? Do not guess. Inside Claude Code there is a page that also shows the version, your account and the settings in use. Open that page.',
        screen: '❯ /sta\n  /status\n      Show version, account, model, MCP\n      servers, and setup warnings\n  /statusline\n      Set up the status line\n  /usage (stats)\n      Show session cost, plan usage, and\n      activity stats\n(shortened)',
        accept: ['/status'],
        nearly: [
          { match: [/^\/stats$/], say: 'That page shows how much you have used Claude Code. Look for the line that mentions version and account.' },
          { match: [/^\/statusline/], say: 'That sets up a line at the bottom of the screen. Look for the line that mentions version and account.' },
          { match: [/^\/(config|settings)$/], say: 'Close: that page is for changing settings, and the right one is its neighbour. Pick it from the list on the screen.' },
          { match: [/^\/permissions$/], say: 'That lists the rules. It is useful too, but here you want to see which files were loaded.' },
          { match: [/^status$/], say: 'Without the slash, this is only a message to Claude. Put a slash in front.' },
        ],
        hint: 'Read the descriptions on the screen. Only one of them mentions your account.',
        answer: '/status',
        pieces: ['/stats', '/status', '/statusline'],
        piecesAnswer: [1],
        reply: '  Settings  Status   Config   Usage   Stats\n\n  Version:           {{version}}\n  Setting sources:   User settings, Shared project settings\n(shortened)',
        good: 'Look at "Setting sources": your own file and the team file were both loaded. If a file is missing there, its rules do not count.',
      },
    ],
  };

  P['ch15-l02'] = {
    title: 'Let Claude read, but not everything',
    takeaway: 'Allow: go ahead. Ask: ask me first. Deny: never. And deny always wins.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: ['Claude helps you with files all day. But the folder `salaries` is off limits, **always**, even if somebody asks nicely.',
          'A rule has two parts: what Claude wants to do, and with which files. `**` means "everything inside".'],
        ask: 'Which rule do you write?',
        options: [
          { t: '`"deny": ["Read(./salaries/**)"]`', ok: true, say: '"Deny" means never, and the rule names exactly one folder. Everything else stays open.' },
          { t: '`"ask": ["Read(./salaries/**)"]`', say: 'Then Claude asks each time, and one quick "Yes" on a busy day opens the salaries. Off limits means "deny".' },
          { t: '`"deny": ["Read"]`', say: 'Now Claude may not read any file at all. The rule should name only the salaries.' },
        ],
      },
      {
        kind: 'choice', at: 'claude',
        say: ['Kenji wants to be helpful and adds a second rule: Claude may read everything. Now both rules are in the file.'],
        screen: '"permissions": {\n  "allow": ["Read"],\n  "deny":  ["Read(./salaries/**)"]\n}\n\n❯ Read salaries/2026.csv and tell me what Stan earns',
        ask: 'What happens?',
        options: [
          { t: 'Claude cannot open the file', ok: true, say: 'Claude Code checks "deny" first. If it fits, no "allow" can open the door again.' },
          { t: 'Claude tells you what Stan earns, because Kenji allowed it', say: 'An "allow" never beats a "deny". The order in the file does not matter.' },
          { t: 'Claude asks you which rule counts', say: 'Claude Code does not have to ask. The order is fixed: deny, then ask, then allow.' },
        ],
        reply: '  Read 1 file · 1 failed (ctrl+o to expand)\n● I couldn\'t read salaries/2026.csv. The file is in a directory that your permission settings deny.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Now the folder `contracts`. Claude may correct things there, but you want to look at **every single change** before it happens. ("Edit" means: change a file.)',
        ask: 'Which rule fits?',
        options: [
          { t: '`"ask": ["Edit(./contracts/**)"]`', ok: true, say: 'Claude can do the work, and it stops at each change. This also holds in auto mode: an "ask" rule always asks you.' },
          { t: '`"allow": ["Edit(./contracts/**)"]`', say: 'Then the changes go through without a question. You want to see them first.' },
          { t: '`"deny": ["Edit(./contracts/**)"]`', say: 'Then Claude cannot correct anything there. That is too strict for this folder.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'manual', clear: true,
        say: 'A week later, Diana asks: "Which rules do you have, exactly?" You do not need to look for the file. One command inside Claude Code shows all rules, sorted into Allow, Ask and Deny. The command has the same name as the block in the settings file.',
        screen: '"permissions": {\n  "ask":  ["Edit(./contracts/**)"],\n  "deny": ["Read(./salaries/**)"]\n}',
        accept: ['/permissions', '/allowed-tools'],
        nearly: [
          { match: [/^\/permission$/], out: 'Unknown command: /permission. Did you mean /permissions?', say: 'Very close. The block in the file ends with one more letter.' },
          { match: [/^permissions?$/], say: 'Right word. Commands start with a slash.' },
          { match: [/^\/(config|settings|status)$/], say: 'That page is about other settings. Look at the first word in the block on the screen.' },
          { match: [/^\/(deny|ask|allow|rules)$/], say: 'That is only a part of the block. Use the name of the whole block.' },
        ],
        hint: 'A slash, and the first word on the screen, without the quotation marks.',
        answer: '/permissions',
        pieces: ['/config', '/permissions', 'permissions'],
        piecesAnswer: [1],
        reply: '  Permissions  Recently blocked   Allow   Ask   Deny   Auto mode   Workspace\n\n  ❯ Add a new rule…\n    Read(./salaries/**)\n(shortened: the Deny page)',
        good: 'Here you can also add or remove a rule, without opening a file.',
      },
    ],
  };

  P['ch15-l03'] = {
    title: 'A guard that never forgets',
    takeaway: 'A line in `CLAUDE.md` is a request. A hook is a small program that runs every time, and it can say no.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: ['Signed contracts are in the folder `signed`. Nobody may change them. Today this is only a sentence in `CLAUDE.md`, and last week it was overlooked once, in a very long conversation.'],
        ask: 'What makes the rule hold every single time?',
        options: [
          { t: 'A hook: a small check that Claude Code runs before each change', ok: true, say: 'A hook does not depend on whether Claude remembers. Claude Code runs it itself, always.' },
          { t: 'The same sentence in capital letters', say: 'Louder is not safer. It stays a request, and a request can be overlooked.' },
          { t: 'Reminding Claude in every message', say: 'Then the rule holds until the day you forget it.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'manual',
        say: ['Claude can write the hook for you. A good order says three things: **when** the check runs (before a file is changed, not after), **which folder** it protects, and **what** it does.'],
        needs: [
          { label: 'a hook', any: [/\bhooks?\b/i], out: '● I added a line to CLAUDE.md: "Please do not change signed contracts."',
            missing: 'That is just another request. Say the word "hook".' },
          { label: 'when: before a change', any: [/\b(before|pre-?tool-?use|tries to|wants to|attempts?)\b/i], missing: 'Say when the check should run. After the change would be too late.' },
          { label: 'which folder', any: [/\bsigned\b/i], missing: 'Which files does it protect? Name the folder.' },
          { label: 'what it does', any: [/\b(blocks?|stops?|prevents?|refuses?|den(y|ies)|forbids?|reject\w*|not allow\w*|say no)\b/i], out: '● The hook now writes a line into log.txt before each change in signed.',
            missing: 'Now you have a diary of the damage. Say that the hook should block the change.' },
        ],
        avoid: [{ any: [/\bafter (each|every|a|the|any) (change|edit)/i], say: 'After the change, the contract is already different. The check must come before it.' }],
        hint: 'Ask for a hook. Say at which moment it runs, which folder it guards, and what happens to the change.',
        answer: 'Write a hook that runs before every file change and blocks changes in the folder signed.',
        pieces: ['Write a hook', 'that runs after each change', 'that runs before every file change', 'and blocks changes', 'in the folder signed.'],
        piecesAnswer: [0, 2, 3, 4],
        reply: '● Write(.claude/hooks/protect.js)\n● Update(.claude/settings.json)\n● The hook is ready. It runs before every Edit or Write ("PreToolUse") and blocks changes in signed.\n(You looked at both changes and said yes.)',
        good: '"PreToolUse" is the name of this moment: before Claude uses a tool.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'manual', clear: true,
        say: ['A guard you have not tested is only a hope. You put a copy of a contract into the folder and try to change it. The change goes through!',
          'A hook answers with a number when it ends. Look at yours.'],
        screen: '❯ In signed/test-contract.txt change 20 to 25.\n● I changed the 20 to 25 in signed/test-contract.txt.\n\nWhat the number at the end means\n  0      everything is fine, go ahead\n  2      blocked\n  other  the hook has a problem, normally go ahead\n\n.claude/hooks/protect.js ends with:  exit(1)',
        ask: 'What is wrong?',
        options: [
          { t: 'The hook must end with 2', ok: true, say: 'Only 2 means "blocked". With 1, Claude Code notes an error and lets the change through. It is an easy mistake to make, and you only find it by testing.' },
          { t: 'The hook must end with 0', say: '0 means that everything is fine. Then every change goes through, without even a note.' },
          { t: 'Nothing. Claude should have known better', say: 'The hook is there so that nobody has to know better. Its answer was the wrong number.' },
        ],
        reply: '(You change the 1 into a 2 and try again.)\n❯ In signed/test-contract.txt change 20 to 25.\n● The edit to signed/test-contract.txt was blocked, so the file is unchanged. A project hook rejected it with: "Signed contracts must not be changed."',
      },
    ],
  };

  P['ch15-l04'] = {
    title: 'Shorter answers, a gauge, and no window at all',
    takeaway: '`/output-style` changes how Claude answers, `/statusline` adds a gauge, and `claude -p` gives one answer and closes.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'manual',
        say: ['Claude\'s answers are good, but too long for you. You want the result first, in every conversation in this folder, without asking for it each time.',
          'Read the list and switch to the style that fits.'],
        screen: '❯ /output-style\n  ⎿  Output style: default\n     Available styles:\n     - default (current)\n     - Proactive: acts at once and asks less\n     - Concise: starts with the result\n     - Explanatory: explains its choices\n     - Learning: leaves pieces for you to do\n     Usage: /output-style <style>\n(shortened)',
        accept: ['/output-style concise', '/output-style "concise"'],
        nearly: [
          { match: [/^\/output-style$/], say: 'That shows the list again. Add the name of the style you want.' },
          { match: [/^\/output-style (proactive|explanatory|learning|default)$/], say: 'Read the line behind that name. You want short answers that start with the result.' },
          { match: [/^\/output-style <?style>?$/], say: 'The word in pointed brackets is a gap. Put a name from the list there.' },
          { match: [/^\/output-style (short|brief|shorter)/, /^\/output-style conc?[is]+[sc]?e?$/], out: 'Unknown output style. Available styles: default, Proactive, Concise, Explanatory, Learning', say: 'Copy the name exactly from the list.' },
          { match: [/^\/?concise$/], say: 'That is the right style. Put the command in front of it.' },
          { match: [/short|brief/], say: 'That works for this conversation. A style stays, also tomorrow. Use the command.' },
        ],
        hint: 'The last line of the list shows the pattern. Which style starts with the result?',
        answer: '/output-style concise',
        pieces: ['/output-style', 'explanatory', 'concise', 'learning'],
        piecesAnswer: [0, 2],
        reply: '  ⎿  Output style set to Concise',
        good: 'From your next message on, answers in this folder are short.',
      },
      {
        kind: 'command', at: 'claude', mode: 'manual', clear: true,
        say: ['A conversation can fill up like a notebook. You want to see at a glance how full it is, in a line at the bottom of the screen.',
          'The command is `/statusline`. Behind it, you write **in your own words** what the line should show.'],
        accept: [/^\/statusline\b(?!.*(\/status\b|weather)).*(full|context|percent|%|space|room|fill|used|usage)/],
        nearly: [
          { match: [/^\/statusline$/], say: 'Claude would choose for you. Say behind the command what you want to see.' },
          { match: [/^\/statusline .+/], say: 'The command is right. But this line should show how full the conversation is.' },
          { match: [/^\/context$/], say: 'That shows it once, and then it is gone. You want it on the screen all the time.' },
          { match: [/^\/status$/], say: 'That opens a page with your version and account. You need the longer word, with "line".' },
          { match: [/^(show|statusline)/], say: 'Start with the command, with its slash. Then say what you want to see.' },
        ],
        hint: 'Write the command, a space, and then finish this sentence: "Show me how ..."',
        answer: '/statusline show how full the conversation is, in percent',
        pieces: ['/statusline', '/status', 'show how full the conversation is', 'show the weather'],
        piecesAnswer: [0, 2],
        reply: '(Claude writes a small program for the line and asks for your yes.\nAfter that, the line looks like this.)\n\n  {{model}} · 34% full',
        good: 'The line is made on your own computer, so it does not use up your plan.',
      },
      {
        kind: 'command', at: 'shell', cwd: 'phone-desk', clear: true,
        say: ['Every evening you need just one number: how many calls came in. For that, you do not want to open Claude Code, ask, and close it again.',
          'With the option `-p` ("print"), Claude answers one question in the terminal and closes. The calls are in the file `numbers.txt`. Ask your question in quotation marks.'],
        accept: [/^claude (?:--\S+ \S+ )*(?:-p|--print) (?:"[^"]*(?:calls?|numbers)[^"]*"|'[^']*(?:calls?|numbers)[^']*')(?: --\S+(?: \S+)?)*$/, /^claude (?:"[^"]*(?:calls?|numbers)[^"]*"|'[^']*(?:calls?|numbers)[^']*') (?:-p|--print)$/],
        nearly: [
          { match: [/^claude (-p|--print)$/], say: 'Good so far. Now add your question, in quotation marks.' },
          { match: [/^claude (-p|--print) [^"']+$/], out: 'Your message was just "How", so I\'m not sure what you\'re asking.', say: 'Without quotation marks, only the first word reaches Claude. Put them around the whole question.' },
          { match: [/^claude -P\b/], say: 'A small p. Options are strict about capital letters.' },
          { match: [/^claude ["'].+["']$/], say: 'That opens a normal session and stays open. Add the option that prints one answer and closes.' },
          { match: [/^claude (-p|--print) ["'].*["']/], say: 'The form is right. Now ask about the calls.' },
          { match: [/^claude$/], say: 'That opens a session. You want one answer without opening anything. Use the option.' },
        ],
        hint: 'The program, the short option from the text above, and then your question about the phone calls between quotation marks.',
        answer: 'claude -p "How many calls came in this week, according to numbers.txt?"',
        pieces: ['claude', '-p', '--version', '"How many calls came in this week, according to numbers.txt?"', 'How many calls?'],
        piecesAnswer: [0, 1, 3],
        reply: 'According to numbers.txt, 55 calls came in.',
        good: 'One question, one answer, and the terminal is yours again. Because nobody has to sit there, such a line can also run at night.',
      },
    ],
  };

  // ── ch16 Always-on computers and unattended runs ────────────────────────

  P['ch16-l01'] = {
    title: 'Who works on Monday at six?',
    takeaway: 'Work that must run without you needs a computer that never sleeps. Everything else can stay on your laptop.',
    steps: [
      {
        kind: 'choice', at: 'shell',
        say: ['Every Monday at 8:00, Sarah wants a summary of the weekend\'s customer emails on her desk. Claude could write it at 6:00. At that time, your laptop is closed in your bag.'],
        ask: 'What is the real problem?',
        options: [
          { t: 'A closed laptop does nothing, so the job needs a computer that is always on', ok: true, say: 'Claude Code runs on a computer. If that computer sleeps, the work sleeps too.' },
          { t: 'Claude does not work on Mondays', say: 'Claude would be happy to. But the computer it runs on must be awake.' },
          { t: 'You have to get up at 5:30', say: 'Please do not. Let another computer be awake for you.' },
        ],
      },
      {
        kind: 'choice', at: 'shell',
        say: 'Marcus has three machines that could do it. Claude Code needs at least 4 GB of memory, and the machine must be on day and night.',
        ask: 'Which one do you take?',
        options: [
          { t: 'The small office server: 8 GB of memory, always on', ok: true, say: 'Enough memory, and it never sleeps. Such a machine is often called "the remote box", because you use it from a distance.' },
          { t: 'The mini computer behind the TV: 1 GB of memory, always on', say: 'It is awake, but it has too little memory. Claude Code needs at least 4 GB.' },
          { t: 'The big computer in the design team: 64 GB, switched off at night', say: 'Very strong, and asleep at 6:00. Being on matters more here than being fast.' },
        ],
      },
      {
        kind: 'choice', at: 'shell',
        say: 'Now the server is ready, and everybody has ideas for it.',
        ask: 'Which job should stay with you, on your laptop?',
        options: [
          { t: 'Working out a sensitive letter to an angry customer', ok: true, say: 'You will read, change your mind and correct it many times. A job that needs you all the time does not get better on a machine without you.' },
          { t: 'Counting the new customer emails every night', say: 'The same steps each time, and nobody has to watch. Perfect for the server.' },
          { t: 'A long search through ten years of old files', say: 'That takes hours. On the server, you can go home in the meantime.' },
        ],
      },
    ],
  };

  P['ch16-l02'] = {
    title: 'Open the door to the office server',
    takeaway: '`ssh user@address` puts you at the keyboard of another computer. Check on the first visit that it is the right one, and always look where you are.',
    steps: [
      {
        kind: 'command', at: 'shell',
        say: ['The office server has no screen. You reach it from your own terminal with the program `ssh`, a secure line to another computer.',
          'The address is written like an email address: the user name, an @, and then the address of the computer. Marcus gave you this card.'],
        screen: 'Office server\n  user name:  office\n  address:    192.168.1.20',
        accept: ['ssh office@192.168.1.20', 'ssh -l office 192.168.1.20'],
        nearly: [
          { match: [/^ssh 192\.168\.1\.20$/], say: 'The server would think you are the user "you", and it does not know that name. Put the user name and an @ in front.' },
          { match: [/^ssh 192\.168\.1\.20@office$/], say: 'Turned around. First who you are, then where you want to go.' },
          { match: [/^ssh office$/], say: 'That is only the name. Add an @ and the address from the card.' },
          { match: [/^ssh office \S+/], say: 'Join the two parts with an @, without spaces.' },
          { match: [/^office@/], say: 'That is the right address. The name of the program goes in front.' },
          { match: [/^ssh$/], say: 'Good start. Now say who you are and where you want to go.' },
          { match: [/^ssh /], say: 'Compare it with the card, number by number.' },
        ],
        hint: 'The program, a space, then the two lines of the card joined by an @.',
        answer: 'ssh office@192.168.1.20',
        pieces: ['ssh', 'office', 'office@192.168.1.20', '192.168.1.20@office'],
        piecesAnswer: [0, 2],
        reply: "The authenticity of host '192.168.1.20 (192.168.1.20)' can't be established.\nED25519 key fingerprint is SHA256:p4Vq8kT2mWc7.\nThis key is not known by any other names.\nAre you sure you want to continue connecting (yes/no/[fingerprint])?\n(the fingerprint is shortened)",
        good: 'The server answers, and your computer asks you something. This happens only on the first visit.',
      },
      {
        kind: 'choice', at: 'shell',
        say: ['Your computer has never seen this server. It shows you the server\'s fingerprint: a code that no other computer has. On the back of the card, Marcus wrote: `SHA256:p4Vq8kT2mWc7`.'],
        ask: 'What do you do?',
        options: [
          { t: 'Compare the two codes, then type `yes`, because they are the same', ok: true, say: 'Now you know that you are talking to the right computer. Yours remembers it and will not ask again.' },
          { t: 'Type `yes` without looking. It always asks that', say: 'Nearly everybody does this. But it is the one moment when you could notice a wrong computer.' },
          { t: 'Type `no`, because the message sounds dangerous', say: 'That is right if the codes are different. Compare them first: here they match.' },
        ],
        reply: "Warning: Permanently added '192.168.1.20' (ED25519) to the list of known hosts.\noffice@192.168.1.20's password:\n(You type the password. The screen shows nothing while you type.)\noffice@kedash-box:~$",
      },
      {
        kind: 'choice', at: 'shell', clear: true,
        say: 'Two terminal windows are open. You want to delete an old test folder on your **own laptop**.',
        screen: 'Window A\n  office@kedash-box:~$\n\nWindow B\n  PS C:\\Users\\you>',
        ask: 'In which window do you type?',
        options: [
          { t: 'Window B', ok: true, say: 'The beginning of the line tells you where you are. Look at it before each command that deletes something.' },
          { t: 'Window A', say: 'That line starts with "office@kedash-box": it is the server. You would delete something there.' },
          { t: 'It does not matter, both are on my screen', say: 'Both are on your screen, but they are two different computers. Read how each line begins.' },
        ],
      },
    ],
  };

  P['ch16-l03'] = {
    title: 'Set up Claude Code on the server',
    takeaway: 'Install for the computer you are on, not the one you sit at. A machine without a browser signs in with a token, and a token is a password.',
    steps: [
      {
        kind: 'choice', at: 'shell', shell: 'mac',
        say: ['You sit at a **Windows** laptop, and you are connected to the office server with `ssh`. The server runs **Linux**. Now you want to install Claude Code on the server.'],
        screen: 'office@kedash-box:~$',
        ask: 'Which line do you paste?',
        options: [
          { t: '`curl -fsSL https://claude.ai/install.sh | bash`', ok: true, say: 'This is the line for Mac and Linux. What counts is the computer that runs the command, and that is the server.' },
          { t: '`irm https://claude.ai/install.ps1 | iex`', say: 'That is the line for Windows. Your laptop runs Windows, but this command would run on the server, and the server runs Linux.' },
          { t: 'None. It is already on my laptop, so the server has it too', say: 'The server is a different computer. It needs its own Claude Code.' },
        ],
      },
      {
        kind: 'command', at: 'shell',
        say: ['Claude Code normally opens a browser so that you can sign in. The server has no browser, and at 6:00 in the morning nobody is there to click.',
          'So you use your **laptop**, which has a browser, to make a key for the server. Which command does that?'],
        screen: 'claude --help (shortened)\n  doctor\n      Check the health of your installation\n  logs\n      Print the recent output of a session\n  setup-token\n      Set up a long-lived authentication token\n      (requires Claude subscription)\n  update\n      Check for updates and install',
        accept: ['claude setup-token'],
        nearly: [
          { match: [/^(setup-token|token)$/], say: 'Right one. The name of the program goes in front.' },
          { match: [/^claude (--setup-token|setup token|token|setup)$/], say: 'Close. Copy the word exactly as it is in the list, without dashes in front.' },
          { match: [/^claude (doctor|logs|update)$/], say: 'Read the line behind it. You need something that lets the server sign in.' },
          { match: [/^(claude )?\/login$/, /^claude auth/], say: 'That signs in this laptop, with a browser. The server needs something it can use without one.' },
        ],
        hint: 'Look in the list for "authentication", which means proving who you are. Put the program name in front of the word above that line.',
        answer: 'claude setup-token',
        pieces: ['claude', 'doctor', 'setup-token', 'update'],
        piecesAnswer: [0, 2],
        reply: '(Your browser opens, you say yes, and the terminal shows a long code:\nthe token. It is valid for one year and is not saved anywhere.)',
        good: 'With this token, the server can use your Claude subscription without a browser.',
      },
      {
        kind: 'choice', at: 'shell',
        say: 'Stan is curious: "Nice code! Where do we keep it?"',
        ask: 'Where does the token belong?',
        options: [
          { t: 'Only on the server, in the private settings of the user that runs the job', ok: true, say: 'It is a password for your account. There it is stored under the name `CLAUDE_CODE_OAUTH_TOKEN`, and only that user can read it.' },
          { t: 'In the team\'s shared folder, so that nobody has to look for it', say: 'Then everybody with access to the folder can use Claude on your account for a year.' },
          { t: 'In an email to yourself, as a reminder', say: 'Emails are copied, forwarded and searched. If you lose the token, just make a new one.' },
        ],
      },
    ],
  };

  P['ch16-l04'] = {
    title: 'Keep working through the tunnel',
    takeaway: 'Start Claude inside `tmux` on the server. Then you can leave, lose the connection, and come back to the same screen.',
    steps: [
      {
        kind: 'command', at: 'shell', shell: 'mac',
        say: ['You are on the train, connected to the office server. In ten minutes there is a tunnel, and without a connection, everything you started there stops.',
          'The program `tmux` keeps a screen alive on the server, even when you are gone. Start one, and give it the name `report`.'],
        screen: "Marcus's card\n  tmux new -s NAME      start a screen\n  tmux ls               list the screens\n  tmux attach -t NAME   go back to a screen",
        accept: [/^tmux (new|new-session) -s ?report$/],
        nearly: [
          { match: [/^tmux (new|new-session) -s name$/], say: 'NAME is only a gap on the card. Put the name of your screen there.' },
          { match: [/^tmux (new|new-session)$/, /^tmux$/], say: 'That works, but the screen would just be called "0". Give it a name, so that you find it again.' },
          { match: [/^tmux (new|new-session) report$/], say: 'Almost. The small `-s` in front of the name is missing.' },
          { match: [/^tmux (attach|a) /], say: 'There is nothing to go back to yet. Start the screen first.' },
          { match: [/^claude/], say: 'Wait. If you start Claude now, it stops in the tunnel. First the screen, then Claude inside it.' },
        ],
        hint: 'Take the first line of the card, and write the name of your job into the gap.',
        answer: 'tmux new -s report',
        pieces: ['tmux', 'new -s', 'attach -t', 'NAME', 'report'],
        piecesAnswer: [0, 1, 4],
        reply: 'office@kedash-box:~$\n---\n[report] 0:bash*                          "kedash-box" 09:14\n(You start Claude Code in here and give it a long job.)',
        good: 'The line at the bottom shows the name of the screen. Everything in here keeps running on the server.',
      },
      {
        kind: 'choice', at: 'shell', shell: 'mac',
        say: 'Claude is working, and it is your stop. You want to leave the screen, but Claude should carry on.',
        ask: 'How do you leave?',
        options: [
          { t: 'Press Ctrl+B, let go, then press D', ok: true, say: 'D stands for "detach". You step out, and the screen stays on. Even if you just close the laptop, it keeps running.' },
          { t: 'Type `/exit` in Claude Code', say: 'That closes Claude Code, and the job ends with it.' },
          { t: 'Press Ctrl+C two times', say: 'That stops Claude and leaves the program. You want it to carry on.' },
        ],
        reply: '[detached (from session report)]',
      },
      {
        kind: 'command', at: 'shell', shell: 'mac', clear: true,
        say: 'Next morning, at your desk. You are connected to the server again. Look at the list, then go back to yesterday\'s screen.',
        screen: 'office@kedash-box:~$ tmux ls\nreport: 1 windows (created Mon Dec 21 09:14:38 2026)\n\nMarcus\'s card\n  tmux new -s NAME      start a screen\n  tmux ls               list the screens\n  tmux attach -t NAME   go back to a screen',
        accept: [/^tmux (attach|attach-session|a|at)( -d)?( -t ?report)?$/],
        nearly: [
          { match: [/^tmux (new|new-session) -s ?report$/], out: 'duplicate session: report', say: 'It exists already, and that is good news. You do not want a new one, you want to go back.' },
          { match: [/^tmux attach -t name$/], out: "can't find session: name", say: 'NAME is only a gap on the card. The list shows the real name.' },
          { match: [/^tmux (attach|a) -t \S+$/], out: "can't find session", say: 'Check the name. The list shows it at the start of the line.' },
          { match: [/^tmux attach report$/], say: 'Almost. The small `-t` in front of the name is missing.' },
          { match: [/^tmux ls$/], say: 'You have the list already. Now go into the screen.' },
          { match: [/^claude/], say: 'That starts something new. Yesterday\'s Claude is still sitting in its screen.' },
        ],
        hint: 'Take the last line of the card. The name for the gap is in the list, before the colon.',
        answer: 'tmux attach -t report',
        pieces: ['tmux', 'new -s', 'attach -t', 'report', 'NAME'],
        piecesAnswer: [0, 2, 3],
        reply: '● The report is finished. I read 212 emails and wrote the summary into weekend.txt.\n❯\n---\n[report] 0:claude*                        "kedash-box" 08:02',
        good: 'Same screen, same conversation. Claude finished the job while you were asleep.',
      },
    ],
  };

  P['ch16-l05'] = {
    title: 'Tell Claude where it is',
    takeaway: 'Claude cannot see the room it works in. A short `CLAUDE.md` on the machine tells it what is there and what is missing.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'Claude works on the office server now. You ask how to check the canteen menu, and you get an answer that does not help.',
        screen: '❯ How can I check the canteen menu?\n● Open the page intranet/canteen in your browser and click on "This week".',
        ask: 'What did Claude not know?',
        options: [
          { t: 'That this computer has no browser and no screen', ok: true, say: 'For a normal computer, the answer was fine. Nobody had told Claude that this one is different.' },
          { t: 'What a canteen is', say: 'It knows that. But it sent you to a browser, and this machine has none.' },
          { t: 'That you are hungry', say: 'Possibly true. But a hungry person also needs instructions that work on this machine.' },
        ],
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: ['You want to write this down once. Claude Code reads notes from two places. The facts about this server are true for **every** job on it, whichever folder you are in.'],
        ask: 'Which file on the server do you use?',
        options: [
          { t: '`~/.claude/CLAUDE.md` in the home folder', ok: true, say: 'Claude reads this one in every folder on this computer. Your laptop has its own, so the notes do not get mixed up.' },
          { t: '`CLAUDE.md` in the folder of one project', say: 'Then Claude forgets it as soon as you work in another folder. And if colleagues use that folder on their laptops, the note is wrong for them.' },
          { t: 'No file. I will say it at the start of each conversation', say: 'Nobody says anything at 6:00 in the morning, when the job starts by itself. Write it down.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'accept',
        say: ['Ask Claude to write the file. Marcus gives you the facts: it is an office server with Linux. It has no screen and no browser. The shared files are in the folder `/srv/kedash`.'],
        needs: [
          { label: 'which file', any: [/claude\.md/i], missing: 'Say where Claude should write it. Otherwise it only answers "Thank you, good to know" and forgets it tomorrow.' },
          { label: 'what kind of computer', any: [/\b(server|linux)\b/i], missing: 'Say what kind of computer this is.' },
          { label: 'what is missing', any: [/(\b(no|not|without)\b|n['’]t have\b)[^.!?]{0,30}\b(browser|screen|display|monitor)\b/i], missing: 'The most useful fact is what this machine does not have.' },
          { label: 'where the files are', any: [/\/?srv\/kedash|\bkedash folder/i], missing: 'Claude would have to search for the files. Tell it where they are.' },
        ],
        avoid: [{ any: [/\b(password|token|secret) (is|:|=)/i], say: 'Never put a password into this file. Claude reads it every time, and so can others.' }],
        hint: 'Name the file with the notes. Then three facts: what it is, what it does not have, and where things are.',
        answer: 'Write this into ~/.claude/CLAUDE.md: This is an office server with Linux. It has no screen and no browser. The shared files are in /srv/kedash.',
        pieces: ['Write this into ~/.claude/CLAUDE.md:', 'This is an office server with Linux.', 'The password is tulip22.', 'It has no screen and no browser.', 'The shared files are in /srv/kedash.'],
        piecesAnswer: [0, 1, 3, 4],
        reply: '● Write(~/.claude/CLAUDE.md)\n  ⎿  Wrote 3 lines to ~/.claude/CLAUDE.md\n\n(a new conversation)\n❯ How can I check the canteen menu?\n● This server has no browser, so I will look in /srv/kedash. The menu is in canteen/menu.csv: today there is tomato soup.',
        good: 'Three short lines, and every job on this server starts with the right picture.',
      },
    ],
  };

  P['ch16-l06'] = {
    title: 'The weekly report writes itself',
    takeaway: 'Let the machine prepare, and let a person approve. Nothing leaves the building that nobody has read.',
    steps: [
      {
        kind: 'command', at: 'shell', cwd: 'phone-desk',
        say: ['Claude should write the weekly report on its own, while nobody is there. So nobody can answer a question, and still Claude must be able to **write the file** `draft.md`.',
          'Marcus has prepared the line. Choose the right mode for the gap.'],
        screen: 'claude -p "Write the weekly report from numbers.txt into draft.md" --permission-mode ____\n\n  manual        asks before each change\n  plan          makes a plan, changes nothing\n  acceptEdits   may change files, does not ask',
        accept: [/^claude (?=.*(?:-p|--print)(?: |$))(?=.*--permission-mode (?:acceptedits|auto)(?: |$))(?=.*["'][^"']*(?:report|draft)[^"']*["']).+$/i],
        nearly: [
          { match: [/____/], say: 'Replace the line at the end with one of the three words.' },
          { match: [/^acceptedits$/i], say: 'That is the right mode. Now type the whole line with it.' },
          { match: [/--permission-mode plan/i], out: "Plan mode is on, so I haven't created draft.md yet.", say: 'Claude made a plan and waited for a yes that nobody gave. On Friday there would be no report.' },
          { match: [/--permission-mode manual/i], out: "I couldn't write draft.md. The write was blocked because write permission for that file hasn't been granted.", say: 'Claude would have to ask first, and nobody was there to answer. So the file was not written.' },
          { match: [/bypasspermissions|dangerously/i], say: 'That switches off every check, on a machine that nobody watches. Claude only needs to change files in this folder.' },
          { match: [/^claude (-p|--print) ["'].+["']$/], out: "I couldn't write draft.md. The write was blocked because write permission for that file hasn't been granted.", say: 'Without a mode, Claude has to ask before it writes, and nobody is there. Add the mode.' },
          { match: [/^claude (-p|--print) .*--permission-mode/], say: 'The mode must be one of the three words, and the order for Claude needs quotation marks.' },
          { match: [/^claude ["']/], say: 'The `-p` is missing. Without it, a normal session opens and waits for somebody.' },
        ],
        hint: 'Nobody is there to say yes, but a file has to be written. Which of the three modes allows that? Copy the rest of the line.',
        answer: 'claude -p "Write the weekly report from numbers.txt into draft.md" --permission-mode acceptEdits',
        pieces: ['claude -p', '"Write the weekly report from numbers.txt into draft.md"', '--permission-mode', 'plan', 'manual', 'acceptEdits'],
        piecesAnswer: [0, 1, 2, 5],
        reply: 'I read numbers.txt and wrote a short weekly report to draft.md. The report covers Week 51: 55 calls in total, Wednesday as the busiest day (15) and Friday the quietest (8). It also notes 2 complaints, both about late parcels.',
        good: 'The report is there, and nobody had to press a key.',
      },
      {
        kind: 'choice', at: 'shell', cwd: 'phone-desk',
        say: ['Now it should run every **Friday at 6:00**. The server has a kind of alarm clock, called cron. It reads five fields: minute, hour, day of the month, month, day of the week. A star means "every".',
          'The days of the week are numbers: Monday is 1, Friday is 5.'],
        screen: 'minute   hour   day   month   weekday',
        ask: 'Which line means "every Friday at 6:00"?',
        options: [
          { t: '`0 6 * * 5`', ok: true, say: 'Minute 0, hour 6, any day, any month, weekday 5. It looks odd, but it is just a short timetable.' },
          { t: '`6 0 * * 5`', say: 'The minute comes first. This one runs on Fridays at six minutes past midnight.' },
          { t: '`0 6 5 * *`', say: 'Here the 5 is in the third field, so it runs on the 5th of each month.' },
          { t: '`0 6 * * *`', say: 'Six o\'clock is right, but the last star means every day of the week.' },
        ],
      },
      {
        kind: 'choice', at: 'shell', cwd: 'phone-desk',
        say: 'The chain is almost ready: collect the numbers, write the draft, send it to all customers and the press, file a copy. Kenji wants all four steps to run without a person.',
        ask: 'Where must a person step in?',
        options: [
          { t: 'Between the draft and the sending', ok: true, say: 'Two minutes of reading. After the sending, nobody can take a mistake back.' },
          { t: 'Before the numbers are collected', say: 'Counting the same numbers each week is dull and harmless. Let the machine do it.' },
          { t: 'After a copy has been filed', say: 'By then the press has already read it. The check must come before the text leaves the building.' },
          { t: 'Nowhere, it has worked three times', say: 'The fourth time, the numbers may be wrong, and all customers get them. Keep one human check.' },
        ],
      },
    ],
  };

  P['ch16-l07'] = {
    title: 'Watch your laptop from the sofa',
    takeaway: 'Remote Control shows a session on your computer on your phone. The work stays on your computer, so it must stay on.',
    steps: [
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: ['It is 17:30. Claude is sorting photos on your laptop at home, in a folder that exists only there. It will take another hour, and now and then it has a question. You want to sit on the sofa with your phone.'],
        ask: 'What fits best?',
        options: [
          { t: 'Remote Control: the session stays on the laptop, and you see it on your phone', ok: true, say: 'Your files stay where they are. The phone is only a window into the session.' },
          { t: 'A cloud session on a computer of Anthropic', say: 'Useful when your own computer is off. But the photos are only on your laptop, so the cloud cannot see them.' },
          { t: 'A server of your own, with ssh and tmux', say: 'That works too, but it is a lot of building for one evening on the sofa.' },
        ],
      },
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: 'Claude Code is already open, and you do not want to start again. You typed `/rem` to see what is there. Switch it on for this session.',
        screen: '❯ /rem\n  /remote-env\n      Choose the default environment for\n      cloud agents\n  /remote-control\n      Control this session from your phone\n      or claude.ai/code',
        accept: ['/remote-control', '/rc', /^\/(remote-control|rc) \S.*$/],
        nearly: [
          { match: [/^\/remote-env/], say: 'That one is about cloud sessions. Read the second line.' },
          { match: [/^\/(remote|rem|remotecontrol|remote control)$/], say: 'Nearly. Copy the full name from the list, with its dash.' },
          { match: [/^claude (remote-control|--remote-control|rc|--rc)/], say: 'That starts a new session from the ordinary terminal. Yours is already running, so use the command with the slash.' },
          { match: [/^remote-control$/], say: 'Without a slash, this is a message to Claude. Put the slash in front.' },
        ],
        hint: 'Two commands are in the list. Take the one that mentions your phone.',
        answer: '/remote-control',
        pieces: ['/remote-env', '/remote-control', '/exit'],
        piecesAnswer: [1],
        reply: '(The first time, Claude Code asks if you really want this. After your\nyes, it shows a link. You find the session in the Claude app on your\nphone, under "Code".)',
        good: 'You can now answer Claude\'s questions from the sofa. Both screens show the same conversation.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto',
        say: 'You get up. Out of habit, your hand goes to the laptop.',
        ask: 'What must you **not** do now?',
        options: [
          { t: 'Close Claude Code, or switch the laptop off', ok: true, say: 'The phone is only a window. If the laptop stops, there is nothing left to look at. After a short sleep it reconnects by itself, but in the meantime no work gets done.' },
          { t: 'Turn the screen down', say: 'That is fine. The laptop keeps working with a dark screen.' },
          { t: 'Type on the laptop again later', say: 'You can. Both devices share the same conversation, and you can switch whenever you like.' },
        ],
      },
    ],
  };

  P['ch16-l08'] = {
    title: 'Again, until, or without me?',
    takeaway: '`/loop` repeats while the session is open, `/goal` works until something is true, `/schedule` runs in the cloud when your computer is off.',
    steps: [
      {
        kind: 'command', at: 'claude', mode: 'auto',
        say: ['A supplier will put the file `orders.csv` into your folder some time this morning. You do not want to look every ten minutes. Claude should do it and tell you.',
          'The pattern is: `/loop`, how often, and what to do. Minutes are written like this: `5m`.'],
        accept: [/^\/loop 10 ?m(in(utes?)?)? .*(order|file|csv|arriv)/, /^\/loop (?!\d).*(order|file|csv|arriv).* every 10 ?(m|min|minutes)$/],
        nearly: [
          { match: [/^\/loop$/], say: 'What should it repeat, and how often? Without that, Claude looks for unfinished work by itself.' },
          { match: [/^\/loop 10 ?m(in(utes?)?)?$/], say: 'Good, every ten minutes. And what should Claude do then?' },
          { match: [/^\/loop (?!10 ?m)\d+ ?[smhd]\b/], say: 'The form is right, but you wanted every ten minutes.' },
          { match: [/^\/loop (?!\d).*(order|file|csv)/], say: 'This works, but Claude chooses the pace itself. You wanted every ten minutes, so put that right after the command.' },
          { match: [/^\/loop 10 ?m/], say: 'The pace is right. Now say what to look for: the file `orders.csv`.' },
          { match: [/^\/(schedule|goal)/], say: 'That one has another job. You want a check that repeats while you work.' },
          { match: [/^(check|look|tell|every)/], say: 'As a message, that would be done once. Put `/loop` and the pace in front.' },
        ],
        hint: 'The command, then ten minutes in the short form, then one sentence: look for the file, and tell me.',
        answer: '/loop 10m Check whether orders.csv has arrived, and tell me when it has',
        pieces: ['/loop', '10h', '10m', 'Check whether orders.csv has arrived, and tell me when it has', 'Tell me a joke'],
        piecesAnswer: [0, 2, 3],
        reply: '● CronCreate(*/10 * * * *: Check whether orders.csv has arrived…)\n  ⎿  Scheduled b7785159 (Every 10 minutes, next run 10:14 AM)\n● I\'ve scheduled the check to run every 10 minutes. It stops when this session closes. I also checked now: orders.csv is not here yet.\n(shortened)',
        good: 'Read the small print: when you close this session, the loop ends too.',
      },
      {
        kind: 'command', at: 'claude', mode: 'accept', clear: true,
        say: ['Next job: the invitation in `invitation.txt` is full of spelling mistakes. Claude should go on until **every line is spelled correctly**, without you saying "continue" each time.',
          'With `/goal`, you describe what is true at the end. Always add an emergency brake as well, for example a number of rounds: "or stop after 5 turns".'],
        accept: [/^\/goal (?!.*however long)(?=.*(spell|spelt|mistake|correct|typo|error))(?=.*\b(stop|at most|max(imum)?|no more than|up to|limit)\b.*\d+)\S+ .+/],
        nearly: [
          { match: [/^\/goal$/], say: 'And what should be true at the end? Describe it behind the command.' },
          { match: [/^\/goal (?!.*\b(stop|at most|max|maximum|no more than|up to|limit)\b).*(spell|spelt|mistake|correct|typo|error)/], say: 'A clear goal. But if one word is never "correct", Claude keeps going and uses up your plan. Add the emergency brake.' },
          { match: [/^\/goal .*(good|better|nice|perfect|great)/], say: 'When is it "good"? Nobody can check that. Say what must be true in the text.' },
          { match: [/^\/goal .+/], say: 'Say two things: what must be true in the end, and after how many turns Claude should stop.' },
          { match: [/^\/loop/], say: 'A loop repeats by the clock. Here Claude should work until something is true.' },
          { match: [/^(correct|fix|every|spell)/], say: 'As a message, Claude would work one round and then stop. Put `/goal` in front.' },
        ],
        hint: 'The command, a sentence that is true when the job is done, and a limit with a number.',
        answer: '/goal Every line in invitation.txt is spelled correctly, or stop after 5 turns',
        pieces: ['/goal', 'Make it nice,', 'Every line in invitation.txt is spelled correctly,', 'or stop after 5 turns', 'however long it takes'],
        piecesAnswer: [0, 2, 3],
        reply: '  ⎿  Goal set: Every line in invitation.txt is spelled correctly, or stop after 5 turns\n● Update(invitation.txt)\n  ⎿  Added 1 line, removed 1 line\n      2 -we are happy to welcom you on Friday 12 June at 18:00.\n      2 +we are happy to welcome you on Friday 12 June at 18:00.\n● I fixed the misspellings in invitation.txt.\n✔ Goal achieved (8s · 1 turn · 1.4k tokens) (ctrl+o to expand)\n(shortened)',
        good: 'After each round, a second Claude checks whether your sentence is true. That is why it must be something that can be checked.',
      },
      {
        kind: 'choice', at: 'claude', mode: 'auto', clear: true,
        say: 'One more job. The price list is stored online, on GitHub, and once a month Claude should check it for old prices. Your laptop may be off that day, and no computer at Kedash has to be involved.',
        ask: 'What do you use?',
        options: [
          { t: '`/schedule`', ok: true, say: 'The job runs on a computer of Anthropic, in the cloud. It can reach the price list there, but not the files on your laptop.' },
          { t: '`/loop`', say: 'A loop lives only as long as your session is open. In a month, your laptop will have been closed many times.' },
          { t: '`/goal`', say: 'A goal works on one job until it is done. It does not come back next month.' },
        ],
      },
    ],
  };

  // ── ch17 Build your first product ───────────────────────────────────────

  P['ch17-l01'] = {
    title: 'Pick something one person really needs',
    takeaway: 'A first product is small: one person, one result, one moment. Start with a plan and a first part that works.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: 'You have all the pieces. Now you plan your first product, and Claude Code helps you with the first part of it. Three ideas are on the table.',
        ask: 'Which one do you plan first?',
        options: [
          { t: 'A Monday list for Linda: whose birthday is this week?', ok: true, say: 'One real person, one clear result, every week. You will know by Tuesday if it helps.' },
          { t: 'An assistant that does everything for everybody', say: 'Where would you start, and when would it be finished? Pick one thing for one person.' },
          { t: 'A program that nobody has asked for, but it sounds clever', say: 'Clever is fun. But without somebody who needs it, you never find out if it works.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'plan',
        say: ['Before Claude builds anything, say in one or two sentences what the product is: **who** it is for, **what** the person gets, and **when**.',
          'Linda from HR forgets birthdays. She starts work on Mondays at 8:00.'],
        needs: [
          { label: 'who it is for', any: [/\blinda\b|\bhr\b/i], missing: 'For whom? A product for "somebody" is a product for nobody.' },
          { label: 'what she gets', any: [/birthday/i], missing: 'What does Linda get in the end?' },
          { label: 'when', any: [/\b(mondays?|every week|weekly|each week|8(:00| ?am)?)\b/i], missing: 'When does she need it? A birthday list on Friday is a little late.' },
        ],
        avoid: [{ any: [/\b(and also|as well as|everything|holidays|salar\w+)\b/i], say: 'It is growing already. Build the small thing first, and add more when Linda uses it.' }],
        hint: 'Finish this sentence: "Every ..., ... gets a list of ..."',
        answer: 'Every Monday before 8:00, Linda gets a short list of the birthdays in that week.',
        pieces: ['Every Monday before 8:00,', 'Linda gets', 'a short list of the birthdays in that week', 'and also the salaries and holidays', 'somebody gets'],
        piecesAnswer: [0, 1, 2],
        reply: '● Here is my plan for a small product:\n  1. A file with the names and birthdays\n  2. A skill: written instructions for making the list\n  3. A timetable: every Monday at 7:00\n  4. The result: birthdays.txt in Linda\'s folder\n  Shall I start?',
        good: 'Your one sentence became four pieces, and you know all of them from earlier chapters.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Two weeks later, Linda is happy with her list. Kenji asks: "So, is the product finished?"',
        ask: 'How can you tell?',
        options: [
          { t: 'You go on holiday, and the list still arrives. A colleague can read how it works', ok: true, say: 'A product works without its builder, and somebody else can take it over. That is why the instructions are part of it.' },
          { t: 'You start it by hand each Monday, and it never fails', say: 'Then you are part of the machine. What happens when you are ill?' },
          { t: 'It has ten more functions than you planned', say: 'More functions do not make it finished. Does it run without you?' },
        ],
      },
    ],
  };

  P['ch17-l02'] = {
    title: 'Four beats: start, look, think, do',
    takeaway: 'Write down four things before you build: what starts it, where the facts are, what must be decided, and what comes out.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: ['Nearly every small product has the same four beats: something **starts** it, it **looks** up facts, it **thinks** about them, and it **does** something. The lesson calls them Trigger, Fetch, Reason and Act.',
          'Stan wrote a plan for a reminder about unpaid invoices. One beat is missing.'],
        screen: "Stan's plan\n  Start:  every morning at 7:00\n  Look:   read the file invoice-list.csv\n  Do:     write reminders into a folder",
        ask: 'What did Stan forget?',
        options: [
          { t: 'To say which invoices need a reminder', ok: true, say: 'That is the thinking part. Without it, a customer who paid yesterday gets a reminder too.' },
          { t: 'To say when it runs', say: 'That is there: every morning at 7:00. Something between looking and doing is missing.' },
          { t: 'To say where the facts come from', say: 'That is there: the invoice list. But what should Claude decide with it?' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'plan',
        say: ['Now do it better. Describe all four beats of the reminder to Claude, in your own words.',
          'It runs every morning at 7:00. The facts are in `invoice-list.csv`. A reminder is due when an invoice has been unpaid for **more than 14 days**. The reminders go as drafts into the folder `drafts`, and Tania sends them herself.'],
        needs: [
          { label: 'start: when it runs', any: [/\b(morning|daily|every day|each day|7(:00)?( ?am)?|seven)\b/i], missing: 'What starts it? Say when it runs.' },
          { label: 'look: where the facts are', any: [/invoice[- ]?list|\.csv|\bthe list\b/i], missing: 'Where does it find the facts? Name the file.' },
          { label: 'think: what decides', any: [/\b(14|fourteen)\b|two weeks/i], out: '● Every customer on the list now has a reminder. All 212 of them.',
            missing: 'Say how Claude decides who gets a reminder.' },
          { label: 'do: what comes out', any: [/\bdrafts?\b/i], missing: 'What comes out in the end, and where? Tania wants to send them herself.' },
        ],
        avoid: [{ any: [/(?<!not |n't |never |without )\b(send|sends|sending|email|mail) (them|it|the reminders?|reminders?|each|every)\b(?! (herself|myself|only after))/i], say: 'Careful: Tania wants to send them herself. The product only prepares drafts.' }],
        hint: 'One short sentence for each beat: when it runs, which file it reads, after how many days, and where the result goes.',
        answer: 'Every morning at 7:00, read invoice-list.csv, find invoices that have been unpaid for more than 14 days, and write a reminder for each one into the folder drafts.',
        pieces: ['Every morning at 7:00,', 'read invoice-list.csv,', 'find invoices that have been unpaid for more than 14 days,', 'and send them to all customers.', 'and write a reminder for each one into the folder drafts.'],
        piecesAnswer: [0, 1, 2, 4],
        reply: '● Here is my plan:\n  Start:  every morning at 7:00, a scheduled claude -p line\n  Look:   invoice-list.csv\n  Think:  a skill with your rule, unpaid for more than 14 days\n  Do:     one draft per invoice in the folder drafts\n  Tania checks the drafts and sends them herself.',
        good: 'Four beats, four pieces you already know. Put this list at the top of your build kit.',
      },
    ],
  };

  P['ch17-l03'] = {
    title: 'Give it a leash before you let it run',
    takeaway: 'Allow only what the job needs, let a person approve what goes out, and test with an answer you already know.',
    steps: [
      {
        kind: 'choice', at: 'claude',
        say: ['Tania\'s "invoice guard" runs each morning, alone. It reads the folder `invoices` and writes one file, `warning.txt`, with the bills that are due this week. More it must not do.',
          'Everything that is not on its list is refused. ("Edit" means: write or change a file.)'],
        ask: 'Which list of permissions do you give it?',
        options: [
          { t: '`Read(./invoices/**)` and `Edit(./warning.txt)`', ok: true, say: 'It can read the bills and write one file. Even if something goes wrong, no invoice can change.' },
          { t: '`Read` and `Edit`', say: 'Then it may change every file, also the invoices themselves. It never needs that.' },
          { t: '`Edit(./invoices/**)`', say: 'The wrong way round: now it may change the bills, but it cannot write its warning.' },
        ],
      },
      {
        kind: 'prompt', at: 'claude', mode: 'plan',
        say: ['Tania wants one more thing: if a bill looks wrong, the guard should prepare an email to the supplier. An email with a wrong accusation would be embarrassing.',
          'Tell Claude how to handle these emails, so that **a person** has the last word.'],
        needs: [
          { label: 'what it is about', any: [/\b(e-?mails?|mails?|messages?|letters?)\b/i], missing: 'Say what the rule is about: the emails to suppliers.' },
          { label: 'only a draft', any: [/\b(drafts?|prepare|not send|never send|don'?t send|do not send|without sending)\b/i], out: '● I found an odd amount and sent an email to Papyrus Paper.',
            missing: 'It is sent. Say that Claude should only prepare the email.' },
          { label: 'who decides', any: [/\b(tania|approv\w*|her (ok|yes|approval)|my (ok|yes|approval)|a person|a human|i (check|read|say)|she (checks|reads|says|sends|decides)|until|waits?)\b/i], missing: 'Who reads it, and who says yes? Name the person.' },
        ],
        avoid: [{ any: [/\bif you are (sure|certain)|when you are sure|send (it )?(automatically|right away|at once|directly)/i], say: 'Claude can be sure and wrong. The last word belongs to a person, every time.' }],
        hint: 'Say what Claude may do with the email, what it may not do, and who has to agree first.',
        answer: 'Write emails to suppliers only as drafts. Never send them. Tania reads each one and decides.',
        pieces: ['Write emails to suppliers', 'only as drafts.', 'Send them right away if you are sure.', 'Never send them yourself.', 'Tania reads each one and decides.'],
        piecesAnswer: [0, 1, 3, 4],
        reply: '● Understood. If a bill looks wrong, I write a draft into the folder drafts and mention it in warning.txt. I never send anything. Tania decides.',
        good: 'To be extra safe, do not connect a sending tool at all. What the guard does not have, it cannot use.',
      },
      {
        kind: 'choice', at: 'claude',
        say: 'Everything is built. Tomorrow at 7:00 the guard could run on its own for the first time.',
        ask: 'What do you do today?',
        options: [
          { t: 'Run it by hand with last week\'s bills, where you already know the right answer', ok: true, say: 'If it finds what Tania found last week, you can trust it a little. Add one wrong bill on purpose, and see if it notices.' },
          { t: 'Nothing. Tomorrow you will see if it works', say: 'And if the file is empty tomorrow, was there no bill due, or is the guard broken? You could not tell.' },
          { t: 'Ask Claude if it is ready', say: 'It will probably say yes. A test with a known answer tells you more.' },
        ],
        reply: '● Invoices due this week (21 to 27 December):\n  - Invoice 2041: Papyrus Paper, 380 euros, due 24 December\n  Not due yet: Invoice 2042 (Green Plants, 20 January)\n(from warning.txt, shortened)',
      },
    ],
  };
})(window.PRACTICE);
