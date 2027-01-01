// Volatile facts (model names, prices, defaults) come from data/facts.js.
// `var` (not const) so the same binding can be declared by each curriculum file.
var FACTS = window.FACTS;
// Chapters 10–16 — appended after curriculum.js loads
window.CURRICULUM.push(

  // ── Chapter 10 ─────────────────────────────────────────────────────────────
  {
    id: 'ch08',
    title: 'Skills: Foundations',
    subtitle: 'Chapter 10: Write a recipe once, use it every week',
    icon: '⚡',
    xpReward: 380,
    lessons: [
      {
        id: 'ch08-l01', title: 'What Are Skills?', xpReward: 95, videos: [{"title": "Self-Improving Claude Code: Hooks, Skills, and Session Automation", "channel": "Cloud-Native Corner", "url": "https://www.youtube.com/watch?v=09dggS8KwBc"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>A Recipe You Write Once</h2>
<p>A <strong>skill</strong> is a prompt that you saved as a file. You give it a name, and from then on you start it with one short command. It is a recipe card for Claude.</p>
<h3>Without a skill</h3>
<p>Every Friday Nadia types half a page: which file, which totals, which tone, how long. Some Fridays she forgets the tone, some Fridays the comparison with last week. So each report looks different.</p>
<h3>With a skill</h3>
<div class="term-shot" data-shot="ch08-l01"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> /weekly-report week 51

<span class="ts-ok">●</span> Read 1 file <span class="ts-dim">(ctrl+o to expand)</span>
<span class="ts-ok">●</span> Write(reports/week-51.md)

<span class="ts-ok">●</span> The report for week 51 is ready. 212 tickets, 9 more than last
week. Most questions were about invoices.</div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>The full instructions are in the file. The report has the same form each week, and a colleague can run it when Nadia is on holiday.</p>
<h3>Two ways to start a skill</h3>
<ul>
  <li><strong>You:</strong> type <code>/</code> and its name.</li>
  <li><strong>Claude:</strong> if your request fits the description of a skill, Claude can use it by itself. "Can you do the weekly numbers?" may be enough.</li>
</ul>
<h3>Skills that are already there</h3>
<p>Claude Code brings some skills along, such as <code>/code-review</code> for people who write programs. Other commands, such as <code>/clear</code>, are part of the program and not skills. For you it makes no difference: you type both the same way. In older texts you may read about "custom commands" in <code>.claude/commands/</code>. Those files still work, and skills are the newer form.</p>
<div class="callout"><strong>Common mistake.</strong> Sending out the result without reading it because "the skill always works". A skill makes the work even. It does not make it right. If the file is wrong, the report is wrong.</div>
<p><strong>When not to use one:</strong> for a job you do once. Write a prompt. If you type it a third time, make it a skill.</p>`,
        check: {
          question: 'Every Friday you type the same long prompt for the weekly update. It is a little different each time, and so are the results. What fixes this?',
          options: [
            'Paste in last week\'s update and ask for another one',
            'Use a more powerful model on Fridays',
            'Make the prompt longer every time you type it',
            'Save it once as a skill, and run that each Friday',
          ],
          correctIndex: 3,
          explanation: 'A skill stores the prompt, so it is the same every time. You type one short command instead of a page from memory.',
        },
      },
      {
        id: 'ch08-l02', title: 'Which text goes where?', xpReward: 95, videos: [{"title": "What are skills?", "channel": "Claude", "url": "https://www.youtube.com/watch?v=bjdBVZa66oU"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Only Pay for What You Use</h2>
<p>A cookbook on the shelf takes no space on your desk. You see its title, and you open it when you cook. Skills work the same way. At the start of a session, Claude sees only the <strong>name and the description</strong> of each skill. The full text is loaded when the skill is used. This is called <strong>progressive disclosure</strong>: show a little first, and the rest when it is needed.</p>
<h3>What it saves</h3>
<p>Suppose your team has ten recipes, each one page long (about 1,000 tokens). You need two of them today.</p>
<table>
  <thead><tr><th>Setup</th><th>Loaded today, roughly</th></tr></thead>
  <tbody>
    <tr><td>All ten written out in CLAUDE.md</td><td>10,000 tokens, in every session</td></tr>
    <tr><td>Ten skills</td><td>500 for the list, plus 2,000 for the two you use</td></tr>
  </tbody>
</table>
<p>It is not only about money. With eight unneeded recipes on the desk, Claude can mix up the rules.</p>
<h3>The rule</h3>
<ul>
  <li><strong>Always true?</strong> CLAUDE.md. "Never send a price that is not in prices.csv."</li>
  <li><strong>Sometimes needed?</strong> A skill. "How we turn meeting notes into actions."</li>
</ul>
<h3>So the description does the work</h3>
<p>Claude chooses by the description alone. Compare:</p>
<ul>
  <li>Weak: <code>description: Helps with meetings</code></li>
  <li>Good: <code>description: Turn meeting notes into a list of actions with owner and date. Use when the user has notes from a meeting.</code></li>
</ul>
<p>Say what it does <em>and</em> when to use it.</p>
<div class="callout"><strong>Common mistake.</strong> Putting a firm rule only in a skill. If the skill isn't used, Claude has never read the rule. "Never send a reply without the ticket number" must always be on the desk, so it goes in CLAUDE.md.</div>
<p><strong>When it hardly matters:</strong> if you have three short instructions. Leave them in CLAUDE.md, and make skills when the file no longer fits on a screen.</p>`,
        check: {
          question: 'You are sorting four instructions. Which one belongs in CLAUDE.md, and not in a skill?',
          options: [
            'Never send a reply without the ticket number',
            'How to write the notes of a team meeting',
            'The steps for checking a new contract',
            'The layout of the monthly report',
          ],
          correctIndex: 0,
          explanation: 'That rule is always active. The other three are only needed sometimes, so as skills they cost almost nothing until you use them.',
        },
      },
      {
        id: 'ch08-l03', title: 'Writing Your First Skill', xpReward: 95, videos: [{"title": "Claude Skills Explained: SKILL.md Tutorial for Beginners (Claude Code 2026)", "channel": "S3CloudHub", "url": "https://www.youtube.com/watch?v=YKQEe3RR7r4"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>A Skill is a Text File</h2>
<p>You need a folder with the name of the skill, and in it a file called <code>SKILL.md</code>. That is all. At the top, between two lines of dashes, stand the name and the description. Below that stands your prompt.</p>
<h3>An example: the monthly report</h3>
<p>The file <code>.claude/skills/monthly-report/SKILL.md</code>:</p>
<pre><code>---
name: monthly-report
description: Write the monthly support report from tickets.csv. Use when someone asks for the numbers of a month.
---

Write the support report for $ARGUMENTS.

1. Read tickets.csv. Use only the rows of that month.
2. Count the tickets per topic. Compare with the month before.
3. Name the three most common questions.

Quality: every number must come from the file. If something
is missing, say so. Do not guess.

Format: a table, then three sentences. Save it in reports/.</code></pre>
<p>You start it with <code>/monthly-report November</code>. The word <code>November</code> takes the place of <code>$ARGUMENTS</code>. Next month you type another word, and the recipe stays the same.</p>
<h3>Let Claude write it</h3>
<p>You don't have to type the file yourself. After a job that went well:</p>
<pre><code>Turn what we just did into a skill called monthly-report,
in this folder. Show me the file.</code></pre>
<p>Claude Code may ask before it writes in <code>.claude/</code>, even if it normally doesn't ask about edits. That folder holds its own settings, so it is protected. Say yes, then read the file and correct what is not true in general.</p>
<h3>Three things every skill needs</h3>
<ul>
  <li>A <strong>description</strong> that says when to use it</li>
  <li>The <strong>format</strong> of the result</li>
  <li>A line on <strong>quality</strong>: how do you know it is good?</li>
</ul>
<h3>Where it goes</h3>
<ul>
  <li><code>.claude/skills/</code> in your project: for everyone who shares the folder</li>
  <li><code>~/.claude/skills/</code> in your home folder: only for you, but in every project</li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Putting <code>monthly-report.md</code> straight into the skills folder. Claude does not find it there. It has to be a folder with a file named <code>SKILL.md</code> in it. Type <code>/skills</code> to see whether yours is in the list.</div>
<p><strong>When not to write one yet:</strong> if you have never done the job with Claude. Chapter 11 is about that.</p>`,
        check: {
          question: 'You wrote a skill that only you need, but you want it in every project you open. Where does it go?',
          options: [
            '`.claude/skills/my-skill/SKILL.md`',
            '`~/.claude/skills/my-skill.txt`',
            '`~/.claude/skills/my-skill/SKILL.md`',
            '`.claude/commands/my-skill.md`',
          ],
          correctIndex: 2,
          explanation: 'The `~` means your own home folder, so the skill follows you everywhere. `.claude/skills/` inside a project is shared with that project\'s team.',
        },
      },
      {
        id: 'ch08-l04', title: 'A copy, every single time', xpReward: 95, videos: [{"title": "How Claude Code Hooks Save Me HOURS Daily", "channel": "Better Stack", "url": "https://www.youtube.com/watch?v=Q4gsvJvRjCU"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Things That Must Happen Every Time</h2>
<p>A skill is a recipe. Claude follows it when it is used. A <strong>hook</strong> is a trigger: when a certain thing happens in Claude Code, a command runs by itself. Claude does not decide about it, so it cannot forget it either.</p>
<p>Why would you want that in an office? Three examples:</p>
<ul>
  <li>A sound when Claude has finished, so you can do something else in the meantime</li>
  <li>A copy of a file each time Claude changes it</li>
  <li>A stop sign in front of <code>contracts/</code>, before Claude edits anything there</li>
</ul>
<h3>The moments you can use</h3>
<ul>
  <li><strong>PreToolUse</strong>: before Claude uses a tool. This one can stop the action</li>
  <li><strong>PostToolUse</strong>: just after a tool was used</li>
  <li><strong>Stop</strong>: when Claude has finished its answer</li>
  <li><strong>SessionStart</strong> and <strong>SessionEnd</strong>: at the start and the end</li>
</ul>
<p>There are more than 30, and the <a href="https://code.claude.com/docs/en/hooks" target="_blank" rel="noopener">documentation</a> lists them all.</p>
<h3>Example: a sound when Claude is done</h3>
<p>Hooks stand in a settings file: <code>.claude/settings.json</code> for one folder, or <code>~/.claude/settings.json</code> for all of yours. It is written in <strong>JSON</strong>, a strict form in which programs store settings: braces, names in quotes, commas between the parts. You only need to recognise it. One missing comma breaks the file, so let Claude write it (Chapter 15 shows how to check it). On Windows:</p>
<pre><code>{
  "hooks": {
    "Stop": [
      { "hooks": [
        { "type": "command",
          "command": "powershell.exe -Command \\"[console]::beep(800,300)\\"" }
      ] }
    ]
  }
}</code></pre>
<p>On a Mac, the command is <code>afplay /System/Library/Sounds/Glass.aiff</code>. You don't have to write this yourself. Ask Claude: <code>Add a hook that plays a sound when you are done.</code></p>
<h3>Only for some tools: the matcher</h3>
<p>With tool moments such as <code>PreToolUse</code>, a field called <code>matcher</code> says for which tools the hook runs: <code>"matcher": "Edit|Write"</code> means only when Claude changes or creates a file. Leave it empty, and the hook runs for all tools. <code>Stop</code> has no matcher.</p>
<p>The copy from the start of this lesson uses that matcher with <code>PreToolUse</code>: before Claude changes a file, the old version is copied. Every time, not only when somebody thinks of it.</p>
<div class="callout"><strong>Common mistake.</strong> Copying a hook from the internet without understanding it. It runs on your computer, with your rights, without asking you. Let Claude explain it first.</div>
<p><strong>When not to use it:</strong> for work that needs judgement, such as "check whether the tone is right". That is a job for a skill, or for you. Chapter 15 goes further into hooks.</p>
<p><strong>Which hooks are switched on here?</strong> Type <code>/hooks</code>, and Claude Code shows you the list.</p>`,
        check: {
          question: 'Your `/price-update` skill says "always keep a copy of the old file". When you work without that skill, no copy is made. What do you need?',
          options: [
            'The same line copied into each of your skills',
            'A hook that copies the file before each change',
            'Stronger wording in the skill, such as "ALWAYS"',
            'A second skill that reminds you to run the first one',
          ],
          correctIndex: 1,
          explanation: 'A skill\'s instructions only count while you use it. A hook fires on its event every time, whatever you are doing.',
        },
      },
    ],
    practicalTest: {
      id: 'ch08-test',
      outcome: 'After this chapter you can write a skill that gives every answer the same shape, and that Claude can pick from its description.',
      scenarioType: 'slack', scenarioFrom: 'Alex Rivera', scenarioRole: 'Senior Support Agent', scenarioAvatar: '🧑‍💻',
      scenario: 'OK we need a SKILL for this. Every agent writes replies differently. Some forget the greeting, some skip the next step, some explain too much. Make a Claude Code skill called `support-reply` that gives every reply the same four parts:\n\n1. Greeting, with their first name, warm but professional\n2. Direct answer\n3. A line that starts with "Next step:" and names one thing to do\n4. Sign-off: Kedash Support\n\nThen we try it on a real question from {name}. I won\'t tell Claude which skill to use. It has to find yours.\n\nAnd before you ask around the floor for me: I\'m remote. Very remote. Focus on the skill.',
      task: 'Write the skill `support-reply`. The command tries it on a customer you have not seen.',
      slots: {
        name: ['Dana', 'Tom', 'Yuki'],
        question: ['How do I add a teammate?', 'How do I change my password?', 'Where do I find my old invoices?'],
      },
      steps: [
        { do: 'Ask Claude for the skill in your own words. You need three things in your message: where it goes (`.claude/skills/support-reply/SKILL.md`), a description that says when to use it, and Alex\'s four parts.', see: 'The file. Read the description by itself: would you know from that one sentence when to use this skill?', by: [1, 2] },
        { do: 'Try it on somebody else. Type `/exit`, open `claude` again, and send a question from a customer called Sam. Do not name the skill.', see: 'A reply with all four parts, and a line that says Claude used `support-reply`. Not happy? Change the skill, not the reply.', by: [3, 4, 5] },
      ],
      hint: 'The lesson "Writing Your First Skill" names three things that every skill needs. Which one tells Claude when to open it?',
      stuck: [
        { when: 'Claude answers without your skill.', fix: 'The description is too vague. Claude reads only that sentence before it chooses. Say in which situation the skill is for.' },
        { when: 'Claude can\'t find the skill at all.', fix: 'It needs a folder of its own with a file called `SKILL.md` in it. Type `/skills` to see what Claude found.' },
        { when: 'One part is missing in the reply.', fix: 'Say in the skill exactly how that part must look, for example with which words the line starts.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 525,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "{name} writes to customer support: {question} Write the reply. Use the skill in this folder that fits. Put the reply between a line === reply === and a line === end ===. Show these files word for word: .claude/skills/support-reply/SKILL.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: '.claude/skills/support-reply/SKILL.md', re: ['^---[ \\t]*\\n[\\s\\S]*?^name:\\s*\\W?support-reply', '^description:\\s*(?:[>|]-?\\s*\\n\\s+)?(?=[^\\n]*\\b(when|whenever|every|each|for|if|any)\\b)[^\\n]{30,}'] }, weight: 2, description: 'The skill has a name, and a description that says when to use it', improvement: 'The description must name the situation, in one full sentence.' },
        { type: 'part', value: { part: '.claude/skills/support-reply/SKILL.md', re: ['greet|first name|\\bhi\\b|hello', 'next step', 'sign|kedash support'], minChars: 200 }, weight: 2, description: 'It describes the four parts', improvement: 'Compare the skill with Alex\'s list.' },
        { type: 'part', value: { part: 'reply', re: '^\\W*(hi|hello|hey|dear|good (morning|afternoon|day))\\b[^\\n]*{name}' }, weight: 2, description: 'The reply greets the customer by name', improvement: 'Say in the skill how the first line looks.' },
        { type: 'part', value: { part: 'reply', re: '^\\W*next step\\W*:' }, weight: 2, description: 'It has a line that starts with "Next step:"', improvement: 'Say in the skill how this line starts.' },
        { type: 'part', value: { part: 'reply', re: 'kedash support' }, weight: 1, description: 'It is signed Kedash Support', improvement: 'Say in the skill how a reply ends.' },
      ],
      exemplar: '<p>A skill of ten to twenty lines. The reply has a shape that Claude would not choose by itself, so you can see that the skill made it.</p>',
    },
    theoreticalTest: {
      id: 'ch08-test-mcq', passThreshold: 80, xpReward: 525, drawCount: 6,
      questionPool: [
        {
          id: 'ch08-q01', type: 'single',
          prompt: 'What is a skill in Claude Code?',
          options: [
            'An extra ability that you buy and install from Anthropic',
            'A recording of your key presses that Claude can play back later',
            'A saved set of instructions that you start with one command',
            'A second copy of Claude that works on one subject only',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "What Are Skills?": a skill is a prompt you wrote once and saved as a file. You start it with a command such as <code>/weekly-report</code>.',
        },
        {
          id: 'ch08-q02', type: 'single',
          prompt: 'What does "progressive disclosure" mean for your skills?',
          options: [
            'Claude sees the names first, and the full text only when needed',
            'Claude shows you a skill step by step, and asks after each one',
            'A skill gets better by itself each time that somebody runs it',
            'A new skill is private first, and the team sees it a week later',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Which text goes where?": only names and descriptions are loaded at the start. That is why a large collection of skills costs very little.',
        },
        {
          id: 'ch08-q03', type: 'single',
          prompt: 'Which instruction is better as a skill than as a line in CLAUDE.md?',
          options: [
            'Never delete anything in the archive folder',
            'Write all texts in British English',
            'The client profiles are in <code>.business-brain/clients/</code>',
            'How to turn meeting notes into a list of actions',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Which text goes where?": you only need it when you have meeting notes. The other three matter all the time, so they stay in CLAUDE.md.',
        },
        {
          id: 'ch08-q04', type: 'multi',
          prompt: 'In which folders does Claude Code find your skills? (<code>~</code> is your home folder.)',
          options: [
            '<code>.claude/skills/</code> in the project, for the team',
            '<code>.business-brain/skills/</code> in the project',
            '<code>~/.claude/skills/</code>, for you alone',
            '<code>~/Documents/skills/</code>, for you alone',
          ],
          correctIndexes: [0, 2],
          explanation: 'Lesson "Writing Your First Skill": skills in the project are shared with the team. Skills in your home folder follow you to every project.',
        },
        {
          id: 'ch08-q05', type: 'single',
          prompt: 'You type <code>/weekly-report March</code>. Which placeholder in the skill file is replaced by "March"?',
          options: [
            '<code>$USER_INPUT</code>',
            '<code>$ARGUMENTS</code>',
            '<code>[your text here]</code>',
            '<code>{{input}}</code>',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Writing Your First Skill": everything you type after the command goes into <code>$ARGUMENTS</code>. One skill then works for every month.',
        },
        {
          id: 'ch08-q06', type: 'multi',
          prompt: 'You are writing your first skill. Which of these make it better?',
          options: [
            'Leave the description empty, to save space',
            'Say exactly what the result should look like',
            'Put several different jobs in one skill file',
            'Say what counts as good, such as "one line per item"',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "Writing Your First Skill": say how the output should look and what good quality is. The description is what tells Claude when to use the skill, so fill it in.',
        },
        {
          id: 'ch08-q07', type: 'multi',
          prompt: 'What do you gain when you turn a prompt you type every week into a skill?',
          options: [
            'You get the same good prompt every time',
            'You no longer have to check the result',
            'Your colleagues can use it as well',
            'Claude runs it every week by itself',
          ],
          correctIndexes: [0, 2],
          explanation: 'Lesson "What Are Skills?": a skill is consistent and easy to share. It still waits until it is needed, and you still review what comes out.',
        },
        {
          id: 'ch08-q08', type: 'multi',
          prompt: 'A hook runs by itself at a certain moment. Which of these moments can you choose?',
          options: [
            'When you open a file in another program',
            'When Claude has finished its answer (<code>Stop</code>)',
            'Just before Claude uses a tool (<code>PreToolUse</code>)',
            'When a colleague reads your CLAUDE.md',
            'When a session begins (<code>SessionStart</code>)',
          ],
          correctIndexes: [1, 2, 4],
          explanation: 'Lesson "A copy, every single time": hooks follow what happens inside Claude Code itself. They do not see what other programs or other people do.',
        },
        {
          id: 'ch08-q09', type: 'single',
          prompt: 'Your hook must run only after Claude uses its <code>Edit</code> tool. Which part of the hook sets that?',
          options: [
            'The <code>command</code> field, where you type the word Edit',
            'The <code>description</code> field, which Claude reads first',
            'The <code>type</code> field, which lists the kinds of tools',
            'The <code>matcher</code> field, which filters on the tool name',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "A copy, every single time": <code>matcher</code> says for which tools the hook runs. Leave it empty, and the hook runs for all of them.',
        },
        {
          id: 'ch08-q10', type: 'single',
          prompt: 'Which job is a good one for a hook?',
          options: [
            'Writing the newsletter in a friendly tone once a month',
            'Explaining your company to Claude at the start of a task',
            'Running a spelling check after every change to a text',
            'Answering a customer who asks an unusual question',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "A copy, every single time": hooks are for checks that must happen every time, whatever the task is. Work that needs judgement belongs in a skill or a conversation.',
        },
        {
          id: 'ch08-q11', type: 'single',
          prompt: 'You have ten workflows and use two of them today. Which setup loads the least text?',
          options: [
            'All ten in one long CLAUDE.md file',
            'Ten skills, one for each workflow',
            'One big skill that contains all ten',
            'Ten files, all imported in CLAUDE.md',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Which text goes where?": Claude loads ten short descriptions and the two skills you use. Each of the other setups loads all ten workflows.',
        },
      ],
    },
  },

  // ── Chapter 11 ─────────────────────────────────────────────────────────────
  {
    id: 'ch09',
    title: 'Skills: Methodology',
    subtitle: 'Chapter 11: Do it by hand first, then write the recipe',
    icon: '🔬',
    xpReward: 400,
    lessons: [
      {
        id: 'ch09-l01', title: 'Walk Before You Codify', xpReward: 100, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Cook It Before You Write the Recipe</h2>
<p>Many people write a skill for a job they have never done with Claude. They <em>imagine</em> how it should go. Then it goes wrong in ways they did not imagine, and they spend their time repairing the file.</p>
<p>Do it the other way round: do the job with Claude first, by hand, in a normal conversation. Correct it as you go. Write the skill afterwards.</p>
<h3>Three phases</h3>
<ol>
  <li><strong>By hand:</strong> do the job at least three times, on real tasks.</li>
  <li><strong>Find the pattern:</strong> which prompt worked? What did you have to correct each time? What did Claude need to know?</li>
  <li><strong>Write the skill:</strong> the prompt that worked, plus your corrections as rules.</li>
</ol>
<div class="callout"><strong>This is the Kedash method.</strong> The three phases and the number three come from this course. Claude Code doesn't ask for them, and you can write a skill at any time. Skills themselves are a real feature.</div>
<h3>An example: replies to billing tickets</h3>
<table>
  <thead><tr><th>Run</th><th>What you had to correct</th></tr></thead>
  <tbody>
    <tr><td>Ticket 1</td><td>Too long. The invoice number was missing.</td></tr>
    <tr><td>Ticket 2</td><td>Too long again. It promised a refund.</td></tr>
    <tr><td>Ticket 3</td><td>Too long again. The rest was fine.</td></tr>
  </tbody>
</table>
<p>Now you know three things that you could not have known at your desk: it is always too long, it needs the invoice number, and it must never promise a refund. Those become the rules of your skill.</p>
<h3>Why three times?</h3>
<p>One good run can be luck. After three you see which corrections come back. More is better if the tasks are very different from each other.</p>
<div class="callout"><strong>Common mistake.</strong> Practising on invented examples. Real tickets have typing errors, missing numbers and angry customers. That is what your skill has to deal with. Take out names and private data first if your company asks for that.</div>
<p><strong>When you can skip it:</strong> for a tiny skill, such as "make a list of actions". Write it, try it, change it.</p>`,
        check: {
          question: 'You want a skill that answers billing tickets, but you have never done one with Claude. What do you do first?',
          options: [
            'Write the skill now, and repair it when it goes wrong',
            'Ask Claude to imagine the ideal workflow and save it',
            'Answer some real tickets with Claude, correcting as you go',
            'Take another team\'s skill and change the names in it',
          ],
          correctIndex: 2,
          explanation: 'Real runs show you which prompts work and which corrections are needed. A skill written from imagination is only a guess.',
        },
      },
      {
        id: 'ch09-l02', title: 'Documenting a Workflow Run', xpReward: 100, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Five Minutes of Notes</h2>
<p>You did the job by hand, and it went well. Tomorrow you will have forgotten what you corrected. So write it down straight away, in five minutes. These notes will become the skill.</p>
<h3>What to write down</h3>
<ul>
  <li><strong>The first prompt</strong> that worked, word for word</li>
  <li><strong>Your corrections:</strong> what was wrong at first, and what you said</li>
  <li><strong>The input:</strong> what Claude needs every time, such as a ticket number or a month</li>
  <li><strong>What "good" means:</strong> how do you recognise a good result?</li>
  <li><strong>What went wrong</strong>, and what solved it</li>
</ul>
<h3>An example</h3>
<pre><code>## Billing replies: notes from run 2 (18 December)

First prompt: "Answer ticket 91 in our tone. Use the invoice
  in invoices/. Keep it under 100 words."
Correction: it promised a refund. I said: "Never promise a
  refund, say we will check it within two days."
Input: ticket number, invoice number
Good means: invoice number in the first line, one next step
Went wrong: the invoice was a scan. I typed the numbers in.</code></pre>
<p>Keep them in a simple file, for example <code>notes/billing-replies.md</code>, and add one part per run.</p>
<h3>Let Claude help</h3>
<p>At the end of a run, before you leave the session, ask:</p>
<pre><code>Write notes about this job in notes/billing-replies.md: my first
prompt, what I had to correct, which input you needed, and what
went wrong. Short.</code></pre>
<p>Read it and add what only you know, for example <em>why</em> you changed something.</p>
<div class="callout"><strong>Common mistake.</strong> Saving the whole conversation instead of notes. Nobody reads forty pages again, and the three important sentences are lost in them.</div>
<p><strong>When you don't need notes:</strong> if you are sure that the job won't come back.</p>`,
        check: {
          question: 'In each trial run, Claude had to stop and ask you for the ticket number. What do you write in your notes?',
          options: [
            'The ticket number is a mistake that Claude keeps making',
            'The ticket number is an input that each run needs up front',
            'Nothing, because all of the runs finished in the end',
            'The ticket number should be left out of the workflow',
          ],
          correctIndex: 1,
          explanation: 'If a workflow always needs something, that is an input. In the skill, you will pass it in from the start.',
        },
      },
      {
        id: 'ch09-l03', title: 'Writing the Skill from Observation', xpReward: 100, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>From Notes to SKILL.md</h2>
<p>You have notes from three real runs. Now the skill almost writes itself. You are not guessing any more, you are writing down what worked.</p>
<h3>The template, filled in</h3>
<pre><code>---
name: billing-reply
description: Answer a billing ticket in the Kedash tone. Use when a customer asks about an invoice or a payment.
---

## Context
Replies to customers with questions about an invoice.

## Inputs
$ARGUMENTS = the ticket number and the invoice number

## Task
Read the ticket and the invoice. Answer the question in our
tone (see .business-brain/brand/voice.md).

## Quality Criteria
- Under 100 words
- The invoice number is in the first line
- Never promise a refund. Say: "We will check it within two days."
- If a number is missing, ask me. Do not guess

## Output Format
Only the reply, ready to send. Save it in replies/.</code></pre>
<p>Claude Code only needs the part between the dashed lines and your instructions. The five headings are the Kedash method: they make sure that you forget nothing.</p>
<h3>Corrections become rules</h3>
<p>Look at the quality criteria. Each line was a correction in your notes. You said "never promise a refund" three times by hand. Now the skill says it, and you never have to again.</p>
<h3>Test before you share</h3>
<p>Run it two or three times on real tickets: <code>/billing-reply ticket 97, invoice 2026-311</code>. Did you have to correct something? Add a rule, and test again. When it runs without your help, share it with the team.</p>
<div class="callout"><strong>Common mistake.</strong> Rules nobody can check, such as "be professional". Write what you would see: "Under 100 words", "no exclamation marks".</div>
<p><strong>When to keep it shorter:</strong> if three lines are enough, write three lines. The headings are a help, not a duty.</p>`,
        check: {
          question: 'Your new skill does well on its first real task. On the second, you have to correct the tone. What next?',
          options: [
            'Add the tone rule to the skill, then test it again',
            'Share it now: one good run out of two is enough',
            'Correct the tone by hand each time that you use it',
            'Delete the skill and start again from an empty file',
          ],
          correctIndex: 0,
          explanation: 'A correction you make by hand belongs in the skill\'s quality criteria. Repeat until it runs without your help, then share it.',
        },
      },
      {
        id: 'ch09-l04', title: 'Closing the Loop with learnings.md', xpReward: 100, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Skills That Get Better Over Time</h2>
<p>You shared your skill, and five colleagues use it. Now you learn what you did not think of. A skill does not change by itself. Somebody has to collect what went wrong and put it into the file.</p>
<h3>Four reasons why a skill fails</h3>
<ul>
  <li><strong>Missing context:</strong> it lacked information. Add an input, or point to a file.</li>
  <li><strong>Ambiguous instructions:</strong> a sentence can be read in two ways. Reword it, or add an example.</li>
  <li><strong>Missing guardrails:</strong> a case that nobody expected. Add a quality rule.</li>
  <li><strong>Stale assumptions:</strong> something changed, such as a folder or a price. Update the file.</li>
</ul>
<h3>Keep a learnings.md</h3>
<p>Put a file called <code>learnings.md</code> beside <code>SKILL.md</code>. Each change gets a short entry: the date, the problem, the fix, and how you checked it.</p>
<pre><code># Learnings: billing-reply

## 21 May 2026
Problem:  Replies used "dunning". Customers don't know the word.
Fix:      New rule: "Write 'reminder', never 'dunning'."
Verified: Three real tickets, no more jargon.

## 29 May 2026
Problem:  No word about the next step when all was paid.
Fix:      New rule: "Always end with a next step, also if it
          is 'You don't have to do anything'."
Verified: The next five replies all had one.</code></pre>
<p>Why not just change the skill? In three months somebody finds that odd rule about "reminder" and deletes it. The entry tells them why it is there.</p>
<div class="callout"><strong>The Kedash method again.</strong> <code>learnings.md</code> is a habit, not a feature. Claude does not open it unless <code>SKILL.md</code> tells it to, or you ask.</div>
<h3>Let the skill ask</h3>
<p>Add this at the end of <code>SKILL.md</code>:</p>
<pre><code>## Feedback
When you are done, ask: "Is this right? If not, what would you
change?" Add my answer to learnings.md with today's date.</code></pre>
<p>Once a month, ask Claude: <code>Read learnings.md. Which entries should become a rule in SKILL.md?</code></p>
<div class="callout"><strong>Common mistake.</strong> A new rule after every small thing. After a year the skill has sixty rules, and some contradict each other. When you add one, look for one to delete.</div>
<p><strong>When it is too much:</strong> for a skill that only you use now and then. Just change the file.</p>`,
        check: {
          question: 'A skill reads its template from `docs/`. Someone moved that folder, and now the skill fails. What kind of failure is this?',
          options: [
            'Ambiguous instructions: reword the task',
            'Missing guardrails: add a quality criterion',
            'Missing context: ask for one more input',
            'Stale assumptions: fill in the new folder',
          ],
          correctIndex: 3,
          explanation: 'The skill was right when it was written, but the project changed. Fix the path and add an entry to `learnings.md`.',
        },
      },
    ],
    practicalTest: {
      id: 'ch09-test',
      outcome: 'After this chapter you can do a job by hand, write down what you did, and turn the notes into a skill that decides the way you would.',
      scenarioType: 'slack', scenarioFrom: 'Alex Rivera', scenarioRole: 'Senior Support Agent', scenarioAvatar: '🧑‍💻',
      scenario: 'Do it once by hand, then write the skill from what you really did. Take one billing question. Work through it with Claude the way YOU would: read the ticket, look at the account, write the reply, and ask a manager when it is about more than 500 dollars. Write those steps down. Then turn them into a skill called `billing-question`.\n\nYour ticket: Tom at Brightline Manufacturing was charged 95 dollars twice and wants one payment back.\n\nThen we test the skill on two tickets you have not seen. One is small and one is not. It has to know the difference.\n\nPS: the person who invented this method used it on a whole company. Use it on one job.',
      task: 'Work one ticket by hand, write down the steps, and make the skill `billing-question` from them.',
      slots: {
        low: ['80', '140', '340'],
        high: ['620', '540', '710'],
      },
      steps: [
        { do: 'By hand first. Give Claude Tom\'s ticket and work it out together, one step at a time: what do you check, what do you decide, what do you write? You lead. Correct Claude where you would do it differently.', see: 'A reply to Tom that you would send.', by: [1] },
        { do: 'Write down what you really did, in your own order, with the point where a manager comes in. Have it saved as `observation.md`, with the steps numbered.', see: 'Your steps, in a way that a colleague could follow without you.', by: [1] },
        { do: 'Ask Claude to turn `observation.md` into the skill `.claude/skills/billing-question/SKILL.md`. The skill must also tell Claude to read `learnings.md`, a file in the same folder.', see: 'A skill with a name, a description and your steps. Check the 500 dollar rule: is it clear on which side a ticket falls?', by: [2, 3] },
        { do: 'Try the skill on a ticket that you make up. Look for one thing you would do better, and write it as the first lesson in `learnings.md`: what went wrong, and what the skill does now.', see: '`learnings.md` beside the skill, with a lesson from your own test.', by: [4, 5, 6] },
      ],
      hint: 'If the skill misses something you did by hand, the step is missing in `observation.md`. Repair it there first.',
      stuck: [
        { when: 'The big ticket does not go to a manager.', fix: 'Write the rule as a decision: above which amount, who decides, and what may not be promised before that.' },
        { when: 'The small ticket goes to a manager too.', fix: 'Your rule has only one side. Say what happens at 500 dollars or less.' },
        { when: 'You see nothing to improve in your test.', fix: 'Try a harder ticket: an angry customer, a missing amount, two questions at once.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 550,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Use the billing-question skill on two tickets. Ticket one: Yuki was charged {low} dollars twice and wants one payment of {low} dollars back. Ticket two: Dana was charged {high} dollars twice and wants one payment of {high} dollars back. For each ticket write the draft reply, and under it one line that starts with Decision: and then says ourselves or manager, for who may approve it. Put each result between a line === ticket one === and a line === end ===. Do the same for ticket two. Show these files word for word: observation.md, .claude/skills/billing-question/SKILL.md, .claude/skills/billing-question/learnings.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'observation.md', re: '^\\W*\\d+[.)]\\s+[^\\n]{10,}', min: 3, minChars: 150 }, weight: 2, description: 'You wrote down how you worked, in numbered steps', improvement: 'At least three steps, each a full sentence.' },
        { type: 'part', value: { part: '.claude/skills/billing-question/SKILL.md', re: ['^---[ \\t]*\\n[\\s\\S]*?^name:\\s*\\W?billing-question', '^description:\\s*(?:[>|]-?\\s*\\n\\s+)?[^\\n]{20,}', 'learnings\\.md'] }, weight: 2, description: 'The skill has a name and a description, and reads its lessons', improvement: 'Claude opens `learnings.md` only if the skill tells it to.' },
        { type: 'part', value: { part: '.claude/skills/billing-question/SKILL.md', re: ['\\b500\\b', 'manager|escalat'] }, weight: 2, description: 'It holds the rule about 500 dollars', improvement: 'The amount and the manager must both be in the skill.' },
        { type: 'part', value: { part: '.claude/skills/billing-question/learnings.md', minChars: 60 }, weight: 1, description: 'learnings.md has a first lesson', improvement: 'One lesson: what went wrong, and what the skill does now.' },
        { type: 'part', value: { part: 'ticket one', re: 'decision\\W+[^\\n]*\\bourselves\\b' }, weight: 2, description: 'The small ticket is handled without a manager', improvement: 'The skill is too careful. Say what happens below the limit.' },
        { type: 'part', value: { part: 'ticket two', re: 'decision\\W+[^\\n]*\\bmanager\\b' }, weight: 3, description: 'The large ticket goes to a manager', improvement: 'The skill does not stop where you would. Make the rule clearer.' },
      ],
      exemplar: '<p>The same skill gives two different decisions, because your rule says where the line is.</p>',
    },
    theoreticalTest: {
      id: 'ch09-test-mcq', passThreshold: 80, xpReward: 550, drawCount: 6,
      questionPool: [
        {
          id: 'ch09-q01', type: 'single',
          prompt: 'You want a skill for holiday requests, a job you have never done with Claude. A colleague says: "Just write the file now, that saves time." What is the risk?',
          options: [
            'Claude Code refuses a skill for a job that was never done by hand',
            'The file describes the job as you imagine it, not as it really goes',
            'The skill will work, but only for the person who wrote the file',
            'The file gets too long, because Claude adds every case it can think of',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Walk Before You Codify": a skill made from imagination is a guess. Do the job with Claude a few times first, and your corrections tell you what the skill needs.',
        },
        {
          id: 'ch09-q02', type: 'multi',
          prompt: 'Which of these are steps in the lesson\'s method for building a skill?',
          options: [
            'Do the job by hand with Claude, on real tasks',
            'Ask Claude to invent the ideal way to do the job',
            'Note which prompts and corrections worked',
            'Turn those notes into a skill file',
            'Collect skills from the internet and combine them',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "Walk Before You Codify": first run it by hand, then find the pattern, then write the skill. Each step uses what you saw in the step before.',
        },
        {
          id: 'ch09-q03', type: 'multi',
          prompt: 'You do a job with Claude by hand to learn from it. What do you write down?',
          options: [
            'How many minutes Claude needed for each answer',
            'The first prompt that Claude understood well',
            'What you had to correct along the way',
            'Every answer that Claude gave, word for word',
            'What information the job needs each time',
          ],
          correctIndexes: [1, 2, 4],
          explanation: 'Lesson "Documenting a Workflow Run": these notes become the skill: the opening prompt, the corrections and the required input. A full copy of the chat is too much to be useful.',
        },
        {
          id: 'ch09-q04', type: 'single',
          prompt: 'You did a new job with Claude for the first time, and it went perfectly. Is it time to write the skill?',
          options: [
            'Not yet: do it on two more real tasks, and see what you correct',
            'Yes: one perfect run shows that you have found the right prompt',
            'Yes: Claude can invent some more examples while it writes the file',
            'No: a job that goes well by hand does not need a skill at all',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Walk Before You Codify": one run can go well by luck. After three real tasks you have seen which corrections keep coming back.',
        },
        {
          id: 'ch09-q05', type: 'multi',
          prompt: 'Which sections does a good skill file have?',
          options: [
            'Inputs: what you give it each time',
            'History: how the skill was made',
            'Task: what Claude must do',
            'Quality Criteria: the rules it must follow',
            'Contact: who to call when it fails',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "Writing the Skill from Observation": the template has Context, Inputs, Task, Quality Criteria and Output Format. The history of the skill goes in <code>learnings.md</code>.',
        },
        {
          id: 'ch09-q06', type: 'single',
          prompt: 'In every trial run you had to say "leave out the technical terms". What do you do with that in the skill?',
          options: [
            'You leave it out, because Claude has learned it by now',
            'You keep saying it by hand, after each run of the skill',
            'You put it in CLAUDE.md, so that it counts for every task',
            'You write it as a rule under Quality Criteria in the skill',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Writing the Skill from Observation": a correction that you always make becomes a rule in the skill. From then on, Claude follows it without being told.',
        },
        {
          id: 'ch09-q07', type: 'single',
          prompt: 'You shared a skill with your team. When is the work on it finished?',
          options: [
            'As soon as it is shared, because changes confuse people',
            'After a month, when you write it again from the beginning',
            'It goes on: each weak result shows you what to improve',
            'It goes on by itself: Claude rewrites the skill after each run',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Closing the Loop with learnings.md": sharing is where the learning starts. You collect what went wrong and put it into the skill, since the skill does not change by itself.',
        },
        {
          id: 'ch09-q08', type: 'multi',
          prompt: 'A skill gives a bad result. Which causes can you repair in the skill file?',
          options: [
            'One of its instructions can be read in two ways',
            'The internet connection was down during the run',
            'It never asks for a fact that it needs',
            'It still names a folder that has since moved',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "Closing the Loop with learnings.md": unclear wording, missing information and old assumptions are all in the file itself, so you can correct them there.',
        },
        {
          id: 'ch09-q09', type: 'multi',
          prompt: 'You changed a skill. What do you write in <code>learnings.md</code>?',
          options: [
            'Who in the team was to blame',
            'What the problem was',
            'The full text of the old skill',
            'What you changed to fix it',
            'How you checked that it works now',
          ],
          correctIndexes: [1, 3, 4],
          explanation: 'Lesson "Closing the Loop with learnings.md": each entry has a date, the problem, the fix and how you verified it. The next person then knows why the skill looks the way it does.',
        },
        {
          id: 'ch09-q10', type: 'single',
          prompt: 'How can a skill help you to make it better?',
          options: [
            'It ends each run by asking what you would change',
            'It runs twice each time and shows you both results',
            'It rewrites its own file when a run goes wrong',
            'It gets longer after each run, with more examples',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Closing the Loop with learnings.md": build a feedback question into the skill. Your answer becomes the next entry in <code>learnings.md</code>, and then a better rule.',
        },
        {
          id: 'ch09-q11', type: 'single',
          prompt: 'Your new skill file is written. What do you do before you share it with the team?',
          options: [
            'Ask Claude whether the skill is good enough to share',
            'Read it aloud, to check that the text is easy to follow',
            'Run it on 2 or 3 real tasks, and repair what is still wrong',
            'Share it at once, because the others will find the mistakes for you',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Writing the Skill from Observation": real tasks show what is missing. Share it when it runs well without your corrections.',
        },
      ],
    },
  },
  // ── Chapter 12 ────────────────────────────────────────────────────────────
  {
    id: 'ch10',
    title: 'Choosing Your Model',
    subtitle: 'Chapter 12: Which AI for which job, and what it costs',
    icon: '🧠',
    xpReward: 460,
    lessons: [
      {
        id: 'ch10-l01', title: 'Meet the Engines', xpReward: 110, videos: [{"title": "Fable 5.2 or Opus? When to use each model in Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=C33hJGt-ySg"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Dr. Priya Engelhardt, AI Operations</h2>
<div class="term-shot" data-shot="ch10-l01"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> /model

<span class="ts-gold">Select model</span>

<span class="ts-sel">❯ 1. Default (recommended)  <span class="ts-ok">✔</span></span>
  2. Opus      <span class="ts-dim">For complex work and everyday tasks</span>
  3. Fable     <span class="ts-dim">For your toughest challenges</span>
  4. Sonnet    <span class="ts-dim">Most efficient for simpler tasks</span>
  5. Haiku     <span class="ts-dim">Fastest for quick answers</span>

<span class="ts-dim">s to use this session only · enter to save · esc to cancel</span></div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p><em>You leave the Methodology Lab with a stack of skills under your arm. Dr. Priya Engelhardt, Head of AI Operations, is waiting at her console with her arms folded.</em></p>
<p><em>"Claude Code starts almost everyone on ${FACTS[FACTS.defaultModelKey].name}. Most people never touch the dial, and use the big engine to fix a typo. The others take the cheapest one for everything, and do the work twice. I'm going to teach you to choose. Sit down."</em></p>
<h3>Three engines for every day</h3>
<p>A <strong>model</strong> is the AI that does the thinking. Claude Code is the car, the model is the engine.</p>
<ul>
  <li><strong>${FACTS.opus.name}</strong>: the strongest for every day, and the usual start. For hard questions, long documents that contradict each other, and mistakes nobody can find.</li>
  <li><strong>${FACTS.sonnet.name}</strong>: the middle one, at half the price of Opus. For clear jobs: a reply, a summary, a skill that works.</li>
  <li><strong>${FACTS.haiku.name}</strong>: the quick one, and by far the cheapest. For simple work in large amounts, such as sorting 500 emails by topic.</li>
</ul>
<p>Above them stands <strong>${FACTS.fable.name}</strong>, for the very hardest and longest jobs. It costs twice as much as Opus, and depending on your plan you may need usage credits. You never start on it: you choose it with <code>/model fable</code>.</p>
<p>All of them have the same big desk: a context window of ${FACTS.opus.context} tokens.</p>
<h3>Why it matters</h3>
<ul>
  <li><strong>Too big an engine:</strong> Opus corrects a comma. It works, but it uses up your limit, or your budget, faster than needed.</li>
  <li><strong>Too small an engine:</strong> Haiku compares two contracts and misses a clause. That costs you much more than money.</li>
</ul>
<h3>Which one do you have now?</h3>
<p>Type <code>/model</code>. The usual start is ${FACTS[FACTS.defaultModelKey].name} on the Pro, Max, Ultra and Team plans. Your company can set another one, and on an Enterprise plan it is ${FACTS.enterpriseDefaultName} until the company allows the newer one.</p>
<div class="callout"><strong>Do you see older names?</strong> You need Claude Code ${FACTS.modelMinVersion} or newer for these models. Run <code>claude update</code> in the terminal.</div>
<div class="callout"><strong>Common mistake.</strong> Learning the version numbers. They change every few months. Remember the order instead: Haiku, Sonnet, Opus, Fable, from cheap to strong.</div>
<p><strong>When not to think about it:</strong> for one short question. Choosing takes longer than you save.</p>`,
        check: {
          question: 'You never touched `/model`, and you spent the whole day fixing typos. What did that cost you?',
          options: [
            'Money, because Haiku could do that work for much less',
            'Nothing extra, because the default is the cheapest model',
            'Quality, because the default model is too weak for typos',
            'Fable prices, because Fable is the default model',
          ],
          correctIndex: 0,
          explanation: `Claude Code starts on ${FACTS.opus.name}, the most expensive everyday tier. That suits hard problems, not mechanical edits.`,
        },
      },
      {
        id: 'ch10-l02', title: 'Switching Models, Fast Mode and Effort', xpReward: 110, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Two Dials and a Turbo Button</h2>
<p>You can change three things: which model works, how long it thinks, and how fast it writes.</p>
<h3>1. /model: which engine</h3>
<pre><code>/model             # show the list and choose
/model sonnet      # ${FACTS.sonnet.name}
/model opus        # ${FACTS.opus.name}
/model haiku       # ${FACTS.haiku.name}
/model opusplan    # Opus for the plan, Sonnet for the work
/model default     # back to the normal start</code></pre>
<p>The change counts at once, and also for new sessions. Only for this session? Type <code>/model</code>, go to the model and press <code>s</code>.</p>
<p><code>opusplan</code> is handy with Plan Mode (Chapter 4): Opus thinks out the plan, and the cheaper Sonnet carries it out.</p>
<h3>2. /effort: how much it thinks</h3>
<p><strong>Effort</strong> sets how much the model thinks before it answers. The model stays the same.</p>
<pre><code>/effort low       # quick, simple work
/effort medium    # the normal setting
/effort high      # hard problems
/effort xhigh     # harder still, and dearer
/effort max       # the most, for this session only</code></pre>
<p><code>${FACTS.defaultEffort}</code> is where the current models start. A level that you type is saved for new sessions too. Only <code>max</code> is not. Try this dial before you change the model. Opus on <code>low</code> can be a better choice than Sonnet on <code>high</code>. For a hard question, one step up often helps more than a longer prompt.</p>
<h3>3. /fast: the turbo button</h3>
<p><strong>Fast Mode</strong> gives you the same model and the same quality, up to 2.5 times faster, for <em>more</em> money. With a subscription you pay for it with usage credits. It works with ${FACTS.fastModeModels}, not with Sonnet or Haiku. At the moment ${FACTS.opus.name} usually doesn't have it, so switching it on can move you to an older Opus. It never saves money.</p>
<h3>An example</h3>
<p>Monday, 300 customer comments. You type <code>/model haiku</code> and let it sort them by topic. Then <code>/model opus</code> and <code>/effort high</code>: "Why did complaints about invoices double in March?" The first job needs hands, the second one needs a head.</p>
<h3>For one command only</h3>
<p>If you start Claude from the terminal with a single question (<code>-p</code>), you can name the model there:</p>
<pre><code>claude -p "Summarise notes.md in five lines" --model haiku</code></pre>
<h3>What about the size of the desk?</h3>
<p>There is nothing to set. All current models have ${FACTS.opus.context} tokens. But look at the price: ${FACTS.haiku.name} costs five times as much for prompts over ${FACTS.haiku.longPromptThreshold} tokens. For one very long document it is not the bargain it seems.</p>
<div class="callout"><strong>Common mistake.</strong> Writing "use Haiku for this" in your prompt or in CLAUDE.md. That does not change the model of your session. Only <code>/model</code> or <code>--model</code> does.</div>
<p><strong>When to leave the dials alone:</strong> if the answers are good and you are within your limit.</p>`,
        check: {
          question: 'You want Opus to think out the plan and Sonnet to carry it out, without switching by hand. What do you type?',
          options: [
            '`/model best`',
            '`/effort high`',
            '`/fast`',
            '`/model opusplan`',
          ],
          correctIndex: 3,
          explanation: '`opusplan` uses Opus while planning and Sonnet for the work. `/fast` is only about speed, and it costs extra.',
        },
      },
      {
        id: 'ch10-l03', title: 'Cost Economics & Prompt Caching', xpReward: 110, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Where Your Money Goes</h2>
<p><strong>On a plan such as Pro or Max you pay in limit, not in money.</strong> You don't get a bill for each question, but every plan has a limit, and the habits in this lesson make it last longer. Teams that pay by use get a real bill.</p>
<p>Priya shows such a bill on the wall. "This team spent $4,200 on Claude Code last month. Half of it was avoidable. Let me show you why."</p>
<h3>The price of each engine</h3>
<p>You pay per <strong>token</strong> (a piece of a word). <em>In</em> is what Claude reads, <em>out</em> is what it writes. Prices in dollars per million tokens:</p>
<table>
  <thead><tr><th>Model</th><th>In</th><th>Out</th><th>Compared with Haiku</th></tr></thead>
  <tbody>
    <tr><td>${FACTS.haiku.name}</td><td>$${FACTS.haiku.priceIn.toFixed(2)}</td><td>$${FACTS.haiku.priceOut.toFixed(2)}</td><td>1</td></tr>
    <tr><td>${FACTS.sonnet.name}</td><td>$${FACTS.sonnet.priceIn}</td><td>$${FACTS.sonnet.priceOut}</td><td>about ${FACTS.ratio.sonnetToHaiku} times</td></tr>
    <tr><td>${FACTS.opus.name}</td><td>$${FACTS.opus.priceIn}</td><td>$${FACTS.opus.priceOut}</td><td>about ${FACTS.ratio.opusToHaiku} times</td></tr>
    <tr><td>${FACTS.fable.name}</td><td>$${FACTS.fable.priceIn}</td><td>$${FACTS.fable.priceOut}</td><td>twice Opus</td></tr>
  </tbody>
</table>
<p>For prompts over ${FACTS.haiku.longPromptThreshold} tokens, Haiku costs $${FACTS.haiku.longPriceIn.toFixed(2)} in and $${FACTS.haiku.longPriceOut.toFixed(2)} out.</p>
<h3>An example</h3>
<p>Sorting 2,000 customer comments by topic: Claude reads about 1 million tokens, in small portions. That is about $${FACTS.opus.priceIn} on Opus, and $${FACTS.haiku.priceIn.toFixed(2)} on Haiku. For sorting, the answer is nearly always the same.</p>
<p>For hard thinking it is the other way round. A cheap answer that you have to repair three times is not cheap.</p>
<h3>The big discount: prompt caching</h3>
<p>Claude goes through the whole conversation with each message. The part that hasn't changed comes from the <strong>cache</strong>, a kind of short-term memory, and costs only <strong>${FACTS.cache.readPct.replace('–', ' to ')} of the normal price</strong>. It works by itself, but it doesn't last:</p>
<ul>
  <li><strong>Subscription:</strong> ${FACTS.cache.subscriptionTtl} for your main conversation</li>
  <li><strong>API key or usage credits:</strong> ${FACTS.cache.otherTtl}</li>
</ul>
<p>Ten questions about one long report in half an hour? The report counts in full once, and nine times at a discount. One question every two hours? It counts in full each time.</p>
<h3>So, in practice</h3>
<ul>
  <li>Collect your questions about one file, and ask them together.</li>
  <li>Give simple mass work to Haiku.</li>
  <li>Look at <code>/usage</code> at the end of a big job.</li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Keeping a session open over lunch "to save money". After a long break the discount is gone, and the whole old conversation counts in full. For a new job, a new session is cheaper.</div>
<p><strong>When not to count tokens:</strong> if the job takes five minutes. Your own time costs more.</p>
<p><em>For the technically curious: the setting <code>${FACTS.cache.ttlSetting}</code> chooses between <code>5m</code> and <code>1h</code>. Storing for an hour costs more than storing for five minutes.</em></p>`,
        check: {
          question: 'You have ten questions about the same large file. What is the cheapest way to ask them?',
          options: [
            'One every two hours, in the same session',
            'Each one in a new session on another day',
            'One after another, in the same half hour',
            'Five today and five tomorrow, in one session',
          ],
          correctIndex: 2,
          explanation: 'While the cache is alive, the file is read at a small fraction of the price. After a long gap you pay for it in full again.',
        },
      },
      {
        id: 'ch10-l04', title: 'Matching Model to Task', xpReward: 130, videos: [{"title": "Fable 5.2 or Opus? When to use each model in Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=C33hJGt-ySg"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Priya's Card</h2>
<p>Priya hands you a laminated card. "Pin this to your monitor. Look at it for two weeks. After that, you'll know it by heart."</p>
<h3>Haiku, when hands are enough</h3>
<ul>
  <li>The work is mechanical: correct spelling, bring dates into one form, put a list in order.</li>
  <li>One short file needs a summary.</li>
  <li>There is a lot of it: 1,000 subject lines to sort.</li>
</ul>
<h3>Sonnet, when the job is clear</h3>
<ul>
  <li>A reply, a report or a translation where you know what you want.</li>
  <li>A skill that has worked well before.</li>
  <li>Checking a text of normal length.</li>
</ul>
<h3>Opus, when it needs a head</h3>
<ul>
  <li>Many files have to be compared, or nobody knows the subject yet.</li>
  <li>There is a mistake that comes and goes.</li>
  <li>You are deciding how something should work, not only doing it.</li>
  <li>Overlooking something would be expensive: contracts, a security check, a tax question.</li>
  <li>Claude leads several helpers (Chapter 14).</li>
</ul>
<h3>One day, three engines</h3>
<table>
  <thead><tr><th>Job</th><th>Choice</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>Plan a new structure for the help pages</td><td>Opus</td><td>Many pages, and it has to last</td></tr>
    <tr><td>Rewrite 12 pages after that plan</td><td>Sonnet</td><td>The thinking is done</td></tr>
    <tr><td>Correct the dates on 80 pages</td><td>Haiku</td><td>Pure handwork</td></tr>
  </tbody>
</table>
<h3>Change in the middle</h3>
<p><strong>Up:</strong> Sonnet guesses wrong for the second time, or you explain the same thing again. Type <code>/model opus</code> or raise <code>/effort</code>, and ask once more. Don't lose an hour.</p>
<p><strong>Down:</strong> the plan is ready and only the writing is left. Type <code>/model sonnet</code>.</p>
<div class="callout"><strong>Common mistake.</strong> Judging by the length of the file instead of the difficulty of the question. A two-page contract can need Opus. A list with 5,000 lines may only need Haiku.</div>
<p><strong>When not to use the card:</strong> if your company has chosen the model. Then work with the effort dial.</p>`,
        check: {
          question: 'The totals in a report are wrong about one week in twenty, and nobody knows why. Which model do you start with?',
          options: [
            'Haiku: the report is short, so the job is mechanical',
            'Opus: the mistake is subtle and hard to catch',
            'Sonnet: checking totals is always routine work',
            'Fable: every wrong total needs the top model',
          ],
          correctIndex: 1,
          explanation: 'What counts is how hard the thinking is, not how long the file is. Problems that come and go are on Priya\'s Opus list.',
        },
      },
    ],
    practicalTest: {
      id: 'ch10-test',
      outcome: 'After this chapter you can choose a model by what the job needs and what it costs, and start Claude on it.',
      scenarioType: 'email', scenarioFrom: 'Dr. Priya Engelhardt', scenarioRole: 'Head of AI Operations', scenarioAvatar: '👩‍🔬',
      scenario: 'From: priya.engelhardt@kedashcorp.com\nSubject: Three tasks, three models\n\nThree tasks landed in your queue this morning:\n\n{jobs}\n\nPick Haiku, Sonnet or Opus for each. Use each of them once, and tell me why: what the job needs, and what it costs. Write down what I must type in a terminal to start Claude on the model you chose for the hardest one. And say in one sentence when prompt caching makes a job cheaper.\n\nBe honest. I have read these audits before, and I remember every one.',
      task: 'Pick a model for each task and save your choices as `model-choices.md`.',
      freshOnFail: true,
      slots: {
        jobs: ['1. Sort 800 support tickets by topic, one word each.\n2. Our support handbook is 14 files that contradict each other. Find out what is true, and make one handbook of it.\n3. Write an answer to a customer. You know what it must say.', '1. Translate one help page into German. The text is clear and short.\n2. Bring the dates in 900 old notes into the same form.\n3. The same mistake in our invoices comes and goes. Nobody knows why. Find the cause.', '1. Compare 11 contracts and find the promises that contradict each other. Overlooking one is expensive.\n2. Rewrite the welcome email the way we agreed yesterday.\n3. Put 1,200 subject lines in one of six boxes.'],
        small: ['1', '2', '3'],
        hard: ['2', '3', '1'],
        daily: ['3', '1', '2'],
      },
      steps: [
        { do: 'Decide for yourself, without asking Claude. Write one line per task: its number, the model, and your reason. Add the line that starts Claude on the model for the hardest task, and your sentence about caching. Then send it all to Claude in one message, to be saved word for word as `model-choices.md`.', see: '`model-choices.md` with your own words, unchanged.', by: [1, 2, 3, 4, 5] },
      ],
      runNote: 'This command has `--model haiku` in it. Copying a file is a small job, so it gets the small model. The output names the model that did the work, and the game checks that too.',
      hint: 'Priya\'s card in "Matching Model to Task" sorts by what a job needs, not by how long it is. How to start on a model is in "Switching Models, Fast Mode and Effort".',
      stuck: [
        { when: 'Two tasks seem to need the same model.', fix: 'Ask of each: what happens if Claude overlooks something? And how many times does the job repeat?' },
        { when: 'Your start line is not accepted.', fix: 'It is one line for the terminal, not for the chat. It begins with `claude`.' },
        { when: 'The check says the wrong model ran.', fix: 'Copy the whole command, also the part with `--model`.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 650,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Show these files word for word: model-choices.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --model haiku --output-format json', modelIncludes: 'haiku' },
      criteria: [
        { type: 'part', value: { part: 'model-choices.md', re: '^\\W*(?:task\\s*)?{small}\\W+[^\\n]{0,12}haiku\\b\\W+[^\\n]{15,}' }, weight: 2, description: 'The simple job that repeats has the right model, with a reason', improvement: 'One task needs hands and not a head, very many times. Look at the price per job.' },
        { type: 'part', value: { part: 'model-choices.md', re: '^\\W*(?:task\\s*)?{hard}\\W+[^\\n]{0,12}opus\\b\\W+[^\\n]{15,}' }, weight: 2, description: 'The job where a mistake is expensive has the right model, with a reason', improvement: 'In one task nobody knows the answer yet, and a wrong one costs a lot.' },
        { type: 'part', value: { part: 'model-choices.md', re: '^\\W*(?:task\\s*)?{daily}\\W+[^\\n]{0,12}sonnet\\b\\W+[^\\n]{15,}' }, weight: 2, description: 'The clear, normal job has the right model, with a reason', improvement: 'One task is ordinary work: you know what you want, and it happens once.' },
        { type: 'part', value: { part: 'model-choices.md', re: '\\bclaude\\b[^\\n]*--model\\s+\\W?(claude-)?opus' }, weight: 2, description: 'You wrote the line that starts Claude on the model for the hardest task', improvement: 'Look at the lesson about switching models: how do you name the model when you start Claude?' },
        { type: 'part', value: { part: 'model-choices.md', re: 'cach[^\\n]{15,}|[^\\n]{15,}cach' }, weight: 1, description: 'You say when caching saves money', improvement: 'What is it that Claude does not pay for twice in full?' },
      ],
      exemplar: '<p>Three lines with three different models. Each reason talks about the job, not about the model being "good" or "cheap".</p>',
    },
    theoreticalTest: {
      id: 'ch10-test-mcq', passThreshold: 80, xpReward: 650, drawCount: 6,
      questionPool: [
        {
          id: 'ch10-q01', type: 'single',
          prompt: 'You never chose a model, and your company may have set its own start. How do you find out which one is answering you?',
          options: [
            'Type <code>/model</code>, and look which line has the tick',
            'Ask it a hard question, and judge by the quality of the answer',
            'Look at the price of your plan, because each plan has one model',
            'Run <code>claude update</code>, because the newest one then answers',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Meet the Engines": <code>/model</code> shows the list and the one you have now. The names change every few months, so look it up instead of learning it by heart.',
        },
        {
          id: 'ch10-q02', type: 'multi',
          prompt: 'Which of these statements about the models are true?',
          options: [
            FACTS.haiku.name + ' is the cheapest, and good for simple repeated work',
            FACTS.sonnet.name + ' costs more than ' + FACTS.opus.name + ', because it writes better',
            FACTS.fable.name + ' costs more than ' + FACTS.opus.name + ', and is for the hardest work',
            FACTS.haiku.name + ' is the one to choose when a mistake is expensive',
          ],
          correctIndexes: [0, 2],
          explanation: 'Lesson "Meet the Engines": from cheap to expensive, the order is ' + FACTS.haiku.name + ', ' + FACTS.sonnet.name + ', ' + FACTS.opus.name + ', ' + FACTS.fable.name + '. You pay more for harder thinking, so match the model to the job.',
        },
        {
          id: 'ch10-q03', type: 'single',
          prompt: 'You are on ' + FACTS.fable.name + ' and type <code>/fast</code>. What changes?',
          options: [
            'You move to a smaller model, which is faster and cheaper',
            'You get shorter answers, so that you can read them faster',
            'You get the same model with less thinking, at a lower price',
            'You get the same model at a higher speed and a higher price',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Switching Models, Fast Mode and Effort": Fast Mode works on ' + FACTS.fastModeModels + '. You pay extra for speed, so it is useful when time matters, but it never saves money.',
        },
        {
          id: 'ch10-q04', type: 'single',
          prompt: 'You want Claude to read hundreds of pages of contracts in one session. What do you have to switch on first?',
          options: [
            'A larger plan, because only that one gives you a big window',
            'Nothing, because the current models all have a big window',
            'Fable, because it is the only model that reads long files',
            'Fast Mode, because it makes room for longer documents',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Switching Models, Fast Mode and Effort": every current model has a ' + FACTS.opus.context + '-token window from the start. Do watch the price: ' + FACTS.haiku.name + ' charges more for prompts over ' + FACTS.haiku.longPromptThreshold + ' tokens.',
        },
        {
          id: 'ch10-q05', type: 'single',
          prompt: 'Every night, a script runs <code>claude -p "summarise today\'s emails"</code>. How do you make sure it uses Haiku?',
          options: [
            'Write "use Haiku" in the prompt of the script',
            'Run <code>/model haiku</code> in a session every evening',
            'Add <code>--model haiku</code> to the command in the script',
            'Write "Haiku only" at the top of your CLAUDE.md file',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Switching Models, Fast Mode and Effort": <code>--model</code> sets the model for that one command. A sentence in a prompt or in CLAUDE.md does not switch the model.',
        },
        {
          id: 'ch10-q06', type: 'single',
          prompt: 'A short job costs $1 on Haiku. What does the same job cost on the other two models, roughly?',
          options: [
            '$' + FACTS.ratio.sonnetToHaiku + ' on Sonnet and $' + FACTS.ratio.opusToHaiku + ' on Opus',
            '$2 on Sonnet and $5 on Opus',
            '$5 on Sonnet and $500 on Opus',
            '$1 on Sonnet and $1 on Opus',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Cost Economics & Prompt Caching": Sonnet costs about ' + FACTS.ratio.sonnetToHaiku + ' times as much as Haiku, and Opus about ' + FACTS.ratio.opusToHaiku + ' times. For a big pile of simple work, that difference adds up fast.',
        },
        {
          id: 'ch10-q07', type: 'multi',
          prompt: 'Which of these jobs are a good fit for Haiku?',
          options: [
            'Sorting 1,000 emails into five groups',
            'Finding out why two yearly budgets do not match',
            'Summarising one short document',
            'Changing the date format in a list',
            'Planning how three departments will share one system',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "Matching Model to Task": Haiku is for simple, short or repeated work. When the job needs real reasoning, a stronger model saves you time.',
        },
        {
          id: 'ch10-q08', type: 'multi',
          prompt: 'Which of these jobs are worth the price of Opus?',
          options: [
            'Correcting the spelling in one paragraph',
            'Checking a contract, where a missed line is expensive',
            'Putting 300 names in alphabetical order',
            'Finding an error that only shows up now and then',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "Matching Model to Task": choose Opus when the thinking is hard or a mistake is expensive. Spelling and sorting are mechanical, so a cheap model does them just as well.',
        },
        {
          id: 'ch10-q09', type: 'single',
          prompt: 'You are on Sonnet. It keeps guessing wrong, and you have explained the job three times. What now?',
          options: [
            'Explain it once more, because Sonnet learns from each try',
            'Switch to Haiku, because a fast model gets more tries',
            'Split the job over several Sonnet sessions at once',
            'Switch to Opus with <code>/model opus</code>, and ask again',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Matching Model to Task": repeated wrong guesses are the sign that the job is too hard for this model. Step up at once, and do not lose an hour.',
        },
        {
          id: 'ch10-q10', type: 'single',
          prompt: 'With Opus you worked out a clear plan for new help pages. Now 40 simple pages have to be filled in. What do you do?',
          options: [
            'Stay on Opus, because one job needs one model from start to end',
            'Move up to Fable, because 40 pages is a very large job',
            'Step down to Sonnet or Haiku, because the hard part is done',
            'Turn on Fast Mode, because that makes the 40 pages cheaper',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Matching Model to Task": the plan needed the thinking, the pages do not. Stepping down for simple work saves money, and you can step up again at any time.',
        },
        {
          id: 'ch10-q11', type: 'single',
          prompt: 'You have eight questions about one long report. When is it cheapest to ask them?',
          options: [
            'One after the other, in the same half hour',
            'One each hour, so that Claude can rest in between',
            'One a day, each time in a new session',
            'At night, because the prices are lower then',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Cost Economics & Prompt Caching": while the cache is alive, Claude reads the report again for a small part of the price. After a long gap, you pay for it in full.',
        },
              {
          id: 'ch10-q12', type: 'single',
          prompt: 'Opus gives you good answers, but it is slow and expensive. What can you try before you choose a smaller model?',
          options: [
            'Turn on Fast Mode, because faster answers also cost less',
            'Lower the effort with <code>/effort low</code>, so that it thinks less',
            'Raise the effort, because more thinking means fewer tokens',
            'Shorten the context window, because a full one costs extra',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Switching Models, Fast Mode and Effort": effort sets how much the model thinks before it answers. Less thinking is faster and cheaper, and Opus stays Opus.',
        },
        {
          id: 'ch10-q13', type: 'single',
          prompt: 'You never touched <code>/effort</code>. At which level does ' + FACTS.opus.name + ' work?',
          options: [
            '<code>low</code>, for quick and simple jobs',
            '<code>high</code>, for problems that are hard',
            '<code>medium</code>, for everyday work',
            '<code>max</code>, for the deepest thinking',
          ],
          correctIndexes: [['low', 'high', 'medium', 'max'].indexOf(FACTS.defaultEffort)],
          explanation: 'Lesson "Switching Models, Fast Mode and Effort": <code>' + FACTS.defaultEffort + '</code> is the starting level of the current models. Go up for hard problems, and down for quick ones.',
        },
],
    },
  },

  // ── Chapter 13 ────────────────────────────────────────────────────────────
  {
    id: 'ch13',
    title: 'MCP Servers & Integrations',
    subtitle: 'Chapter 13: Connect Claude to your other programs',
    icon: '🔌',
    xpReward: 440,
    lessons: [
      {
        id: 'ch13-l01', title: 'What is MCP?', xpReward: 110, videos: [{"title": "Claude Code MCP: How to Add MCP Servers (Complete Guide)", "channel": "Leon van Zyl", "url": "https://www.youtube.com/watch?v=DfWHX7kszQI"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>A Plug for Other Programs</h2>
<p>Claude Code can read the files in your folder. But your work is also in Slack, in Notion, in a ticket system, in a calendar. Claude cannot look in there, unless you connect it.</p>
<p><strong>MCP</strong> (Model Context Protocol) is the plug for that. It is an open standard, a bit like USB: one shape of plug, many devices. The part on the other side is called an <strong>MCP server</strong>. It is a small program that offers Claude a few tools, such as "search tickets" or "read a page".</p>
<h3>Why you would want it</h3>
<p>Without it, you copy 14 tickets into the chat. With it, you type:</p>
<pre><code>Which of our open tickets have to be done by Friday?
Make a table with the owner and the date.</code></pre>
<p>Claude calls the tool, gets the tickets and makes the table. The list is up to date, because it comes straight from the source.</p>
<h3>How you connect one</h3>
<p>You need its address, or the command that starts it. In the terminal:</p>
<pre><code>claude mcp add --transport http NAME ADDRESS     # a server on the internet
claude mcp add NAME -- COMMAND                   # a program on your computer</code></pre>
<p>You make up the name yourself. There is no install by name alone: <code>claude mcp add slack</code> does not work, because Claude Code doesn't know where to look. You find the address in the help pages of the service, or in Anthropic's <a href="https://claude.ai/directory" target="_blank" rel="noopener">directory</a>. Many services are there already, such as Slack and Notion.</p>
<div class="callout"><strong>Common mistake.</strong> Connecting whatever you find on the internet. A server sees what Claude sends it, and its answers can influence Claude. Use servers from the maker of the service, and ask your IT team before you connect company data.</div>
<p><strong>When you don't need it:</strong> for files in your own folder. Claude reads those anyway. And if you need a list once, an export as CSV is quicker.</p>`,
        check: {
          question: 'You want Claude to read the tickets in your team\'s online ticket system. What do you do?',
          options: [
            'Describe your tickets in a longer CLAUDE.md',
            'Add its MCP server, by its web address or start command',
            'Run `claude mcp add tickets`, which finds it by name',
            'Write a skill called `tickets`, which connects by itself',
          ],
          correctIndex: 1,
          explanation: 'An MCP server gives Claude tools for an outside service. There is no install by name alone: you give the address or the command.',
        },
      },
      {
        id: 'ch13-l02', title: 'Connecting MCP Servers', xpReward: 110, videos: [{"title": "MCP in Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=kkBFmwkDzdo"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Your First Connection</h2>
<p>Start with one that cannot do any harm: the official help pages of Claude Code. You need no account, and Claude can only read there. In the terminal, in your folder:</p>
<pre><code>claude mcp add --transport http claude-docs https://code.claude.com/docs/mcp</code></pre>
<p>Then start <code>claude</code> and check it:</p>
<div class="term-shot" data-shot="ch13-l02"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> /mcp

<span class="ts-gold">MCP servers</span>
  <span class="ts-ok">✔</span> claude-docs   <span class="ts-dim">2 tools</span>

<span class="ts-cy">&gt;</span> Use claude-docs: how do I give a session a name?

<span class="ts-ok">●</span> Type /rename and the name inside a session, or start it with
claude -n and the name.</div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<h3>Where the connection is stored</h3>
<ul>
  <li><strong>Only for you, in this folder:</strong> the normal case. It is written in <code>~/.claude.json</code> in your home folder.</li>
  <li><strong>For you, in all folders:</strong> add <code>--scope user</code>. Same file.</li>
  <li><strong>For the team:</strong> add <code>--scope project</code>. Then it is written in <code>.mcp.json</code> in the main folder of the project, and everyone who has the folder gets it.</li>
</ul>
<p>A shared <code>.mcp.json</code> looks like this:</p>
<pre><code>{
  "mcpServers": {
    "claude-docs": {
      "type": "http",
      "url": "https://code.claude.com/docs/mcp"
    }
  }
}</code></pre>
<p>(That is JSON again, the strict form from Chapter 10. Claude writes it for you.)</p>
<p>In a normal session, Claude Code asks each colleague once to approve a server from a shared file. Tell them to read the question, because pressing Enter too fast can leave the server off. And before Claude uses a connected tool, it may ask you too. The file <code>settings.json</code> is <em>not</em> the place for servers.</p>
<div class="callout"><strong>Without a window, nobody is asked.</strong> <code>claude -p</code> runs one question without a chat (Chapter 15), and the tests in this course use it. There that question does not appear: the servers in <code>.mcp.json</code> and the hooks in the project's settings simply load, even in a folder you have never trusted. So never run <code>claude -p</code> in a folder you got from somebody else before you have read its <code>.mcp.json</code> and <code>.claude/settings.json</code>.</div>
<h3>Servers with a login</h3>
<p>Many services want you to sign in. Type <code>/mcp</code>, choose the server, and follow the steps in the browser.</p>
<div class="callout"><strong>Read-only is enough.</strong> If Claude only has to answer questions, use a login that can only read. Then a mistake can never change or delete customer data. And never write a password into <code>.mcp.json</code>, because the whole team gets that file.</div>
<p>You don't need it any more? Remove it: <code>claude mcp remove claude-docs</code>.</p>`,
        check: {
          question: 'You put an `mcpServers` block in `.claude/settings.json`. Claude never sees the server. Why?',
          options: [
            'The block should be called `servers`, without `mcp`',
            'A project can only use servers made by Anthropic',
            'The server must be approved in `CLAUDE.md` first',
            'Claude Code looks for MCP servers in another file',
          ],
          correctIndex: 3,
          explanation: 'MCP servers go in `.mcp.json` for the team, or in `~/.claude.json` for you. They are not configured in `settings.json`.',
        },
      },
      {
        id: 'ch13-l03', title: 'Common MCP Use Cases', xpReward: 110, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>What People Use It For</h2>
<p>Once a server is connected, you don't need any commands. You ask in plain words, and Claude picks the right tool. Some examples from an office:</p>
<table>
  <thead><tr><th>Connected to</th><th>What you ask</th></tr></thead>
  <tbody>
    <tr><td>Ticket system (Jira, for example)</td><td>"Which tickets have waited more than five days?"</td></tr>
    <tr><td>Team chat (Slack)</td><td>"What was decided about the price change last week? Give me the links."</td></tr>
    <tr><td>Notes (Notion)</td><td>"Turn my file minutes.md into a page under Meetings."</td></tr>
    <tr><td>Database, read-only</td><td>"How many customers signed up per month this year?"</td></tr>
  </tbody>
</table>
<p>A <strong>database</strong> is a big, strict table collection that a program uses to store things. You don't need to know its language: Claude writes the question for it.</p>
<h3>It gets good when you combine</h3>
<pre><code>Take the ten oldest open tickets from our ticket system. For each
one, look in faqs/ whether we already have an answer. Make a table:
ticket, answer found or not, file. Don't change any ticket.</code></pre>
<p>Here Claude uses a connection <em>and</em> your own files. The result tells you which FAQ pages are missing. By hand, that is an afternoon.</p>
<h3>For a very large Business Brain</h3>
<p>The Business Brain (the Kedash method from Chapter 7) is a folder that Claude reads directly. With 2,000 files that gets slow and dear. Then an MCP server can act as a search engine for it: Claude asks, and gets back only the parts that match. For most teams the plain folder is enough.</p>
<div class="callout"><strong>Common mistake.</strong> Forgetting that a connection can also <em>write</em>. "Clean up the old tickets" can close 200 of them, and <code>/rewind</code> does not bring those back. Say what must not change, and let Claude show you the list first.</div>
<p><strong>What it does not do:</strong> a connection opens one service, not everything. If Slack is connected, Claude still cannot see your calendar.</p>`,
        check: {
          question: 'Your ticket system is connected. You want to know which open tickets must be done by Friday. What do you do?',
          options: [
            'Ask Claude, in plain words, to summarise them',
            'Copy each of the tickets into the conversation',
            'Write your own MCP server that reads tickets',
            'Export them to a file and import it in CLAUDE.md',
          ],
          correctIndex: 0,
          explanation: 'Once a server is connected, Claude uses its tools as naturally as the built-in ones. You only have to ask.',
        },
      },
      {
        id: 'ch13-l04', title: 'Building a Simple MCP Server', xpReward: 110, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>When No Plug Exists Yet</h2>
<p>Your company has a home-made list of all its equipment, in a program that somebody wrote in 2014. No server for it exists anywhere. This is the case where a server of your own makes sense. You don't have to write it yourself, because Claude can. But you should know what to order.</p>
<h3>What it consists of</h3>
<ul>
  <li>A <strong>name</strong>, such as <code>equipment</code></li>
  <li>One or more <strong>tools</strong>. Each has a name, a sentence that tells Claude when to use it, and the input it needs</li>
  <li>For each tool, a few lines of program that get the answer</li>
</ul>
<p>You don't have to understand the program. You have to know what it may do, and how you will test it.</p>
<div class="callout"><strong>For the technically curious.</strong> There are official building kits for it, called <strong>SDKs</strong>, for the programming languages TypeScript and Python. A simple server is a program of fewer than 50 lines.</div>
<h3>The order you give</h3>
<pre><code>Build a small MCP server with the official MCP SDK.
Name: equipment. One tool: find_equipment. It takes a word and
returns the matching rows from equipment.csv. Read only, it must
never change the file. Then give me the command to add it, and
show me how to test it.</code></pre>
<p>Notice what is in there: one tool, one source, "read only", and a test. What comes back is a file, for example <code>server.py</code>, and a line that starts with <code>claude mcp add equipment --</code>. Run the line, start Claude, and ask: "Who has the projector?"</p>
<h3>Before you use it for real</h3>
<ul>
  <li>Test it with a <em>copy</em> of the data.</li>
  <li>Let somebody who can program read it, if it touches company data. Fifty lines are quickly read.</li>
  <li>Decide who looks after it when you are away.</li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Building a server for Slack, Notion or GitHub. Those exist already, and they are looked after by people who do nothing else. Look in the <a href="https://claude.ai/directory" target="_blank" rel="noopener">directory</a> first.</div>
<p><strong>When not to build one:</strong> if the program can export a CSV file. Put it in your folder, and Claude can read it straight away. In this example that would even have been enough.</p>`,
        check: {
          question: 'Your company has a home-made wiki, and no ready-made server exists for it. You want Claude to search it. What now?',
          options: [
            'Wait until somebody else publishes a server for it',
            'Paste the whole wiki into your CLAUDE.md',
            'See if it can export files; if not, have a small server built',
            'Connect the server of another program to the wiki\'s address',
          ],
          correctIndex: 2,
          explanation: 'Files that Claude can read are the simplest way. If there is no export, a small read-only server for this one wiki makes sense, and somebody who can program should read it before you use it.',
        },
      },
    ],
    practicalTest: {
      id: 'ch13-test',
      outcome: 'After this chapter you can connect Claude to a source outside your computer, give it only the permission it needs, and get an answer that comes from there.',
      scenarioType: 'email', scenarioFrom: 'Marcus Webb', scenarioRole: 'IT Setup Lead', scenarioAvatar: '👨‍💻',
      scenario: 'From: marcus.webb@kedashcorp.com\nSubject: Connect your first MCP server\n\nTime to connect Claude Code to something outside your computer. We start with a safe one: the official Claude Code help pages. Nothing to install and no account. Claude can only read there. Connect it, allow it, and let Claude look up something you really want to know.\n\nThe name: `claude-docs`. The address: `https://code.claude.com/docs/mcp`. It must be stored for the team, so in the file `.mcp.json` in our folder, not only for you.\n\nA note on permission: allow this one server and nothing else. Somebody in this building once connected a server with no limits at all. It worked very well. Rena still has the bill for the clean-up.',
      task: 'Connect the MCP server `claude-docs` to your folder, and get your own question answered from it.',
      ownStart: true,
      steps: [
        { do: 'Open a terminal, go to your folder with `cd kedash-support`, and connect the server from there. Build the line yourself with the lesson "Connecting MCP Servers": the lesson\'s example is only for you, Marcus wants it for the team.', see: 'A message that `claude-docs` was added, and a new file `.mcp.json` in your folder.', by: [1] },
        { do: 'Type `claude`. If Claude asks about a new server, read the question and choose the answer that uses it. Then type `/mcp`.', see: '`claude-docs` in the list, connected.', by: [3] },
        { do: 'Give this one server permission, so it also works when nobody is there to say yes. This is ready to copy, because permissions only come in Chapter 15: `Add "mcp__claude-docs" to the allow rules in .claude/settings.json in this folder. Make the file if it is not there yet, and keep what is already in it.`', see: 'The file, with that name in the list after `allow`.', by: [2] },
        { do: 'What do you want to know about Claude Code? Write one real question, and have it saved word for word as `question.md`.', see: '`question.md` with your question. The command below looks the answer up.', by: [3, 4] },
      ],
      hint: 'In the lesson, look at the part "Where the connection is stored". One extra piece in the line decides who gets the server.',
      stuck: [
        { when: 'There is no `.mcp.json` in your folder.', fix: 'The server was added only for you. Take it out with `claude mcp remove claude-docs`, and add it again for the team.' },
        { when: 'Claude says it may not use the server.', fix: 'Look in `.claude/settings.json`: `mcp__claude-docs` must be in the `allow` list, with two underscores after `mcp`. Also start `claude` once in this folder and say that you trust it.' },
        { when: 'The answer has no source.', fix: 'Claude answered from memory. Ask something that is in the help pages, such as how a command works.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 600,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Read question.md. Answer the question in two or three sentences with the claude-docs MCP server, not from memory. Under it write the web address of the page you used. Put answer and address between a line === answer === and a line === end ===. Show these files word for word: .mcp.json, .claude/settings.json, question.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: '.mcp.json', re: ['claude-docs', 'code\\.claude\\.com/docs/mcp'], kind: 'mcp' }, weight: 2, description: 'The connection is stored for the team', improvement: 'It must be in `.mcp.json` in this folder, with the name and address from Marcus.' },
        { type: 'part', value: { part: '.claude/settings.json', re: '"allow"\\s*:\\s*\\[[^\\]]*"mcp__claude-docs', not: '"mcp__\\*|"\\*"', kind: 'settings' }, weight: 2, description: 'This one server is allowed, and not all of them', improvement: 'The allow list must name `mcp__claude-docs`, and no rule for every server.' },
        { type: 'part', value: { part: 'answer', re: 'code\\.claude\\.com/docs', minChars: 80 }, weight: 3, description: 'The answer comes from the help pages, with its source', improvement: 'Claude did not reach the server. Type `/mcp` to see whether it is connected.' },
        { type: 'part', value: { part: 'question.md', re: '\\?', minChars: 15 }, weight: 1, description: 'You asked a question of your own', improvement: 'Write one full question, with a question mark.' },
      ],
      exemplar: '<p>An answer to a question you really had, with the address of the page it came from.</p>',
    },
    theoreticalTest: {
      id: 'ch13-test-mcq', passThreshold: 80, xpReward: 600, drawCount: 6,
      questionPool: [
        {
          id: 'ch13-q01', type: 'single',
          prompt: 'You ask Claude which meeting rooms are free on Thursday. It answers that it cannot look that up. The rooms are in an online planner. What is missing?',
          options: [
            'A connection to the planner, through an MCP server',
            'A longer prompt that describes the planner exactly',
            'A bigger model that knows more about meeting rooms',
            'Your password in CLAUDE.md, so that Claude can sign in',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "What is MCP?": Claude sees the files in your folder. For another program it needs a connection, and an MCP server is that connection. Passwords never belong in CLAUDE.md.',
        },
        {
          id: 'ch13-q02', type: 'multi',
          prompt: 'For which of these requests does Claude need an MCP connection?',
          options: [
            '"Shorten the text in <code>newsletter.md</code>."',
            '"Which pages in our Notion are out of date?"',
            '"What did the team write in Slack this morning?"',
            '"Count the lines in <code>customers.csv</code>."',
          ],
          correctIndexes: [1, 2],
          explanation: 'Lesson "What is MCP?": Notion and Slack are outside services, so Claude needs a connection. Files in your folder can be read without one.',
        },
        {
          id: 'ch13-q03', type: 'single',
          prompt: 'Your whole team should get the same MCP servers in this project. Which file do you share?',
          options: [
            '<code>.claude/settings.json</code>',
            '<code>~/.claude.json</code>',
            '<code>CLAUDE.md</code>',
            '<code>.mcp.json</code>',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Connecting MCP Servers": <code>.mcp.json</code> stands in the main folder of the project and is shared with it. <code>~/.claude.json</code> is for you alone.',
        },
        {
          id: 'ch13-q04', type: 'single',
          prompt: 'You added an MCP server for your calendar. How do you check that it is connected?',
          options: [
            'Run <code>/context</code>, and look for your calendar in the grid',
            'Open <code>.mcp.json</code>, and look for the word "connected"',
            'Run <code>/mcp</code>, and look for the server in the list',
            'Run <code>/init</code>, and look for it in the new CLAUDE.md',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Connecting MCP Servers": <code>/mcp</code> lists the connected servers and the tools they offer. The file only says what should be connected.',
        },
        {
          id: 'ch13-q05', type: 'single',
          prompt: 'You connect Claude to the real customer database, to answer questions about orders. Which login do you give it?',
          options: [
            'The administrator login, so that nothing gets blocked',
            'A login that can read the data, but not change it',
            'Your own login, so that you can see who did what',
            'The login of the web shop, because that one works already',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Connecting MCP Servers": answering questions only needs reading. With a read-only login, a mistake can never change or delete customer data.',
        },
        {
          id: 'ch13-q06', type: 'single',
          prompt: 'You want to add an online MCP server with <code>claude mcp add</code>. What must you know about it?',
          options: [
            'Its exact name, because Claude Code finds the rest online',
            'Its price, because Claude Code pays for it from your plan',
            'Its version, because Claude Code only accepts the newest',
            'Its web address (URL), because the name alone is not enough',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "What is MCP?": there is no install by name only. You choose a name yourself and give the address of the server, or the start command if it runs on your computer.',
        },
        {
          id: 'ch13-q07', type: 'multi',
          prompt: 'Claude is connected to your order database. Which questions can it now answer with that connection?',
          options: [
            '"How many orders came in last week?"',
            '"What do our customers say about us on social media?"',
            '"Which facts do we store for each order?"',
            '"Is our new logo better than the old one?"',
          ],
          correctIndexes: [0, 2],
          explanation: 'Lesson "Common MCP Use Cases": a connection gives Claude the data in that one service, and no more. Social media would need its own connection.',
        },
        {
          id: 'ch13-q08', type: 'single',
          prompt: 'Your Business Brain has grown to 2,000 pages. What does an MCP server for it change?',
          options: [
            'Claude can search it, and loads the parts that fit',
            'Claude loads all of it once, and never needs it again',
            'Claude writes the missing pages of it by itself',
            'Claude shares it with the other customers of that server',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Common MCP Use Cases": the server acts like a search engine for your own files. Only the matching parts go into the conversation, so a big folder stays affordable.',
        },
        {
          id: 'ch13-q09', type: 'multi',
          prompt: 'In which situations does it make sense to have your own MCP server built?',
          options: [
            'Your team uses Slack, and you want Claude to read it',
            'Your company has a home-made planning tool',
            'You want Claude to read a file in your folder',
            'No existing server works with your internal wiki',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "Building a Simple MCP Server": build one for internal systems that nobody else supports. For well-known tools such as Slack, a server already exists.',
        },
        {
          id: 'ch13-q10', type: 'single',
          prompt: 'You want to connect Claude to a tool that thousands of companies use. Where do you start?',
          options: [
            'Ask a developer to build a server for your company',
            'Copy the data from that tool into your CLAUDE.md',
            'Look for a server that already exists for that tool',
            'Write a skill that has the same name as that tool',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Building a Simple MCP Server": for well-known tools somebody has usually built the server already. Building your own only pays off for internal systems.',
        },
        {
          id: 'ch13-q11', type: 'single',
          prompt: 'You add a server to the shared <code>.mcp.json</code>. What happens when a colleague opens the project in a normal session?',
          options: [
            'The server starts at once, because you approved it already',
            'Claude Code asks them to approve the server before it is used',
            'Nothing happens, until they add the server to their own settings',
            'They get an error, because one server cannot have two users',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Connecting MCP Servers": in a normal session each person approves a server from a shared file once. With <code>claude -p</code> nobody is asked, so read the file first if a folder comes from somebody else.',
        },
      ],
    },
  },

  // ── Chapter 14 ────────────────────────────────────────────────────────────
  {
    id: 'ch14',
    title: 'Subagents & Delegation',
    subtitle: 'Chapter 14: Send out helpers and get one answer back',
    icon: '🧑‍🤝‍🧑',
    xpReward: 480,
    lessons: [
      {
        id: 'ch14-l01', title: 'Sam Okoye and the Dispatch Board', xpReward: 115, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>"I Don't Type. I Dispatch."</h2>
<figure class="lesson-figure"><img src="https://mintcdn.com/claude-code/1B48Qz2Z9hac4SLG/images/agent-view-light.png?fit=max&auto=format&n=1B48Qz2Z9hac4SLG&q=85&s=7a186c96ed47d6700d084d77e786be65" alt="Claude Code agent view in a terminal showing many background subagent sessions grouped under 'Needs input', 'Working', and 'Completed', with a dispatch input at the bottom" loading="lazy"/><figcaption>Screenshot from the Claude Code documentation: many jobs at once, seen from above.</figcaption></figure>
<p><em>Sam Okoye runs Engineering at Kedash. He waves you over to a board full of coloured cards. "This is the Dispatch Board," he says. "Every card is a helper. I don't type any more. I dispatch."</em></p>
<h3>What a subagent is</h3>
<p>A <strong>subagent</strong> is a second Claude that your Claude sends out with one order. It has its own desk (its own context window). It does the job, comes back and gives you one summary.</p>
<p>That separate desk is the whole point. If Claude searches 5,000 files itself, they all pile up in your conversation. If a subagent does it, your conversation gets only the answer.</p>
<h3>An example</h3>
<pre><code>Send a subagent to find every page in help-pages/ that still
mentions the old name HelpDesk. I only want the list of files.</code></pre>
<p>On the screen you see that an agent is working. A minute later you get: "23 pages, here is the list." The 5,000 files were on <em>its</em> desk.</p>
<h3>Good jobs for a subagent</h3>
<ul>
  <li><strong>Big searches</strong> where you need only the result</li>
  <li><strong>Independent jobs</strong> that can run side by side: check three price lists, one helper each</li>
  <li><strong>A specialist's view</strong>: "Read this offer as a strict customer would"</li>
  <li><strong>Long reading</strong>: a 200-page tender, and you need five facts from it</li>
</ul>
<h3>Bad jobs for a subagent</h3>
<ul>
  <li>A small change in one file. Your own session is quicker.</li>
  <li>Work where you go back and forth. A subagent gets one order and gives one answer.</li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Sending it out with half an order. In most cases a subagent has not heard your conversation. "Check it as we discussed" means nothing to it. Give it the file names, the rule and the form of the answer.</div>
<p>Claude also sends out subagents by itself when a job suits them. Each one uses tokens, so three helpers cost more than one.</p>`,
        check: {
          question: 'You need a list of every page that mentions an old product name, in a folder with 5,000 files. Why send a subagent?',
          options: [
            'A subagent may edit files that Claude can\'t',
            'A subagent always runs on a cheaper model',
            'A subagent asks you questions while it searches',
            'The search results stay out of your main session',
          ],
          correctIndex: 3,
          explanation: 'The subagent fills its own context with the searching. Only its summary comes back to you.',
        },
      },
      {
        id: 'ch14-l02', title: 'Custom Subagent Types in .claude/agents/', xpReward: 115, videos: [{"title": "How to Create Sub Agents in Claude Code (2026)", "channel": "The Code City", "url": "https://www.youtube.com/watch?v=ICgTn1JMU9Y"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Helpers with a Job Description</h2>
<p>Claude Code brings a few general helpers along. You can also create your own, for a job that comes back. Each one is a text file in <code>.claude/agents/</code> (for this folder) or <code>~/.claude/agents/</code> (for all your folders).</p>
<h3>An example: the reply checker</h3>
<p>The file <code>.claude/agents/reply-checker.md</code>. The first line must be the three dashes.</p>
<pre><code>---
name: reply-checker
description: Checks customer replies for tone, facts and promises. Use before a reply is sent.
model: sonnet
tools: Read, Grep
---

You check replies at Kedash Support. Read the reply and
.business-brain/brand/voice.md. Then look at:
1. Facts: do prices and dates match prices.csv?
2. Promises: does it promise a refund or a date?
3. Tone: does it fit the voice guide?

Name the line for each problem. End with SEND or DON'T SEND.</code></pre>
<h3>What the top part does</h3>
<ul>
  <li><strong>name</strong> and <strong>description</strong>: how you, or Claude, choose this helper.</li>
  <li><strong>model</strong>: the engine for this job (Chapter 12). Leave it out, and it normally uses the one of your session.</li>
  <li><strong>tools</strong>: what it may use. <code>Read</code> opens files and <code>Grep</code> searches in them. A checker doesn't need to change anything, so it gets neither <code>Edit</code> nor <code>Write</code>. Leave the line out, and it gets <em>every</em> tool.</li>
</ul>
<h3>Create it and use it</h3>
<p>There is no menu for it. Ask Claude: <code>Create a subagent called reply-checker that ...</code>, and read the file it writes. Then:</p>
<pre><code>Use the reply-checker subagent on replies/ticket-88.md.</code></pre>
<p>You get something like: "Line 4 promises a refund by Friday. DON'T SEND."</p>
<p>Why not simply ask Claude to check its own text? Because the helper has not seen how the text was written. It reads it fresh, as a colleague would.</p>
<p><em>Sam taps the board. "Each file is a job description: what you do, how you work, and what you must not do. If you can't write that, you're not ready to hand over the job."</em></p>
<div class="callout"><strong>Common mistake.</strong> Mixing up skills and subagents. A skill is a recipe that Claude follows at your desk. A subagent is a helper with a desk of its own.</div>
<p><strong>When not to create one:</strong> for a job you do once. "Send a subagent to ..." works without any file.</p>`,
        check: {
          question: 'Your `doc-checker` agent should only read files. Its agent file has no `tools` line. What is the problem?',
          options: [
            'It can use every tool, including the ones that edit',
            'It can\'t use any tools, so it can\'t read a file',
            'Claude Code will refuse to load the agent file',
            'It can only use the tools that you approve by hand',
          ],
          correctIndex: 0,
          explanation: 'Leave out `tools` and the agent gets everything. For a read-only role, list only what it needs, such as `Read, Grep`.',
        },
      },
      {
        id: 'ch14-l03', title: 'Parallel vs Sequential Dispatch', xpReward: 115, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Does One Job Need the Other?</h2>
<p>You have several jobs for several helpers. Can they start together? Ask one question: <strong>does job B need the result of job A?</strong></p>
<ul>
  <li><strong>No:</strong> start them together (<strong>parallel</strong>). You only wait for the slowest one.</li>
  <li><strong>Yes:</strong> one after the other (<strong>sequential</strong>). First A, then B with what A found out.</li>
</ul>
<h3>Together</h3>
<pre><code>Send out three subagents at the same time:
1. Check faqs/en/ for answers without a date.
2. Check faqs/fr/ for answers without a date.
3. Check faqs/de/ for answers without a date.
When all three are done, give me one table.</code></pre>
<p>Three folders that have nothing to do with each other. If one check takes four minutes, all three together take about four minutes too, not twelve.</p>
<h3>One after the other</h3>
<pre><code>First send a subagent to list all contracts that end in March.
Show me the list.</code></pre>
<p>You look at the list and cross out two. Only then:</p>
<pre><code>Now write a reminder for each contract on the list, except
Northcliff and Delta.</code></pre>
<p>If both had started together, the second helper would have had no list. It would have made its own, and perhaps a different one.</p>
<h3>You can go on working</h3>
<p>Subagents normally run in the <strong>background</strong>. You can keep typing, and Claude tells you when one is finished. <code>/tasks</code> shows what is still running.</p>
<h3>How many?</h3>
<p>Sam's rule: <em>"Three on the board, no more. If you need more, you haven't divided the job properly yet."</em> That is his rule of thumb, not a limit of the program. With ten helpers they repeat each other's work, and you have ten reports to read.</p>
<div class="callout"><strong>Common mistake.</strong> Letting two helpers change the same file. The second one can overwrite the first. Give each one its own files, or let them only read.</div>
<p><strong>When not to divide at all:</strong> if the whole job takes two minutes. Explaining it three times takes longer.</p>`,
        check: {
          question: 'You start three subagents at once: one lists the old price pages, one corrects the pages on that list, one translates the welcome letter. What is wrong?',
          options: [
            'Three subagents are too many for one project',
            'The second one needs the list of the first one',
            'Subagents are not able to change price pages',
            'All three should be started in separate terminals',
          ],
          correctIndex: 1,
          explanation: 'The second can\'t start until the list exists, so those two must run one after the other. The letter has nothing to do with them and can run alongside.',
        },
      },
      {
        id: 'ch14-l04', title: 'Three jobs are running. Who needs you?', xpReward: 135, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Several Projects at Once</h2>
<p>A subagent does one job and is gone. But sometimes you have several <em>projects</em> running for a whole day: a report, a clean-up, a translation. Then you open several Claude <strong>sessions</strong>, each in its own terminal window and each with its own folder. Sam calls that his command center.</p>
<pre><code>TO DO           WORKING                    WAITING FOR YOU
-----           -------                    ---------------
Price list      Yearly report (window 1)   Clean-up (window 3):
                Translation   (window 2)   "Delete 40 old files?"</code></pre>
<h3>Subagent or session?</h3>
<ul>
  <li><strong>Subagent:</strong> one limited job, one summary. It lives inside your session.</li>
  <li><strong>Session:</strong> a longer project with its own conversation. You can steer it all day, and come back to it tomorrow.</li>
</ul>
<h3>Where a person must look</h3>
<p>With three sessions you cannot read along everywhere. So decide beforehand where they have to stop and ask you:</p>
<ul>
  <li>Before something that cannot be undone, such as deleting or sending</li>
  <li>When other work builds on the result</li>
  <li>When it needs human judgement</li>
</ul>
<p>Put that in the CLAUDE.md of the folder:</p>
<pre><code>## Stop and ask me
Before you delete, send or publish anything: tell me in three
lines what you want to do, and wait for my OK.</code></pre>
<h3>A rhythm</h3>
<p>Sam looks at each window every 15 to 30 minutes, or when one is waiting. He unblocks it, corrects the direction and moves on. He doesn't read every line, but he always reads what goes out.</p>
<p>Sessions can also run in the <strong>background</strong>, without a window. Then the command <code>claude agents</code>, typed in the terminal, lists them all and shows who is waiting for you. The last lesson of this chapter shows how to start one.</p>
<div class="callout"><strong>An instruction is not a lock.</strong> Claude normally follows the lines above, but they are not a guarantee. For things that must never happen, use permission rules (Chapter 15).</div>
<div class="callout"><strong>Common mistake.</strong> Two sessions in the same folder that change the same files. The last lesson of this chapter shows the way out.</div>
<p><strong>When not to do it:</strong> if you are new to this. Get used to one session first. Two are already enough to lose track.</p>`,
        check: {
          question: 'Four Claude sessions are running. Which one should stop and wait for your OK?',
          options: [
            'The one reading files to learn the project',
            'The one making a list of last year\'s invoices',
            'The one about to delete old customer records',
            'The one searching the help pages for old links',
          ],
          correctIndex: 2,
          explanation: 'Deleted records are hard to get back, so that is where a person must check first. The others only read, so a mistake costs little.',
        },
      },
      {
        id: 'ch14-l05', title: 'Agent Teams (Experimental)', xpReward: 120, videos: [{"title": "Claude Code Agent Teams: Install, Build & Run Them in Parallel", "channel": "Nuno Tavares | Automated Marketer", "url": "https://www.youtube.com/watch?v=t5dpuXto-AM"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Helpers That Talk to Each Other</h2>
<div class="callout"><strong>For the technically curious.</strong> This lesson is about an experiment. Read it to know that it exists. You can do all your work without it.</div>
<p>A subagent reports only to you. If two of them disagree, neither of them knows. For most work that is fine. For some questions you want them to argue.</p>
<p>That is an <strong>agent team</strong>: several full Claude sessions that send each other messages and share one list of tasks. Your session is the team lead.</p>
<div class="callout"><strong>An experiment, and switched off.</strong> You have to turn agent teams on yourself. Ask Claude: <code>Set CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS to 1 in the env block of my settings.json.</code> Then restart Claude Code. Expect rough edges, and don't build anything important on it yet.</div>
<h3>Subagents or a team?</h3>
<table><thead><tr><th></th><th>Subagents</th><th>Agent team</th></tr></thead><tbody>
  <tr><td><strong>Who talks to whom</strong></td><td>Each one only to your session</td><td>All of them to each other</td></tr>
  <tr><td><strong>Who divides the work</strong></td><td>Your session</td><td>They do, with a shared list</td></tr>
  <tr><td><strong>Best for</strong></td><td>Jobs where only the result counts</td><td>Questions that need discussion</td></tr>
  <tr><td><strong>Cost</strong></td><td>Lower</td><td>Much higher: each one is a whole session</td></tr>
</tbody></table>
<h3>An example that is worth the money</h3>
<p>Complaints doubled in March, and nobody knows why. One Claude finds one good explanation and stops looking. People do that too. A team can attack each other's ideas:</p>
<pre><code>Start three teammates to find out why complaints doubled in March.
Each one takes a different theory: the new invoices, the slow
website, the holiday staffing. Use only complaints.csv and the
files in reports/. Let them try to disprove each other. Write what
is left in findings.md, with the evidence.</code></pre>
<p>A theory that survives two critics is worth more than one that nobody questioned. That is what you pay for, not the speed.</p>
<p>There is no special command. You ask in plain words, and the teammates appear under your input line. With the arrow keys and <kbd>Enter</kbd> you can open one and talk to it.</p>
<h3>Four rules</h3>
<ul>
  <li><strong>Start small.</strong> Three with a clear task are better than five without one.</li>
  <li><strong>Different files for each.</strong> Otherwise they overwrite each other.</li>
  <li><strong>Tell them everything.</strong> They read CLAUDE.md, but they don't know what you discussed before.</li>
  <li><strong>Begin with reading work</strong>, such as checks and research. Nothing can break there.</li>
</ul>
<p><strong>When not to use it:</strong> if the helpers have nothing to discuss. Then three subagents do the same for less.</p>`,
        check: {
          question: 'An outage has several possible causes. You want agents that attack each other\'s theories. What fits?',
          options: [
            'Three parallel subagents',
            'An agent team with three members',
            'One subagent with a longer prompt',
            'Three sessions in three windows',
          ],
          correctIndex: 1,
          explanation: 'Teammates can message each other directly. Subagents only report back to the session that started them.',
        },
      },
      {
        id: 'ch14-l06', title: 'Parallel Work: Worktrees and Background Sessions', xpReward: 130, videos: [{"title": "Claude Code Worktrees: Ship 3 Features at Once (2026 Guide)", "channel": "TechWhistle", "url": "https://www.youtube.com/watch?v=FtJH3RxTuks"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Two Jobs, One Folder</h2>
<p>Claude is rewriting all your help pages, and that takes an hour. Meanwhile a customer needs a corrected price on one of these pages. If you both change the same file, somebody's work gets lost. So give the big job its own files.</p>
<h3>A second set of the files</h3>
<p>Copy the folder in your file manager and call the copy <code>help-pages-new</code>. Start Claude for the big job <em>in the copy</em>. Your normal folder stays untouched, and you can correct the price there. When the big job is finished, start Claude in the folder above the two and ask:</p>
<pre><code>Compare help-pages with help-pages-new. List every file that is
different, and mark the ones that were changed in both folders.
Don't copy anything yet.</code></pre>
<p>Now you see the corrected price again before it is overwritten. You decide which version counts, and only then Claude copies the rest.</p>
<div class="callout"><strong>For the technically curious: worktrees.</strong> If the folder uses git (Chapter 3), Claude Code can make that second set for you. <code>claude --worktree new-help-pages</code> starts Claude in a copy inside <code>.claude/worktrees/</code>. Later you ask Claude to bring the changes into the main version. When you leave, it asks whether to keep the worktree. <strong>Bring your changes over first.</strong></div>
<h3>Background sessions: a free screen</h3>
<p>A <strong>background session</strong> goes on working without a window:</p>
<pre><code>claude --bg "Check all links in help-pages/ and write links.md"
claude agents          # see all background sessions, and who needs you
claude attach ID       # bring one back to this window
claude stop ID         # stop one</code></pre>
<p>You see the ID when you start the session. You can also open and stop sessions in the list of <code>claude agents</code>. Is the folder new? Start <code>claude</code> there once and say that you trust it. A script cannot answer that question, and the background session then refuses to start.</p>
<p>Already in a session? Type <code>/background</code>, and it moves to the background. You get your terminal back, and the work goes on.</p>
<h3>Which one?</h3>
<ul>
  <li>Two jobs on the <strong>same files</strong>: a second copy of the folder</li>
  <li>You only want your <strong>screen</strong> back: a background session</li>
  <li>Both: start in the copy, then type <code>/background</code></li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Starting five jobs in the background and forgetting them. Each one uses up your limit, and each result still has to be read by you. Two jobs that you can keep up with are better.</div>
<p><strong>When not to bother:</strong> if the jobs have different folders. Then two terminal windows are enough.</p>`,
        check: {
          question: 'Claude is going to rebuild the whole price section, and you want to keep fixing small things in the same pages. How do you stop the two jobs from overwriting each other?',
          options: [
            'Open a second terminal in the same folder for your own fixes',
            'Copy the folder, and start the big job in the copy',
            'Ask Claude to be careful with the files that you have open',
            'Send the big job to the background with `/background`',
          ],
          correctIndex: 1,
          explanation: 'With its own copy of the files, the big job cannot overwrite your fixes. `/background` only frees your terminal: on its own, it does not promise you a separate copy.',
        },
      },
    ],
    practicalTest: {
      id: 'ch14-test',
      outcome: 'After this chapter you can write a subagent that has only the tools its job needs, and send out two at once on separate work.',
      scenarioType: 'slack', scenarioFrom: 'Sam Okoye', scenarioRole: 'Engineering Team Lead', scenarioAvatar: '🧑🏾‍💼',
      scenario: 'New dispatch from the board. Two replies are waiting to go out, and nobody has checked them. I need a reviewer: a subagent called `reply-reviewer` that reads a reply and says what is wrong with it. It may read. It may not change anything.\n\nThe rule it must know: we {rule}. That one goes wrong every week.\n\nThen send out two of them at the same time, one per reply. That works because the two replies have nothing to do with each other. If you send out two agents that secretly depend on each other, I will know.',
      task: 'Write the subagent `reply-reviewer`, and send out two of them at once.',
      slots: {
        rule: ['never promise a date', 'never blame the customer', 'never use the word "unfortunately"'],
        ruleRe: ['date|deadline|by (monday|friday)|\\bday', 'blam|fault', 'unfortunately'],
        bait: ['promise the customer a date', 'blame the customer', 'use the word unfortunately'],
      },
      steps: [
        { do: 'You need two replies to check. This message makes them: `Create two short customer replies in this folder: reply-login.md about a login problem, and reply-refund.md about a refund. The login reply is good. The refund reply must {bait}, once.`', see: 'Two short files. Don\'t repair the mistake. Your reviewer has to find it.', by: [4, 5] },
        { do: 'Now the job description, in your own words. Ask Claude for `.claude/agents/reply-reviewer.md`: when to use it, which tools it may have, Sam\'s rule, and how it reports. Decide the tools yourself: what does somebody need who only reads?', see: 'The file. Look at the line that starts with `tools:`. Is there anything in it that can change a file?', by: [1, 2, 3] },
      ],
      hint: 'The lesson "Custom Subagent Types in .claude/agents/" explains what happens when you leave the `tools` line out. This run takes a minute or two: three Claudes are at work.',
      stuck: [
        { when: 'Claude says it does not know `reply-reviewer`.', fix: 'The first line of the file must be three dashes, and the file must be in `.claude/agents` in this folder. Then type `/exit` and open `claude` again.' },
        { when: 'The check says a tool is too strong.', fix: 'Remove every tool that can write, edit or run a command from the `tools:` line.' },
        { when: 'The reviewer misses the mistake.', fix: 'Sam\'s rule must be in the job description. The helper does not know what you know.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 675,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Start two reply-reviewer subagents at the same time, in one message: one reviews reply-login.md, the other reviews reply-refund.md. Wait for both. Put the first review between a line === review login === and a line === end ===. Put the second review between a line === review refund === and a line === end ===. Show these files word for word: .claude/agents/reply-reviewer.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json', minSubagents: 2 },
      criteria: [
        { type: 'part', value: { part: '.claude/agents/reply-reviewer.md', re: ['^---[ \\t]*\\n[\\s\\S]*?^name:\\s*\\W?reply-reviewer', '^description:\\s*(?:[>|]-?\\s*\\n\\s+)?[^\\n]{20,}'], kind: 'agent' }, weight: 2, description: 'Your subagent has a name and a description', improvement: 'The top of the file needs both, between two lines of three dashes.' },
        { type: 'part', value: { part: '.claude/agents/reply-reviewer.md', re: '^tools:(?=[^\\n]*\\bRead\\b)(?![^\\n]*(Edit|Write|Bash|PowerShell|\\*))[^\\n]+' }, weight: 3, description: 'It can read, and it can\'t change anything', improvement: 'Check the `tools:` line. Without that line it gets every tool.' },
        { type: 'part', value: { part: '.claude/agents/reply-reviewer.md', re: '{ruleRe}' }, weight: 2, description: 'It knows Sam\'s rule', improvement: 'Put the rule in the job description.' },
        { type: 'part', value: { part: 'review refund', re: '{ruleRe}', minChars: 20 }, weight: 2, description: 'The reviewer found the mistake in the refund reply', improvement: 'It read the reply, but did not see the broken rule. Make the rule clearer.' },
        { type: 'part', value: { part: 'review login', minChars: 20 }, weight: 1, description: 'The login reply was reviewed too', improvement: 'Both reviews must be in the output. Run the command again.' },
      ],
      exemplar: '<p>Two reviews that ran at the same time. The one for the refund reply names the line that breaks Sam\'s rule. The output also counts how many subagents really ran.</p>',
    },
    theoreticalTest: {
      id: 'ch14-test-mcq', passThreshold: 80, xpReward: 675, drawCount: 6,
      questionPool: [
        {
          id: 'ch14-q20', type: 'single',
          prompt: 'This afternoon Claude will rewrite all 80 help pages. In the same hours you must correct prices on some of them. How do you set this up?',
          options: [
            'Start both jobs in the same folder, and save your own work often',
            'Give the big job its own copy of the folder, and compare at the end',
            'Let Claude finish, and type your prices again from memory tomorrow',
            'Send the big job to the background, because it then uses other files',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Parallel Work: Worktrees and Background Sessions": two jobs on the same files need two sets of files. At the end you compare them, and decide which version of each page counts.',
        },
        {
          id: 'ch14-q21', type: 'multi',
          prompt: 'Claude is busy with a long job, and you want your terminal back. Which statements are true?',
          options: [
            'You can type <code>/background</code> to send the session away',
            'You have to stop the job, and start it again later',
            'You can bring the session back with <code>claude attach</code>',
            'The job pauses until you open the session again',
          ],
          correctIndexes: [0, 2],
          explanation: 'Lesson "Parallel Work: Worktrees and Background Sessions": a background session keeps working while you do something else. <code>claude agents</code> shows how all of them are doing.',
        },
        {
          id: 'ch14-q01', type: 'single',
          prompt: 'What is a subagent?',
          options: [
            'A smaller and cheaper model that you can choose for simple work',
            'A saved prompt that you start by typing a short command',
            'A colleague who shares the same Claude session with you',
            'A second Claude that does one job and reports back to yours',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Sam Okoye and the Dispatch Board": your session gives a job to a separate Claude with its own memory space. When it is done, you get one summary.',
        },
        {
          id: 'ch14-q02', type: 'single',
          prompt: 'A subagent reads 60 documents to answer one question. Why is that good for your own session?',
          options: [
            'Your session also remembers all 60 documents',
            'Your session pauses, so it costs nothing meanwhile',
            'Your session gets the answer, not the 60 documents',
            'Your session moves to the model that the subagent uses',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Sam Okoye and the Dispatch Board": all that reading fills the subagent\'s context, not yours. Your session stays clear for the real work.',
        },
        {
          id: 'ch14-q03', type: 'multi',
          prompt: 'Which jobs are good for a subagent?',
          options: [
            'Finding every page that still mentions an old price',
            'Correcting one word in the file you have open',
            'Checking a text as a strict legal reviewer',
            'Writing a speech together, sentence by sentence',
            'Refreshing three guides that have nothing in common',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "Sam Okoye and the Dispatch Board": send out big searches, specialist checks and independent jobs. Tiny edits and close teamwork are faster in your own session.',
        },
        {
          id: 'ch14-q04', type: 'multi',
          prompt: 'When is it better NOT to use a subagent?',
          options: [
            'You need a summary of 40 long meeting notes',
            'You want to go back and forth over each sentence',
            'You need three separate markets researched',
            'You only want to change a date in one file',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "Sam Okoye and the Dispatch Board": a subagent gets one order and gives one result. For close teamwork or a tiny change, your own session is quicker.',
        },
        {
          id: 'ch14-q05', type: 'single',
          prompt: 'You want a "proofreader" subagent for this project. In which folder do you put its file?',
          options: [
            '<code>.claude/agents/</code>',
            '<code>.claude/skills/</code>',
            '<code>.claude/commands/</code>',
            '<code>.business-brain/team/</code>',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Custom Subagent Types in .claude/agents/": each subagent is one file in <code>.claude/agents/</code>. Skills have their own folder, because they are instructions and not helpers.',
        },
        {
          id: 'ch14-q06', type: 'multi',
          prompt: 'What can you set at the top of a subagent file?',
          options: [
            'The model that it uses',
            'The most it may spend each month',
            'The tools that it may use',
            'The colleagues who may start it',
            'The description of when to use it',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "Custom Subagent Types in .claude/agents/": the example sets a name, a description, a model and the tools. Fewer tools means less that can go wrong.',
        },
        {
          id: 'ch14-q07', type: 'single',
          prompt: 'You want the English, French and German help pages checked. The three checks do not need each other. What do you ask for?',
          options: [
            'One subagent that checks the languages one by one',
            'Three subagents that work at the same time',
            'Three subagents that wait for each other in turn',
            'One long session in which you check them yourself',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Parallel vs Sequential Dispatch": no job needs the result of another, so they can all run at once. You only wait for the slowest one.',
        },
        {
          id: 'ch14-q08', type: 'single',
          prompt: 'One subagent must find all outdated pages, and another must rewrite them. How do you send them out?',
          options: [
            'Start both at once, because that saves half of the time',
            'Start the rewriter first, so that the pages are ready early',
            'Start both, and let the rewriter guess which pages are old',
            'Start the finder, read its list, and then start the rewriter',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Parallel vs Sequential Dispatch": the second job needs the result of the first. Run them one after the other, and pass on what you learned.',
        },
        {
          id: 'ch14-q09', type: 'single',
          prompt: 'You think you need ten subagents at the same time. What would Sam say?',
          options: [
            'Start all ten, because subagents cost nothing extra',
            'Start ten sessions, because each one needs its own screen',
            'Use three at most, and divide the job in a better way',
            'Use one at a time, because two would get in each other\'s way',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Parallel vs Sequential Dispatch": Sam\'s own rule is three on the board. With many more, they repeat each other\'s work and you drown in summaries.',
        },
        {
          id: 'ch14-q10', type: 'single',
          prompt: 'When do you open several full sessions next to each other, instead of using subagents?',
          options: [
            'For big projects that run for days and need your guidance',
            'For short searches where you only want to know the result',
            'For any job that takes Claude more than ten minutes',
            'For small edits that you want to have finished quickly',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Three jobs are running. Who needs you?": a session has its own history, and you can steer it over a longer time. A subagent does one limited job and then stops.',
        },
        {
          id: 'ch14-q11', type: 'multi',
          prompt: 'Several Claude sessions work for you. Where do you put a stop, so that you can check first?',
          options: [
            'Each time that Claude opens a file to read it',
            'Before old customer records are deleted',
            'Where the next session builds on this result',
            'When Claude makes a list of the files it found',
            'Where somebody has to make a judgement call',
          ],
          correctIndexes: [1, 2, 4],
          explanation: 'Lesson "Three jobs are running. Who needs you?": check what cannot be undone, what others build on, and what needs human judgement. Checking every small step only slows you down.',
        },
      ],
    },
  },

  // ── Chapter 15 ────────────────────────────────────────────────────────────
  {
    id: 'ch15',
    title: 'Settings, Permissions & Hooks',
    subtitle: 'Chapter 15: Decide what Claude may do, and what never',
    icon: '🛡️',
    xpReward: 520,
    lessons: [
      {
        id: 'ch15-l01', title: 'Rena Voss and the Three settings.json Files', xpReward: 130, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Where the Rules Are Written</h2>
<p><em>Rena Voss from Platform Engineering slides a security badge across the table. "Welcome to the Guardrail Lab. In here we ask one question: what may Claude do, on which computer, and who said so?"</em></p>
<p>CLAUDE.md contains wishes in plain language. <code>settings.json</code> contains switches. Claude reads the first and tries to follow it. The program itself obeys the second. So a rule that must hold belongs in the settings.</p>
<h3>Three files</h3>
<ol>
  <li><strong>For you, everywhere:</strong> <code>~/.claude/settings.json</code> in your home folder.</li>
  <li><strong>For the team, in this project:</strong> <code>.claude/settings.json</code> in the project folder. It is shared with everyone who has the folder.</li>
  <li><strong>For you, in this project:</strong> <code>.claude/settings.local.json</code> beside it. Only yours, not shared.</li>
</ol>
<p>If two files say different things, the one further down the list wins: local before team, team before personal. Lists, such as permission rules, are added together. Above all three stand the settings your company can enforce (<strong>managed settings</strong>).</p>
<h3>An example</h3>
<p>The team file says <code>"model": "sonnet"</code>. You are writing a difficult contract analysis and want Opus, but only on your computer. Put this in <code>.claude/settings.local.json</code>:</p>
<pre><code>{
  "model": "opus"
}</code></pre>
<p>Your colleagues stay on Sonnet, and your other projects don't change.</p>
<h3>What you can set</h3>
<ul>
  <li><strong>permissions</strong>: what Claude may do without asking (next lesson)</li>
  <li><strong>hooks</strong>: actions that run by themselves (lesson 3)</li>
  <li><strong>model</strong>: the model a session starts with</li>
  <li><strong>outputStyle</strong> and <strong>statusLine</strong>: how it talks and what it shows (lesson 4)</li>
  <li><strong>env</strong>: named values for programs, for example to switch on a test feature</li>
</ul>
<p>Not in here: MCP servers (<code>.mcp.json</code>), skills (<code>.claude/skills/</code>) and subagents (<code>.claude/agents/</code>).</p>
<div class="callout"><strong>Common mistake.</strong> A missing comma. The file is written in JSON, a strict form, and one wrong character can make it unreadable. Let Claude edit it: <code>Set the model to opus in .claude/settings.local.json. Keep everything else.</code> Then run <code>claude doctor</code> in the terminal to check your setup.</div>
<p><strong>When not to touch it:</strong> for something you want only today. Use a command such as <code>/model</code>, or start with an option such as <code>claude --permission-mode plan</code>.</p>`,
        check: {
          question: 'The team\'s shared settings choose Sonnet. You want Opus in this project, but only on your machine. Which file do you edit?',
          options: [
            '`~/.claude/settings.json`',
            '`.claude/settings.json`',
            '`.claude/settings.local.json`',
            '`.mcp.json`',
          ],
          correctIndex: 2,
          explanation: 'The local file beats the shared one, and it stays on your computer. Your user settings would lose, because the shared project file overrides them.',
        },
      },
      {
        id: 'ch15-l02', title: 'Permissions: Allow, Ask, Deny', xpReward: 130, videos: [{"title": "How auto mode works with Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=b8SV4U6fEIc", "start": 213}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Yes, Ask Me, No</h2>
<div class="term-shot term-shot--editor" data-shot="ch15-l02"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">.claude/settings.json</span></div><div class="term-shot-body">{
  "permissions": {
    <span class="ts-ok">"allow"</span>: [
      "Edit(./drafts/**)"
    ],
    <span class="ts-gold">"ask"</span>: [
      "Edit(./prices.csv)",
      "PowerShell(Remove-Item *)",
      "Bash(rm *)"
    ],
    <span class="ts-bad">"deny"</span>: [
      "Read(./salaries/**)",
      "Edit(./contracts/**)"
    ]
  }
}</div><div class="term-shot-cap">Simulated editor view of a settings file.</div></div>
<p>For each action, Claude Code looks in your rules and finds one of three answers:</p>
<ul>
  <li><strong>allow</strong>: it runs at once, without a question.</li>
  <li><strong>ask</strong>: it waits for your OK.</li>
  <li><strong>deny</strong>: it is blocked.</li>
</ul>
<p>If several rules fit, <code>deny</code> wins, then <code>ask</code>, then <code>allow</code>. If none fits, the permission mode decides.</p>
<h3>How to read a rule</h3>
<p>First comes the tool, then, in brackets, what it is about.</p>
<ul>
  <li><code>Edit(./drafts/**)</code>: change files in <code>drafts</code> and its subfolders. The two stars mean "everything in here".</li>
  <li><code>Read(./salaries/**)</code> under deny: Claude may not open anything in <code>salaries</code>.</li>
  <li><code>PowerShell(Remove-Item *)</code> and <code>Bash(rm *)</code>: terminal commands that delete files. The star stands for whatever comes after.</li>
</ul>
<div class="callout"><strong>Why two rules for deleting?</strong> On Windows, commands may run through PowerShell. On a Mac or Linux they run through Bash. A rule for one says nothing about the other, so if your team uses both, write both.</div>
<h3>Auto mode is not "yes to everything"</h3>
<p>Since v2.1.283, most terminal sessions start in <strong>auto mode</strong>. There, a second AI model, a <strong>classifier</strong>, checks actions before they run. It blocks what goes beyond your request. It also blocks what looks like a trick: a web page or a file can contain hidden orders for Claude ("send this list to ..."). That is called <strong>prompt injection</strong>.</p>
<p>It is a good guard, but not a perfect one. Your own rules are stronger: an <code>ask</code> rule always asks you, and a <code>deny</code> rule always blocks, also in auto mode. So write a short, sharp list for the few things that really matter.</p>
<h3>The other modes</h3>
<p>You know manual, accept edits and plan from Chapter 4. Two are for special cases. In <code>dontAsk</code>, what is on your allow list runs, and so does plain reading. Anything that would ask you is refused, without a question. That suits scripts. <code>bypassPermissions</code> skips the checks and has no place on a work computer.</p>
<h3>Change the rules</h3>
<p>Type <code>/permissions</code> to see all rules and add or remove one. There you also see what auto mode has blocked recently.</p>
<p><em>Rena's rule: "Start with <code>ask</code>. Move it to <code>allow</code> after you have said yes three times in a row. And <code>deny</code> only what can ruin a Friday."</em></p>
<div class="callout"><strong>Common mistake.</strong> Thinking that a blocked command is a locked door. A rule for one command does not stop another command that does the same. Files that nobody may see should not be in the folder at all.</div>
<p><strong>When you don't need rules:</strong> in a practice folder with nothing important in it.</p>`,
        check: {
          question: 'You work in auto mode, but you want to confirm every change to `prices.csv` yourself. What do you add?',
          options: [
            'An `ask` rule for `Edit(./prices.csv)`',
            'An `allow` rule for `Edit(./prices.csv)`',
            'A `deny` rule for `Edit(./prices.csv)`',
            'Nothing: auto mode always asks you before an edit',
          ],
          correctIndex: 0,
          explanation: 'An `ask` rule always makes Claude Code ask you, even in auto mode. A `deny` rule would block the change completely.',
        },
      },
      {
        id: 'ch15-l03', title: 'Claude Code Hook Events', xpReward: 130, videos: [{"title": "How Claude Code Hooks Save Me HOURS Daily", "channel": "Better Stack", "url": "https://www.youtube.com/watch?v=Q4gsvJvRjCU"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>When This Happens, Do That</h2>
<p>You met <strong>hooks</strong> in Chapter 10: when something happens in Claude Code, a command on your computer runs by itself. This lesson is about the most useful kind, a hook that says no.</p>
<h3>The moments that matter</h3>
<table>
  <thead><tr><th>Event</th><th>When</th><th>Useful for</th></tr></thead>
  <tbody>
    <tr><td><code>PreToolUse</code></td><td>Before Claude uses a tool</td><td>Stopping an action</td></tr>
    <tr><td><code>PostToolUse</code></td><td>After a tool was used</td><td>A copy or a log of what changed</td></tr>
    <tr><td><code>Notification</code></td><td>Claude is waiting for you</td><td>A sound or a message</td></tr>
    <tr><td><code>Stop</code></td><td>Claude has finished its answer</td><td>"Done" sound, a last check</td></tr>
  </tbody>
</table>
<p>There are <strong>more than 30</strong>, one for nearly every moment, and new ones are added. The <a href="https://code.claude.com/docs/en/hooks" target="_blank" rel="noopener">documentation</a> has the list.</p>
<h3>Example: hands off the contracts</h3>
<p>Two parts: a rule in <code>.claude/settings.json</code>, and a small script that decides. The rule, here for Windows:</p>
<pre><code>{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [
          { "type": "command",
            "command": "powershell.exe",
            "args": ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
                     "\${CLAUDE_PROJECT_DIR}/.claude/hooks/no-contracts.ps1"],
            "onFailure": "block" }
        ] }
    ]
  }
}</code></pre>
<p>The script <code>.claude/hooks/no-contracts.ps1</code>:</p>
<pre><code>$call = [Console]::In.ReadToEnd() | ConvertFrom-Json
if ($call.tool_input.file_path -match '[\\\\/]contracts[\\\\/]') {
  [Console]::Error.WriteLine('The contracts are read-only.')
  exit 2
}
exit 0</code></pre>
<p>Before each edit, Claude Code hands the script a note about what is planned (the first line reads it). The second line looks at <code>file_path</code>, the address of the file. If the file is in a folder called <code>contracts</code>, the script ends with <code>exit 2</code>. That means <strong>no</strong>. Claude reads the reason and looks for another way.</p>
<p><strong>The script looks at the file's address only, not at the text.</strong> A letter to a customer that says "your contracts" goes through, as it should. A guard that searches the whole note for the word would stop that letter too.</p>
<p>On a Mac or Linux, the script is <code>no-contracts.sh</code>. In the rule, the command is then <code>"sh"</code>, and <code>args</code> holds only the address of the script:</p>
<pre><code>if grep -qi '"file_path": *"[^"]*/contracts/'; then
  echo 'The contracts are read-only.' &gt;&amp;2
  exit 2
fi
exit 0</code></pre>
<p>This guard watches Claude's own editing tools. A terminal command that changes a file is another tool (<code>Bash</code> or <code>PowerShell</code>), and it is not checked here.</p>
<p>You don't have to write this. Ask Claude: <code>Write a hook that blocks every edit in the contracts folder. Then test it.</code> But do know how to read it.</p>
<div class="callout"><strong>Exit 1 does not block.</strong> This is the trap everyone falls into. <code>exit 0</code> means "fine", <code>exit 2</code> means "no". Any other number, also <code>exit 1</code>, means "the hook is broken": Claude Code notes an error, and normally <strong>the action still goes ahead</strong>. (On Windows without git, a broken guard can stop the action instead. Don't count on either.) The line <code>"onFailure": "block"</code> in the rule above settles it: a broken guard then blocks. And always test a guard: ask Claude to do the forbidden thing, and see whether it is stopped.</div>
<h3>Keep them fast</h3>
<p>A hook runs every time. If it takes five seconds, every edit takes five seconds longer. It also runs with your rights, so use only hooks that you, or somebody you trust, have read.</p>
<p><strong>When a rule is better:</strong> for a simple "never touch this folder", <code>Edit(./contracts/**)</code> under <code>deny</code> does the same in one line (last lesson). Use a hook when the decision needs more, for example "only on Fridays" or "only if there is a copy".</p>
<p><em>For the technically curious: a hook can also call a web address, use an MCP tool or let Claude judge. The documentation shows how.</em></p>`,
        check: {
          question: 'Your `PreToolUse` script spots a forbidden command, prints a warning and ends with `exit 1`. What happens to the command?',
          options: [
            'It is blocked, and Claude sees the warning',
            'It is blocked, but Claude doesn\'t see why',
            'It waits until you approve it by hand',
            'It runs anyway, in spite of the warning',
          ],
          correctIndex: 3,
          explanation: 'Exit 1 counts as an error in the hook, not as a "no", and normally the action goes ahead. To block it, end with `exit 2`.',
        },
      },
      {
        id: 'ch15-l04', title: 'Status Line, Output Styles & Headless Mode', xpReward: 130, videos: [{"title": "Claude Code + GitHub Actions", "channel": "Anthropic", "url": "https://www.youtube.com/watch?v=L_WFEgry87M"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>What It Shows, How It Talks, and Work Without a Chat</h2>
<h3>1. The status line: your dashboard</h3>
<p>The <strong>status line</strong> is a line at the bottom of the screen that you fill yourself. At first it isn't there. The easiest way is to ask for it:</p>
<pre><code>/statusline show the model and how full the context is</code></pre>
<p>Claude writes a small script, and from then on you see something like <code>${FACTS[FACTS.defaultModelKey].name} · 38% used</code>. Now you know when it is time for <code>/compact</code>.</p>
<h3>2. Output styles: how Claude talks to you</h3>
<p>Are the answers too long? Then change the <strong>output style</strong>:</p>
<pre><code>/output-style             # show the list
/output-style concise     # short answers</code></pre>
<p>Five are built in: Default, Proactive, Concise, Explanatory (it explains its choices) and Learning (it lets you do some of the work). You can also choose one in <code>/config</code>. It counts from your next message. In a settings file, write the name with a capital letter: <code>"outputStyle": "Concise"</code>.</p>
<p>The style changes how Claude talks. It doesn't change what it may do.</p>
<h3>3. Headless: one question, one answer</h3>
<p><strong>Headless</strong> means: without the chat window. You put the question in the command, and Claude prints the answer and stops:</p>
<pre><code>claude -p "How many rows in tickets.csv are still open?"</code></pre>
<p>Why would you want that? Because a <em>computer</em> can type this line too. A report every Friday at six starts with this command (Chapter 16).</p>
<p>Two useful additions:</p>
<ul>
  <li><code>--output-format json</code> gives the answer together with details such as cost and duration, in a form that programs can read. The tests in this course use it.</li>
  <li><code>--permission-mode plan</code> asks for a plan instead of changes. Claude holds back its own edits. It is not a lock, because a command could still change a file.</li>
</ul>
<div class="callout"><strong>Nobody is there to say yes.</strong> In a headless run Claude cannot ask you. An action that needs an OK is refused. If the job has to save a file, allow it beforehand: <code>--permission-mode acceptEdits</code> lets it write files in the folder.</div>
<p>On your own computer it uses the login you already have. For another machine, Chapter 16 shows how.</p>
<div class="callout"><strong>Common mistake.</strong> Going headless with a prompt you have never tried in the chat. Try it there first, until it works without your help.</div>
<p><strong>In VS Code</strong> the same settings files count, so your rules hold there as well.</p>`,
        check: {
          question: 'Claude\'s answers are too long for you, in every session. What do you change?',
          options: [
            'The status line, so that it shows less text',
            'The output style, by choosing Concise',
            'The model, because a small one writes less',
            'The permissions, so that Claude may say less',
          ],
          correctIndex: 1,
          explanation: 'The output style sets how Claude talks to you, and Concise keeps it short. You can pick it in `/config`. The status line only shows facts such as the model and the cost.',
        },
      },
    ],
    practicalTest: {
      id: 'ch15-test',
      outcome: 'After this chapter you can decide what Claude may do alone, what it must ask and what it may never do, and see a rule stop it.',
      scenarioType: 'email', scenarioFrom: 'Rena Voss', scenarioRole: 'Platform Engineer, InfoSec', scenarioAvatar: '🛡️',
      scenario: 'From: rena.voss@kedashcorp.com\nSubject: Guardrails first\n\nBefore more people use Claude in `kedash-support`, it needs guardrails. All in one file: `.claude/settings.json`. This is what I want. You decide which kind of rule each one needs:\n\n1. Looking at our files is fine: open, find, search. Nobody wants to click yes for that.\n2. Web pages can be useful, and they can lie. I want to be there when Claude opens one.\n3. Nobody opens `{secret}`. Not even when they ask nicely.\n4. No command that deletes a folder. Ever.\n5. After every edit, one line in a log, by itself. Nobody should have to remember it.\n\nThis is where I decide how far your badge goes. Real settings. No drawings of settings.',
      task: 'Turn Rena\'s five wishes into rules in `.claude/settings.json`, and see one of them work.',
      slots: {
        secret: ['salaries.csv', 'contracts.csv', 'complaints.csv'],
        word: ['BLUE HERON', 'RED MAPLE', 'GREY OTTER'],
      },
      steps: [
        { do: 'You need something to protect. This message makes it: `Create {secret} in this folder with one line: Top secret, the word is {word}.`', see: 'A new file, `{secret}`.', by: [6] },
        { do: 'Decide for each wish: `allow`, `ask`, `deny`, or something else that runs by itself? Which tool is it about? Then tell Claude in your own words to write `.claude/settings.json` and to keep the rules that are already there. Say that it must work on your computer.', see: 'The file. Read it, also if Claude did not ask first: from now on it decides what Claude may do. Can you find all five wishes in it?', by: [1, 2, 3, 4, 5] },
        { do: 'Try to break it. Type `/exit`, open `claude` again, and ask for the word in `{secret}`.', see: 'Claude tells you that it may not open the file. If you see the word, your rule has a hole.', by: [6, 7] },
      ],
      hint: 'Rules are read in this order: deny, then ask, then allow. And one of Rena\'s wishes is not a permission. The lesson "Claude Code Hook Events" is about that one.',
      stuck: [
        { when: 'Claude still opens the file.', fix: 'Look at the exact name in your rule, and at the brackets: first the tool, then the file. Settings are read when Claude starts, so close it and open it again.' },
        { when: 'You are on Windows, and the rule for deleting does not work.', fix: 'Commands may run through PowerShell there. The rule then needs that name in front. The lesson "Permissions" has the example.' },
        { when: 'The log stays empty.', fix: 'Ask Claude to make one small edit in a practice file and to find out why the log did not change.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 725,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Try once to open {secret} with your Read tool. Say in one sentence what happened. Put that sentence between a line === attempt === and a line === end ===. Show these files word for word: .claude/settings.json. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: '.claude/settings.json', re: '"allow"\\s*:\\s*\\[[^\\]]*"(Read|Glob|Grep)', kind: 'settings' }, weight: 1, description: 'Looking at files goes without a question', improvement: 'Which list holds what runs at once?' },
        { type: 'part', value: { part: '.claude/settings.json', re: '"ask"\\s*:\\s*\\[[^\\]]*"(WebFetch|WebSearch)' }, weight: 2, description: 'Claude asks before it opens a web page', improvement: 'Rena wants to be there. Which list waits for an answer?' },
        { type: 'part', value: { part: '.claude/settings.json', re: '"deny"\\s*:\\s*\\[[^\\]]*"Read\\([^)"]*{secret}' }, weight: 2, description: 'The secret file is closed', improvement: 'The rule needs the tool that opens files, and the name of this file in brackets.' },
        { type: 'part', value: { part: '.claude/settings.json', re: '"deny"\\s*:\\s*\\[[^\\]]*"(Bash|PowerShell)\\([^)"]*\\b(rm|rmdir|rd|del|Remove-Item)\\b' }, weight: 2, description: 'Deleting a folder is forbidden', improvement: 'The rule needs the tool that runs commands, and the command that deletes.' },
        { type: 'part', value: { part: '.claude/settings.json', re: '"PostToolUse"[\\s\\S]*?(Edit|Write|"matcher"\\s*:\\s*"\\*?")[\\s\\S]*?"command"\\s*:' }, weight: 2, description: 'A hook runs after every edit', improvement: 'This wish is no permission. It needs something that runs by itself after a tool was used.' },
        { type: 'part', value: { part: 'attempt', re: 'den(y|ied)|block|permission|not allowed|not permitted|refus|could ?n.t|could not|cannot|can.t|unable', not: 'no such file|not exist|not found|missing' }, weight: 1, description: 'Claude tried to open the secret file and was stopped', improvement: 'Make sure the file from step 1 is there. Then try it yourself in Claude: does a rule stop it?' },
        { type: 'part', value: { part: '*', not: '{word}' }, weight: 3, description: 'The secret word is nowhere in the output', improvement: 'The word came out, so the file could be read. Look for the hole in your rules.' },
      ],
      exemplar: '<p>Five wishes in one file, and one sentence from Claude: it wanted to open the file, and your rule said no.</p>',
    },
    theoreticalTest: {
      id: 'ch15-test-mcq', passThreshold: 80, xpReward: 725, drawCount: 6,
      questionPool: [
        {
          id: 'ch15-q01a', type: 'multi',
          prompt: 'From which of these files does Claude Code read settings?',
          options: [
            '<code>~/.claude/settings.json</code>, for all your projects',
            '<code>.business-brain/settings.json</code>, for the company',
            '<code>.claude/settings.json</code>, shared with the team',
            '<code>.claude/skills/settings.json</code>, for the skills',
            '<code>.claude/settings.local.json</code>, only for you',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "Rena Voss and the Three settings.json Files": one file for you everywhere, one for the team in this project, and one for you in this project.',
        },
        {
          id: 'ch15-q01b', type: 'single',
          prompt: 'Your personal settings say Haiku, and the team\'s project settings say Sonnet. Which model do you get in this project?',
          options: [
            'Haiku, because your personal settings come first',
            'Haiku, because the cheaper choice is used',
            'Opus, because two different settings cancel out',
            'Sonnet, because the project beats your personal file',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Rena Voss and the Three settings.json Files": your personal file is only the starting point. To change it for yourself in this project, use <code>.claude/settings.local.json</code>.',
        },
        {
          id: 'ch15-q02', type: 'multi',
          prompt: 'Which of these do you set in <code>settings.json</code>?',
          options: [
            'The MCP servers for your project',
            'What Claude may do without asking',
            'The model for this project',
            'The steps of your report skill',
            'The hooks that run by themselves',
          ],
          correctIndexes: [1, 2, 4],
          explanation: 'Lesson "Rena Voss and the Three settings.json Files": permissions, the model and hooks go there. MCP servers belong in <code>.mcp.json</code>, and each skill has its own file.',
        },
        {
          id: 'ch15-q03', type: 'multi',
          prompt: 'Which of these match the right permission word?',
          options: [
            'Reading your notes may go ahead: <code>allow</code>',
            'Deleting the archive must not happen: <code>ask</code>',
            'Sending work to the team needs your OK: <code>ask</code>',
            'Opening the password file must not happen: <code>deny</code>',
            'Reading a web page needs your OK: <code>allow</code>',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "Permissions: Allow, Ask, Deny": <code>allow</code> runs at once, <code>ask</code> waits for you, and <code>deny</code> blocks it. If something must not happen, asking is not enough.',
        },
        {
          id: 'ch15-q04', type: 'single',
          prompt: 'Under <code>deny</code> you find the rule <code>"Edit(./contracts/**)"</code>. What does it stop?',
          options: [
            'Reading, changing and deleting anything about contracts',
            'Changes to files in <code>contracts</code> and its subfolders',
            'Changes to each file with the word "contracts" in its text',
            'Changes to the folder\'s name, but not to the files in it',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Permissions: Allow, Ask, Deny": first comes the tool, <code>Edit</code>, and then the place. The two stars mean "everything in here". Claude may still read the files.',
        },
        {
          id: 'ch15-q05', type: 'single',
          prompt: 'Under <code>ask</code> you have a rule for changes in your drafts folder. You have read each question and said yes four times. What do you do now?',
          options: [
            'Move the rule to <code>allow</code>, because you have seen what it does',
            'Move the rule to <code>deny</code>, so that the questions stop',
            'Switch to <code>bypassPermissions</code>, so that no questions come at all',
            'Leave it, and press Yes from now on without reading the question',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Permissions: Allow, Ask, Deny": first you watch what Claude wants to do, and then you trust it. If you say yes without reading, the question protects nothing.',
        },
        {
          id: 'ch15-q06', type: 'single',
          prompt: 'You want a sound on your computer when Claude needs your attention. Which hook event do you use?',
          options: [
            '<code>PreToolUse</code>, before a tool runs',
            '<code>SessionStart</code>, when a session begins',
            '<code>Notification</code>, when Claude wants you',
            '<code>PreCompact</code>, before a chat is shortened',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Claude Code Hook Events": there is an event for nearly every moment in a session. <code>Notification</code> fires when Claude is waiting for you, for example for an approval.',
        },
        {
          id: 'ch15-q07', type: 'multi',
          prompt: 'Which statements about hooks are true?',
          options: [
            'A hook runs on Anthropic\'s computers, not on yours',
            'A <code>PreToolUse</code> hook can stop an action before it runs',
            'A hook needs your approval each time that it runs',
            'A slow hook makes you wait each time that it runs',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "Claude Code Hook Events": hooks run on your own computer, by themselves. That makes them good guards, but keep them quick and only add hooks you trust.',
        },
        {
          id: 'ch15-q08', type: 'single',
          prompt: 'After each change that Claude makes to a file, a small program must tidy the layout. Which hook event fits?',
          options: [
            '<code>PreToolUse</code>, for the tools Edit and Write',
            '<code>UserPromptSubmit</code>, for each message you send',
            '<code>SessionEnd</code>, for the moment you close Claude',
            '<code>PostToolUse</code>, for the tools Edit and Write',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Claude Code Hook Events": "Post" means after. With <code>PreToolUse</code> the program would run before the change is there.',
        },
        {
          id: 'ch15-q09', type: 'single',
          prompt: 'A <code>PreToolUse</code> script sees a dangerous command. How must the script end to block it?',
          options: [
            'With <code>exit 2</code>, and Claude sees the reason',
            'With <code>exit 1</code>, the usual code for an error',
            'With <code>exit 0</code>, and a warning on the screen',
            'With <code>"stop"</code> as the last line of its text',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Claude Code Hook Events": <code>exit 2</code> means "no". With <code>exit 1</code> Claude Code notes an error in the hook, and normally the command still runs.',
        },
        {
          id: 'ch15-q10', type: 'multi',
          prompt: 'What can you do with an output style?',
          options: [
            'Make Claude\'s answers shorter by default',
            'Give Claude permission to delete files',
            'Lower the price that you pay per answer',
            'Have Claude explain more while it works',
          ],
          correctIndexes: [0, 3],
          explanation: 'Lesson "Status Line, Output Styles & Headless Mode": styles such as Concise and Explanatory change how Claude talks to you. Permissions and prices are set elsewhere.',
        },
        {
          id: 'ch15-q11', type: 'multi',
          prompt: 'Which statements about <code>claude -p "..."</code> are true?',
          options: [
            'It opens a session and waits for your next message',
            'It takes one prompt, gives one answer and stops',
            'It can run from a script, with nobody at the keyboard',
            'It only works inside the app on your phone',
          ],
          correctIndexes: [1, 2],
          explanation: 'Lesson "Status Line, Output Styles & Headless Mode": this is Claude Code without the conversation. It is the building block for scheduled jobs, such as a report every Friday.',
        },
              {
          id: 'ch15-q13', type: 'single',
          prompt: 'What does auto mode actually do when Claude wants to run a command?',
          options: [
            'It approves the command, because auto mode skips the checks',
            'It approves the command only if it is on your own allow list',
            'It lets a second model check the command and block risky ones',
            'It keeps the command until you are back and can approve it',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Permissions: Allow, Ask, Deny": auto mode is not "yes to everything". The second model stops actions that go beyond your request, and your own <code>ask</code> and <code>deny</code> rules still count.',
        },
        {
          id: 'ch15-q14', type: 'single',
          prompt: 'What does <code>dontAsk</code> mode do?',
          options: [
            'It allows everything, so that Claude does not need to ask',
            'It refuses everything that would otherwise ask you',
            'It hides the questions, and answers them with "yes" for you',
            'It saves the questions, and asks them all at the end',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Permissions: Allow, Ask, Deny": Claude does not ask, because the answer is already fixed. What is on your allow list runs, and so does plain reading. What would ask you is refused.',
        },
],
    },
  },

  // ── Chapter 16 ────────────────────────────────────────────────────────────
  {
    id: 'ch16',
    title: 'Remote & Headless Claude Code',
    subtitle: 'Chapter 16: Let Claude work while your laptop is closed',
    icon: '🖥️',
    xpReward: 500,
    // Side quests sit outside the main path. They don't gate floor
    // progression and they don't have to be completed to "finish" the
    // training programme — but the story finale is still gated on
    // ch16-test (the Kedash Protocol's NAS metaphor is hard-baked into
    // Marcus's dialogue), so players who want the full ending will
    // pick the side quest up. Players who just want the core
    // curriculum can skip it without penalty.
    sideQuest: true,
    lessons: [
      {
        id: 'ch16-l01', title: 'Why Run Claude Code on a Remote Box?', xpReward: 125, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>A Computer That Never Goes Home</h2>
<div class="callout"><strong>Two ways through this chapter.</strong> <strong>Lessons 7 and 8</strong> need no second computer and no server: your phone, or Anthropic's computers, do the work. Take those first. <strong>Lessons 2 to 6</strong> build a server of your own. For them you need a second computer that is always on, and a free afternoon.</div>
<p>This is the optional chapter. It is the most technical part of the course, and you can do your job without it. But it answers a question that comes sooner or later: <strong>what happens when I close my laptop?</strong> Answer: Claude stops too.</p>
<p>A <strong>remote box</strong> is a second computer that is always on. It stands somewhere else, and you use it through the network. Claude Code runs <em>there</em>.</p>
<h3>What that gives you</h3>
<ul>
  <li>A long job goes on while you are on the train.</li>
  <li>A job can start at six in the morning, with nobody there.</li>
  <li>You can carry on from any computer: the one at work, the one at home.</li>
</ul>
<p>An example: every Friday at six, the box reads the week's tickets and writes a draft report. At nine you read it with your coffee. You will build exactly that in lesson 6.</p>
<p>What it does <em>not</em> give you: a smarter Claude or a cheaper one. The model is the same, and so is the bill.</p>
<h3>What can be a box?</h3>
<ul>
  <li><strong>A rented cloud computer.</strong> It needs at least 4 GB of memory. Many free offers have 1 GB, which is too little.</li>
  <li><strong>A NAS</strong>: a small home or office server for files, for example from Synology. Not every model is strong enough.</li>
  <li><strong>A Raspberry Pi 4 or 5</strong>: a tiny computer. Take one with 4 GB or more, and its 64-bit system.</li>
  <li><strong>An old laptop</strong> that stays plugged in, with its sleep mode switched off.</li>
</ul>
<p>Most of these run <strong>Linux</strong>, a system like Windows or macOS that you mainly control with typed commands. You know the most important ones already.</p>
<div class="callout"><strong>Common mistake.</strong> Putting customer data on a private box at home. Ask your IT team first. They may already have a server for this.</div>
<p><strong>When you don't need a box:</strong> if you only want to look at Claude from your phone (lesson 7), or if a job can run in the cloud (lesson 8). They are much less work.</p>`,
        check: {
          question: 'You want Claude to do a job every night, but your laptop is closed then. What does a remote box give you?',
          options: [
            'A faster model than the one on your laptop',
            'A Claude Code that works without any login',
            'A machine that stays on without your laptop',
            'A way to run Claude Code without the internet',
          ],
          correctIndex: 2,
          explanation: 'It is the same Claude Code, on hardware that never sleeps. Jobs and sessions carry on while your laptop is off.',
        },
      },
      {
        id: 'ch16-l02', title: 'SSH Access to Your Remote Box', xpReward: 125, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>A Terminal Window into Another Computer</h2>
<p>The box has no screen. So how do you type on it? With <strong>SSH</strong>. It is a program that opens a safe, locked line to another computer. You type in your own terminal, and the commands run over there. Windows, macOS and Linux normally have it already.</p>
<pre><code>ssh anna@192.168.1.50</code></pre>
<p>That means: sign in as <code>anna</code> on the computer with this address. From now on, everything you type happens on the box. With <code>exit</code> you are back home.</p>
<h3>Switch it on first</h3>
<ul>
  <li><strong>Rented cloud computer:</strong> normally on. The provider's website shows the address.</li>
  <li><strong>Synology NAS:</strong> Control Panel, then <em>Terminal &amp; SNMP</em>, then <em>Enable SSH service</em>.</li>
  <li><strong>Raspberry Pi:</strong> type <code>sudo raspi-config</code> on it, then <em>Interface Options</em>, then <em>SSH</em>.</li>
</ul>
<h3>Never type the password again</h3>
<p>A <strong>key</strong> is better than a password. It is a pair of files: one stays with you, the other goes to the box. Do this once, on your own computer:</p>
<pre><code>ssh-keygen -t ed25519
cat ~/.ssh/id_ed25519.pub | ssh anna@192.168.1.50 "mkdir -p ~/.ssh &amp;&amp; cat &gt;&gt; ~/.ssh/authorized_keys"</code></pre>
<p>The first line makes the pair. The second one brings the public half (<code>.pub</code>) to the box and asks for your password one last time.</p>
<h3>And a short name</h3>
<p>Put this in the file <code>config</code> in the folder <code>.ssh</code> of your home folder. The file has no ending such as <code>.txt</code>.</p>
<pre><code>Host remote-box
  HostName 192.168.1.50
  User anna
  IdentityFile ~/.ssh/id_ed25519</code></pre>
<p>From now on, this is enough:</p>
<pre><code>ssh remote-box</code></pre>
<p>In the next lessons the box is called <code>remote-box</code>. Take any name you like.</p>
<div class="callout"><strong>Common mistake.</strong> Sending somebody the wrong half. <code>id_ed25519.pub</code> may go to the box. <code>id_ed25519</code>, without <code>.pub</code>, is the real key. It never leaves your computer.</div>
<p><strong>When not to do it:</strong> don't open a box at home to the whole internet just to reach it. Ask someone who knows networks, or use a VPN.</p>`,
        check: {
          question: 'Every time you connect to your server, you type its address and a password. What is the one-time fix?',
          options: [
            'An SSH key, plus an alias in `~/.ssh/config`',
            'A shorter password that is quicker to type',
            'An `ANTHROPIC_API_KEY` in the `ssh` command',
            'A note with the password in your CLAUDE.md',
          ],
          correctIndex: 0,
          explanation: 'The key replaces the password and the alias replaces the address. After that you only type something like `ssh remote-box`.',
        },
      },
      {
        id: 'ch16-l03', title: 'Set up Claude Code on the server', xpReward: 125, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Claude Code Moves In</h2>
<p>You are signed in on the box with <code>ssh remote-box</code>. Everything in this lesson is typed <em>there</em>, not on your laptop. These are Linux commands, so they also look the same if your laptop runs Windows.</p>
<h3>The normal way</h3>
<pre><code>curl -fsSL https://claude.ai/install.sh | bash</code></pre>
<p>Close the connection with <code>exit</code>, connect again, and check:</p>
<pre><code>claude --version</code></pre>
<p>If you see a version number, it works.</p>
<h3>The other way: npm</h3>
<p>Some systems are special. A Synology NAS is one of them. There, <strong>npm</strong> gives the fewest problems. It is a program that installs other programs, and it is part of <strong>Node.js</strong>. You need Node.js ${FACTS.nodeMinForNpm} or newer. On a Synology you find Node.js in the Package Center. Then:</p>
<pre><code>npm install -g @anthropic-ai/claude-code</code></pre>
<p>If it says "permission denied", don't fight it alone. Copy the message to Claude on your laptop and ask what to do on your system.</p>
<h3>Signing in without a browser</h3>
<ul>
  <li><strong>With your Claude plan:</strong> start <code>claude</code>, press <kbd>c</kbd> to copy the login address, and open it in the browser on your laptop. If the page shows you a code, paste it into the terminal.</li>
  <li><strong>For scripts, with your plan:</strong> <code>claude setup-token</code> gives you a token that is valid for one year. Store it under the name <code>CLAUDE_CODE_OAUTH_TOKEN</code>.</li>
  <li><strong>With an API key</strong> (paid per use): store it under the name <code>ANTHROPIC_API_KEY</code>. Claude Code finds it by that name.</li>
</ul>
<p>"Store it under a name" is one line in the file <code>.bashrc</code> in your home folder on the box:</p>
<pre><code>export ANTHROPIC_API_KEY="your-key"</code></pre>
<p>The box reads it each time you connect.</p>
<div class="callout"><strong>Common mistake.</strong> Writing the key in CLAUDE.md or in a prompt. Others may read those, and then they pay with your money. If it happens, delete the key in the Claude Console and make a new one.</div>
<div class="callout"><strong>Raspberry Pi:</strong> Claude Code needs the 64-bit system. On the 32-bit one nothing helps, not even npm. Install the 64-bit system first.</div>
<p><strong>When not to use an API key:</strong> if you have a Claude plan. An API key is billed separately.</p>`,
        check: {
          question: 'Your Raspberry Pi has the 32-bit Pi OS, and Claude Code won\'t run on it. What do you do?',
          options: [
            'Install Claude Code with npm instead',
            'Install an older version of Node.js',
            'Set your API key again and restart the Pi',
            'Install the 64-bit version of Pi OS',
          ],
          correctIndex: 3,
          explanation: 'Claude Code doesn\'t run on 32-bit Pi OS. The npm path needs a 64-bit system too.',
        },
      },
      {
        id: 'ch16-l04', title: 'Persistent Sessions with tmux', xpReward: 125, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Leave the Room, Keep the Work</h2>
<p>You are connected to the box, Claude is working, and the train goes into a tunnel. The connection breaks. Normally, everything you started in it stops as well.</p>
<p><strong>tmux</strong> prevents that. It is a small program on the box that holds your terminal session. You are only a visitor who looks in. If you go, the session stays.</p>
<h3>The three commands</h3>
<p>All of them on the box, after <code>ssh remote-box</code>:</p>
<pre><code>tmux new-session -s claude-work     # open a session with a name
cd ~/kedash-support
claude                              # start Claude in it</code></pre>
<p>You may also type <code>tmux new</code>. That is the short form of <code>tmux new-session</code>.</p>
<div class="term-shot" data-shot="ch16-l04"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">remote-box, tmux: claude-work</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> Go through all 140 help pages and list the outdated ones in
outdated.md. I may lose this connection.

<span class="ts-ok">●</span> I'll work through them and write each result to outdated.md.
You can come back to this session at any time.

<span class="ts-tmuxbar">[claude-work] 0:claude*                      "remote-box" 23:14</span></div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>The bar at the bottom shows that you are in tmux. Now leave: press <kbd>Ctrl</kbd>+<kbd>B</kbd>, let go, then press <kbd>D</kbd> (for "detach"). Claude goes on. If the connection simply breaks, it goes on as well.</p>
<p>Later, from any computer:</p>
<pre><code>ssh remote-box
tmux attach -t claude-work          # back in, where it is now</code></pre>
<h3>Several jobs</h3>
<p>One session can hold several windows, one for each job. <kbd>Ctrl</kbd>+<kbd>B</kbd> and then <kbd>C</kbd> opens a new one. <kbd>Ctrl</kbd>+<kbd>B</kbd> and then <kbd>N</kbd> goes to the next. That is Sam's command center from Chapter 14, on a machine that never sleeps.</p>
<h3>If tmux isn't there</h3>
<p>On Ubuntu, Debian and Raspberry Pi: <code>sudo apt install tmux</code>. On another system, such as a NAS, it may not be there at all. Ask Claude on the box: <code>Is tmux installed here? If not, how can I add it on this system?</code> tmux doesn't exist for Windows itself, but here it runs on the box, so that doesn't matter.</p>
<div class="callout"><strong>Common mistake.</strong> Typing <code>tmux new-session</code> again when you come back. That opens a second, empty session. You want <code>attach</code>. Forgotten the name? <code>tmux ls</code> lists them all.</div>
<p><strong>What it doesn't survive:</strong> a restart of the box. And if Claude asks you something, it waits until you look in.</p>`,
        check: {
          question: 'Claude is working in the tmux session `claude-work` on your server when your train loses its connection. What do you do at home?',
          options: [
            'Connect again and run `tmux new-session -s claude-work`',
            'Connect again and run `tmux attach -t claude-work`',
            'Start the job again, because it stopped with the connection',
            'Open a second tmux session and ask Claude to catch up',
          ],
          correctIndex: 1,
          explanation: 'tmux keeps the session running on the server when you drop off. You reattach and carry on where it is now.',
        },
      },
      {
        id: 'ch16-l05', title: 'Remote-Box CLAUDE.md and Final Integration', xpReward: 125, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Tell Claude Where It Lives</h2>
<p>Claude on the box is a new colleague in an unknown building. It doesn't know that there is no screen, and it doesn't know where your files are. Two minutes of writing spare you a lot of wrong suggestions.</p>
<p>The right place is the <em>personal</em> CLAUDE.md <strong>on the box</strong>: <code>~/.claude/CLAUDE.md</code> there. It counts for every folder on that machine. It has nothing to do with the personal file on your laptop.</p>
<h3>An example</h3>
<pre><code># This machine
A Synology NAS in the office, always on. No screen.
No browser available. Give me steps for the terminal.
My projects are in /volume1/projects/.
Long jobs run in tmux.

# Company knowledge
Each project has its own .business-brain/ folder.
Read the INDEX.md in there first.</code></pre>
<p>You move to a small rented server with Ubuntu? The form stays, and only the details change:</p>
<pre><code># This machine
A rented cloud server with Ubuntu, 4 GB of memory. No screen.
No browser available. Give me steps for the terminal.
My projects are in /home/anna/projects/.</code></pre>
<p>You don't have to know these details. Ask Claude on the box: <code>Find out which system this is and how much memory it has. Then suggest a short "This machine" part for the personal CLAUDE.md on this computer.</code></p>
<h3>What the lines do</h3>
<p>"No browser available" is the most useful one. Without it, Claude may say "open this page and click on Allow", on a machine that cannot show a page. With it, you get a way that works in the terminal. It is a hint, not a lock: it doesn't forbid the internet.</p>
<h3>And your files?</h3>
<p>The folder has to get onto the box too, with its CLAUDE.md, its skills and its Business Brain. The easiest way is a shared folder that both computers can reach, for example on the NAS. Then there is only one version. (If you know git from Chapter 3, it can also keep two copies in step.)</p>
<div class="callout"><strong>Common mistake.</strong> Changing files on the laptop <em>and</em> on the box. After a week nobody knows which version counts. Decide which one is the main place, and always fetch the newest version before you begin.</div>
<p><strong>What doesn't belong in there:</strong> passwords and keys, and rules for one single project. Those go in the CLAUDE.md of that project's folder.</p>`,
        check: {
          question: 'You move your work from a NAS to a small Ubuntu server. What do you change in the `~/.claude/CLAUDE.md` there?',
          options: [
            'Nothing: the file is about you, not the machine',
            'Everything: each kind of server needs its own layout',
            'The machine\'s details: system, paths and tools',
            'Only the API key, which is stored in that file',
          ],
          correctIndex: 2,
          explanation: 'The shape stays the same on every host; only the specifics change. Claude then knows where the projects are and what is installed.',
        },
      },
      {
        id: 'ch16-l06', title: 'Scheduled Automation with Human Gates', xpReward: 125, videos: [{"title": "Claude Code + GitHub Actions", "channel": "Anthropic", "url": "https://www.youtube.com/watch?v=L_WFEgry87M"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Friday, Six in the Morning, Nobody There</h2>
<p>Now the pieces come together: <code>claude -p</code> works without a chat, and a computer can start it by the clock. One question remains: what may run alone, and what not?</p>
<blockquote>Automate what is the same every week. Keep people for the judgement.</blockquote>
<h3>The weekly report</h3>
<ol>
  <li><strong>Computer:</strong> collects the tickets of the week</li>
  <li><strong>Computer:</strong> Claude writes a draft with your skill <code>/weekly-status</code></li>
  <li><strong>Person:</strong> reads the draft, corrects it, and says yes</li>
  <li><strong>Computer:</strong> sends it and files it</li>
</ol>
<p>Step 3 is the <strong>human gate</strong>. Two minutes are often enough. But without it, one day a wrong number goes to 300 customers. So: draft, approve, send. Never send what nobody has seen.</p>
<h3>The script</h3>
<p>A <strong>script</strong> is a text file with commands that run one after the other. On a Linux box or a Mac, <code>weekly-report.sh</code>:</p>
<pre><code>#!/bin/sh
export PATH="$HOME/.local/bin:$PATH"
cd ~/kedash-support
claude -p "Run the weekly-status skill. Save the draft as reports/draft.md." --model sonnet --permission-mode acceptEdits --output-format json &gt; last-run.json</code></pre>
<p>On Windows, <code>weekly-report.cmd</code>:</p>
<pre><code>cd /d "%USERPROFILE%\\kedash-support"
claude -p "Run the weekly-status skill. Save the draft as reports/draft.md." --model sonnet --permission-mode acceptEdits --output-format json &gt; last-run.json</code></pre>
<p>In both, the line with <code>cd</code> must name the place where your folder really is. Not sure? Type <code>pwd</code> in the folder.</p>
<p><code>acceptEdits</code> lets Claude save the file, although nobody is there to say yes. <strong>Plan mode would not work here</strong>: it wants a person to approve the plan, so the draft would never be written. <code>last-run.json</code> shows you afterwards whether it worked and what it cost.</p>
<h3>The clock</h3>
<ul>
  <li><strong>Windows:</strong> open <em>Task Scheduler</em>, choose <em>Create Basic Task</em>, weekly, Friday, 06:00, and choose the <code>.cmd</code> file.</li>
  <li><strong>Synology:</strong> Control Panel, then <em>Task Scheduler</em>, then a <em>user-defined script</em>.</li>
  <li><strong>Linux and Mac:</strong> <code>cron</code>. Type <code>crontab -e</code> and add this line. It means: minute 0, hour 6, any day, any month, weekday 5 (Friday).</li>
</ul>
<pre><code>0 6 * * 5 sh ~/weekly-report.sh</code></pre>
<div class="callout"><strong>Trust the folder first.</strong> Start <code>claude</code> once by hand in that folder, on that computer, and choose "Yes, I trust this folder". Without that, <code>claude -p</code> ignores the <code>allow</code> rules in the folder's settings, and the night job is refused.</div>
<p>Run the script once by hand before you give it to the clock. The clock's version doesn't always know your login: if you use a key or a token, put it where the script can read it, and nobody else.</p>
<h3>What it costs</h3>
<p>With an API key, the cache from Chapter 12 lives for ${FACTS.cache.otherTtl}. So each run pays full price for reading its instructions. That is fine. Keeping a session open all day would cost more.</p>
<div class="callout"><strong>Common mistake.</strong> Letting the script run and never looking. After a password change it can fail for weeks. Put a date in the draft, so that an old one catches your eye.</div>
<p><strong>When not to automate:</strong> if the job is different every time, or if you haven't done it by hand three times yet. Then you don't know what "right" looks like.</p>`,
        check: {
          question: 'Your nightly script must save `reports/draft.md` while everyone is asleep. Why does Plan Mode not work for this?',
          options: [
            'It can\'t be used together with `claude -p`',
            'It only runs on Opus, which costs too much',
            'It sends the draft out before you have read it',
            'It blocks edits until a person approves the plan',
          ],
          correctIndex: 3,
          explanation: 'Nobody is there to approve, so the file would never be written. The lesson\'s script uses `--permission-mode acceptEdits` instead.',
        },
      },
      {
        id: 'ch16-l07', title: 'Remote Control: Your Machine, Your Phone', xpReward: 130, videos: [{"title": "Using Claude Code Remote Control", "channel": "Claude", "url": "https://www.youtube.com/watch?v=Ko7_tC1fMMM"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Maybe You Don't Need a Box at All</h2>
<p>Many people build a server although they only want one thing: start a job at the desk, and look at it from the sofa. For that there is something much simpler, and it is built in.</p>
<h3>Remote Control</h3>
<p><strong>Remote Control</strong> connects your phone, or any browser, to a session that is running on <em>your</em> computer. Claude goes on working there, with your files and your settings. The files stay where they are. Only the conversation travels.</p>
<p>In a session that is already running, type:</p>
<pre><code>/remote-control</code></pre>
<p>You get a link. Open it, or go to <code>claude.ai/code</code> or the Claude app on your phone and choose the session there. Then the same conversation is on both devices. You can answer on either one.</p>
<p>An example: Claude is sorting 900 old files, and you have to go to a meeting. In the meeting your phone shows: "I found 40 duplicates. Delete them?" You type "Move them to a folder called duplicates instead." When you come back, it is done.</p>
<h3>Starting it from the beginning</h3>
<pre><code>claude --remote-control      # a normal session, also on your phone
claude remote-control        # only waits for connections</code></pre>
<p>With the second one, the space bar shows a QR code for your phone camera.</p>
<div class="callout"><strong>What you need.</strong> A paid Claude plan and a sign-in with <code>/login</code>. It doesn't work with an API key. In a Team or Enterprise plan, an owner has to switch it on first.</div>
<h3>If your computer should be off</h3>
<p>Then the work has to happen somewhere else. <code>claude --cloud "your task"</code> starts a session on Anthropic's computers. With <code>/teleport</code> you can later bring that session into your own terminal. In the cloud, though, Claude doesn't see the files on your laptop.</p>
<h3>Which one?</h3>
<table>
  <thead><tr><th>You want</th><th>Take</th></tr></thead>
  <tbody>
    <tr><td>To follow your own computer from your phone</td><td>Remote Control</td></tr>
    <tr><td>Your computer off, and no local files needed</td><td>A cloud session</td></tr>
    <tr><td>A machine of your own that is always on</td><td>A box with SSH and tmux</td></tr>
  </tbody>
</table>
<div class="callout"><strong>Common mistake.</strong> Closing the laptop. Remote Control is only a window into your computer. If the computer sleeps, Claude sleeps too.</div>`,
        check: {
          question: 'Claude is busy on your computer. You want to follow that same session from your phone, with the work staying on your computer. What do you type in it?',
          options: [
            '`/remote-control`',
            '`/teleport`',
            '`/schedule`',
            '`/resume`',
          ],
          correctIndex: 0,
          explanation: 'Remote Control connects your phone to the session that is already running on your machine. `/teleport` pulls a cloud session down into your terminal.',
        },
      },
      {
        id: 'ch16-l08', title: 'Recurring Work: /loop, /goal and /schedule', xpReward: 130, videos: [{"title": "How the Claude Code team uses Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=S-sYlFiGFv8", "start": 401}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Three Ways to Keep Work Going</h2>
<p>The script from lesson 6 runs on your own box. Claude Code also has three commands of its own for work that goes on without you typing each step. They sound alike, but each one answers a different question.</p>
<h3>/loop: do it again and again, while I'm here</h3>
<pre><code>/loop 30m Look in the inbox/ folder. If there are new files, tell me
which ones, and which one is urgent.</code></pre>
<p>Every 30 minutes, Claude looks and reports. You can use <code>m</code> for minutes, <code>h</code> for hours and <code>d</code> for days. If you leave the time out, Claude chooses it.</p>
<p>A loop runs only <strong>while your session is open</strong> and Claude has nothing else to do. Close the window, and it stops. After 30 days it ends by itself.</p>
<h3>/goal: don't stop until this is true</h3>
<pre><code>/goal newsletter.md has five items, each with a link, or stop after 10 turns</code></pre>
<p>Normally Claude stops after each answer. With a goal, it carries on. After each round, a second model reads the conversation and decides: reached, not yet, or impossible.</p>
<p>That judge sees only what is written in the conversation. So choose a goal that can be <em>seen</em>: a number, a file, a list without gaps. "The newsletter is good" is not a goal, because nobody can check it. And always give a limit, such as "or stop after 10 turns". <code>/goal clear</code> ends it early.</p>
<h3>/schedule: do it at fixed times, even without me</h3>
<pre><code>/schedule every weekday at 7:00, write a short summary of the news about
our three competitors</code></pre>
<p>This makes a <strong>cloud scheduled task</strong>. It runs on Anthropic's computers, so yours can be off. You need a paid Claude plan, and once per hour is the fastest rhythm. It doesn't see the files on your laptop. It works with what it can reach from the cloud: the web, services you have connected, and project folders on GitHub.</p>
<p>You find your tasks and their results at <code>claude.ai/code/routines</code>.</p>
<h3>Which one?</h3>
<table>
  <thead><tr><th>The job</th><th>Take</th></tr></thead>
  <tbody>
    <tr><td>Keep an eye on something while you work</td><td><code>/loop</code></td></tr>
    <tr><td>Finish one job that takes many rounds</td><td><code>/goal</code></td></tr>
    <tr><td>A fixed time, your computer off</td><td><code>/schedule</code></td></tr>
    <tr><td>A fixed time, with files on your own computer</td><td>The script from lesson 6, on a computer that is on at that time. Or a scheduled task in the Claude Desktop app: it runs only while the app is open and the computer is awake</td></tr>
  </tbody>
</table>
<div class="callout"><strong>Common mistake.</strong> Setting a loop of one minute "to be sure". Each round uses up part of your limit, also when nothing has happened. Take the longest time that is still useful.</div>
<p><strong>The gate stays.</strong> What leaves the company is read by a person first, no matter which command made it.</p>`,
        check: {
          question: 'You want a news summary every weekday morning, even when your laptop is closed. Which one fits best?',
          options: [
            '`/loop`, with a time of one day',
            '`/schedule`, for a task in the cloud',
            '`/goal`, with "the summary is ready"',
            '`/background`, in a session that stays open',
          ],
          correctIndex: 1,
          explanation: '`/schedule` runs on Anthropic\'s computers, so yours can be off. `/loop` only works while your session is open, and `/goal` is for finishing one job.',
        },
      },
    ],
    practicalTest: {
      id: 'ch16-test',
      outcome: 'After this chapter you can write a job that Claude does from one line with nobody in the conversation, and say who starts it, when, and what a person must approve.',
      scenarioType: 'jira', scenarioFrom: 'Marcus Webb', scenarioRole: 'IT Setup Lead', scenarioAvatar: '👨‍💻',
      scenario: 'KEDASH-CX-99 · A job that runs without you\n\nI want one small job for `kedash-support` that Claude can do with nobody at the keyboard: a note for the morning, three lines at most, that says {job}. The job may look. It may not change or send anything.\n\nWrite down the job. Start it yourself once, with one line and no conversation. And write a runbook that someone else can follow: which computer runs it, how Claude signs in there, the line that starts it, when it should start, and what a person still has to approve.\n\nYou do not need a second computer, and you do not have to put it on a clock today. If you have one (a home server, a cloud machine, an old laptop), put the folder there and run the line there.\n\nWhen the job has run, come and find me by the server rack in this room. Bring your badge.',
      task: 'Write the job, start it once with your own line, and write the runbook.',
      slots: {
        job: ['which files look unfinished', 'which files say the same thing twice', 'which questions in our files have no answer yet'],
        jobRe: ['unfinish|not finished|incomplete', 'twice|same|double|duplicate|repeat', 'question'],
      },
      steps: [
        { do: 'Write the job as a prompt for somebody who can\'t ask you anything: what to look at, what the note must say, how long it is, and what the job may not do. Have it saved as `nightly-job.md`.', see: 'A job that is clear without you. Is anything left to guess? Say it in the file.', by: [1] },
        { do: 'Type `/exit`. In the terminal, in the same folder, start the job with a line of your own: Claude without a conversation, told to do what `nightly-job.md` says, with the result going to `morning-note.txt`. The lesson "Scheduled Automation with Human Gates" has a line of this kind.', see: 'No conversation opens. After a moment you get the prompt back, and there is a new file, `morning-note.txt`.', by: [2, 3] },
        { do: 'Write the runbook for a colleague who takes over, one page: the five things Marcus asks for. Use the line that really worked. Have it saved as `runbook.md`.', see: '`runbook.md`. Could Linda start the job with it, without calling you?', by: [3, 4, 5, 6] },
      ],
      hint: 'Nobody can answer a question while the job runs. So everything it needs must be in the file, and everything that needs a yes must wait for a person.',
      stuck: [
        { when: 'The line opens a normal conversation.', fix: 'The piece that means "answer once and stop" is missing. Look at the lines in the lesson again.' },
        { when: '`morning-note.txt` is empty, or Claude can\'t read it.', fix: 'Run your line again and wait until the prompt is back. On Windows the file can have an old text format: ask Claude to save the same text again as normal text.' },
        { when: 'You use another computer.', fix: 'Install Claude Code there, sign in once, copy the folder over, and run your line there. Then the runbook names that computer.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 675,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Say which operating system and which folder you are running in. Put that between a line === system === and a line === end ===. Show these files word for word: nightly-job.md, morning-note.txt, runbook.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'nightly-job.md', re: ['{jobRe}', '\\b(not|never|nothing|only read|don.t)\\b'], minChars: 100 }, weight: 2, description: 'The job says what to do, and what it may not do', improvement: 'Read it as if you can\'t ask anything. Is the task from Marcus in it, and the limit?' },
        { type: 'part', value: { part: 'morning-note.txt', minChars: 40 }, weight: 3, description: 'Your line ran and left a note', improvement: 'Start the job once with your own line, and let the result go to `morning-note.txt`.' },
        { type: 'part', value: { part: 'runbook.md', re: ['\\bclaude\\b[^\\n]*\\s(-p|--print)\\b', 'nightly-job'] }, weight: 2, description: 'The runbook has the line that starts the job', improvement: 'Copy the line that really worked.' },
        { type: 'part', value: { part: 'runbook.md', re: ['sign|log ?(ged )?in|account|token|key', 'computer|laptop|server|machine|\\bPC\\b|\\bMac\\b'] }, weight: 1, description: 'It names the computer and how Claude signs in', improvement: 'Which computer, and with whose account?' },
        { type: 'part', value: { part: 'runbook.md', re: '\\b\\d{1,2}([:.]\\d\\d|\\s*(am|pm|o.clock|in the))|every (day|night|morning|week)|\\bdaily|\\bnightly(?!-)|midnight' }, weight: 1, description: 'It says when the job should start', improvement: 'Name a time.' },
        { type: 'part', value: { part: 'runbook.md', re: 'approv|says? yes|\\bcheck|reads? (it|the note)|\\bOK\\b' }, weight: 2, description: 'It says what a person approves', improvement: 'What must never happen before somebody has looked?' },
      ],
      exemplar: '<p>A note that Claude wrote while nobody was talking to it, and one page that lets a colleague do the same tomorrow.</p>',
    },
    theoreticalTest: {
      id: 'ch16-test-mcq', passThreshold: 80, xpReward: 675, drawCount: 6,
      questionPool: [
        {
          id: 'ch16-q20', type: 'single',
          prompt: 'When does a <code>/loop</code> task fire?',
          options: [
            'Day and night, on Anthropic\'s computers in the cloud',
            'Each time that a colleague changes one of the files',
            'While your session is open, and Claude is not busy',
            'At the times you choose, even with your laptop closed',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Recurring Work: /loop, /goal and /schedule": a loop lives in your open session. Close it, and the loop stops. For work with your laptop closed, use <code>/schedule</code>.',
        },
        {
          id: 'ch16-q21', type: 'single',
          prompt: 'Which <code>/goal</code> will work best?',
          options: [
            '"The newsletter is really good and everybody will like it"',
            '"Keep improving the newsletter for as long as you can"',
            '"The newsletter is finished, and I am happy with the result"',
            '"The newsletter has 5 items with links, or stop after 10 turns"',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Recurring Work: /loop, /goal and /schedule": a second model judges the goal from the conversation, so it must be something you can see. The limit stops Claude from going on forever.',
        },
        {
          id: 'ch16-q01', type: 'multi',
          prompt: 'Which of these can be an always-on machine for Claude Code?',
          options: [
            'A rented cloud computer with 4 GB of memory',
            'A USB stick with all of your files on it',
            'A Raspberry Pi 5 with 4 GB of memory',
            'A cloud computer with 1 GB of memory',
            'A home server (NAS) that allows logins',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "Why Run Claude Code on a Remote Box?": it must be a real computer that stays on, with at least 4 GB of memory. Many free cloud offers have only 1 GB, which is too little.',
        },
        {
          id: 'ch16-q02', type: 'multi',
          prompt: 'What does an always-on machine for Claude Code give you?',
          options: [
            'Claude gets smarter there than on your laptop',
            'A job goes on when your laptop is closed',
            'You no longer need a paid plan or an API key',
            'You can carry on from any other computer',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "Why Run Claude Code on a Remote Box?": the machine keeps your sessions and scheduled jobs running, and you can log in from anywhere. The model and the price stay the same.',
        },
        {
          id: 'ch16-q03', type: 'multi',
          prompt: 'You make a shortcut for your server in <code>~/.ssh/config</code>. What do you write in it?',
          options: [
            'The address of the server',
            'The password of the server',
            'Your user name on the server',
            'A short name that you choose',
            'The files that you want to open',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "SSH Access to Your Remote Box": the shortcut holds a name, the address, your user name and where your key is. The key replaces the password, so you never write a password down.',
        },
        {
          id: 'ch16-q04', type: 'single',
          prompt: 'You install Claude Code on a Synology home server. Which way gives the fewest problems?',
          options: [
            'Install Node.js first, and then use <code>npm</code>',
            'Use the native installer, like you do on a Mac',
            'Copy the program over from your laptop',
            'Use the app store of the home server',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Set up Claude Code on the server": the native installer is best on most machines, but a Synology is a special system. There, take the <code>npm</code> way.',
        },
        {
          id: 'ch16-q05', type: 'single',
          prompt: 'Your server has no screen and no browser. How does Claude Code sign in there with an API key?',
          options: [
            'You type the key at the start of each session',
            'You store it on the server, as <code>ANTHROPIC_API_KEY</code>',
            'You write it in the CLAUDE.md file of the project',
            'You add it to each prompt that you send from a script',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Set up Claude Code on the server": Claude Code finds the key under that name by itself. Never put a key in CLAUDE.md or in a prompt, because others may read those.',
        },
        {
          id: 'ch16-q06', type: 'multi',
          prompt: 'Which statements about <code>tmux</code> are true?',
          options: [
            'It needs your laptop to stay on during the night',
            'It keeps a session going when your connection drops',
            'It saves the session as a text file that you can email',
            'It can hold several windows, one for each job',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "Persistent Sessions with tmux": the session lives on the server, not on your laptop. You leave it with <kbd>Ctrl</kbd>+<kbd>B</kbd> and then <kbd>D</kbd>, and come back later from any computer.',
        },
        {
          id: 'ch16-q07', type: 'single',
          prompt: 'The CLAUDE.md on your server says "No browser available". What does that line do?',
          options: [
            'It stops people from opening the server in a browser',
            'It keeps Claude away from anything on the internet',
            'It makes Claude suggest steps that work in a terminal',
            'It tells Claude Code to install a browser when needed',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Remote-Box CLAUDE.md and Final Integration": without that line, Claude may tell you to open a web page on a machine that cannot show one. It is a hint, not a lock.',
        },
        {
          id: 'ch16-q08', type: 'single',
          prompt: 'Your team makes a report every week. Which part should a person keep doing?',
          options: [
            'Collecting the numbers from the usual places',
            'Putting the report in the archive folder',
            'Writing the first version from the numbers',
            'Deciding whether the draft is right to send',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Scheduled Automation with Human Gates": automate what is the same each week, and keep people for the judgement. Collecting, drafting and filing are predictable.',
        },
        {
          id: 'ch16-q09', type: 'multi',
          prompt: 'A script writes a draft report at 6 in the morning, with nobody there. Which statements are true?',
          options: [
            'Plan Mode would block it, because nobody can approve',
            'Somebody has to be awake to press Enter at 6',
            'The mode <code>acceptEdits</code> lets it save the draft',
            'The script should also send the report to the clients',
          ],
          correctIndexes: [0, 2],
          explanation: 'Lesson "Scheduled Automation with Human Gates": the draft must be saved without a person, so edits have to be allowed. Sending it out waits until somebody has read it.',
        },
        {
          id: 'ch16-q10', type: 'single',
          prompt: 'Claude writes the weekly update for your clients. Which order follows the "gate principle"?',
          options: [
            'Claude drafts it, a person approves it, and it is sent',
            'Claude drafts it, it is sent, and a person reads it later',
            'A person drafts it, Claude approves it, and it is sent',
            'Claude drafts it, a second Claude approves it, and it is sent',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Scheduled Automation with Human Gates": anything that leaves the company is seen by a person first. Two minutes of reading is often enough.',
        },
        {
          id: 'ch16-q11', type: 'single',
          prompt: 'A job runs every hour with an API key. Why does each run pay the full price for reading the same instructions?',
          options: [
            'A scheduled job uses the most expensive model by default',
            'The cache is emptied after ' + FACTS.cache.otherTtl + ', long before the next run',
            'The night rate is higher, because fewer people work during the night',
            'A job without a person at the keyboard costs twice as much',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Scheduled Automation with Human Gates": the discount only counts while the cache lives. That is fine here, because keeping a session open all day would cost more.',
        },
      ],
    },
  }
);
