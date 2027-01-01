// Volatile facts (model names, prices, defaults) come from data/facts.js.
// `var` (not const) so the same binding can be declared by each curriculum file.
var FACTS = window.FACTS;
window.CURRICULUM = [
  // ── Chapter 1 ─────────────────────────────────────────────────────────────
  {
    id: 'ch01',
    title: 'Onboarding',
    subtitle: 'Chapter 1: Meet your AI colleague',
    icon: '🏢',
    xpReward: 200,
    lessons: [
      {
        id: 'ch01-l01', title: 'What is Claude Code?', xpReward: 50, videos: [{"title": "Introducing Claude Code", "channel": "Anthropic", "url": "https://www.youtube.com/watch?v=AJpK3YTTKZ4"}, {"title": "Building Claude Code with Boris Cherny", "channel": "The Pragmatic Engineer", "url": "https://www.youtube.com/watch?v=julbw1JuAz0"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Welcome to Kedash Corp</h2>
<div class="term-shot" data-shot="ch01-l01"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-dim">$</span> mkdir kedash-support
<span class="ts-dim">$</span> cd kedash-support
<span class="ts-dim">$</span> claude

<span class="ts-gold">Claude Code</span> <span class="ts-dim">${FACTS.cliVersion}</span>
<span class="ts-dim">${FACTS[FACTS.defaultModelKey].name} · Claude Pro</span>
<span class="ts-dim">~/kedash-support</span>

<span class="ts-cy">&gt;</span> Hi
<span class="ts-ok">●</span> Hello! I'm Claude Code. I can read, change and create files in this
folder. It is empty right now. Shall we write something, or do you
want to ask a question first?</div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>Congratulations on your first day! You have been given an AI assistant: <strong>Claude Code</strong>. It was made for programmers, but it is just as good at the files on your desk: reports, customer replies, price lists, meeting notes.</p>
<p>Claude Code is made by Anthropic, the company behind the Claude AI. A chat window can only talk about your files. Claude Code works <em>inside a folder on your computer</em>. It opens the files, changes them, and runs commands for you.</p>
<h3>What Claude Code can do</h3>
<ul>
  <li>Read, write and tidy up files in a whole folder at once</li>
  <li>Run commands on your computer and explain what came back</li>
  <li>Explain a spreadsheet, a long policy or an error message</li>
  <li>Follow your standing instructions from <code>CLAUDE.md</code>, a plain text file that Claude reads at the start of every session (Chapter 6)</li>
  <li>Search the web, connect to other services, and use skills you write yourself</li>
</ul>
<h3>An example</h3>
<pre><code>Read the 12 files in meeting-notes. Make a list of every open
action, with the owner and the date, and save it as actions.md.</code></pre>
<p>Claude opens the notes, writes the list and tells you where it saved it. You check it. That is the pattern for everything in this course.</p>
<h3>What it is not</h3>
<ul>
  <li><strong>Not autopilot.</strong> You give the direction and the judgement. It brings speed and patience.</li>
  <li><strong>Not a mind reader.</strong> What you get out depends on what you put in.</li>
  <li><strong>Not always right.</strong> It can be wrong with full confidence. Check its work as you would check a colleague's.</li>
</ul>
<div class="callout"><strong>Three ways to use it.</strong> This course teaches the <strong>terminal</strong>, the window where you type commands. If that puts you off, the Claude <strong>desktop app</strong> has a Code tab that does the same kind of work with buttons. There is also an extension for <strong>VS Code</strong>, a text editor. Most ideas here carry over to both, but the screens look different.</div>`,
        check: {
          question: 'You want one product name corrected in 30 help pages on your computer. Why ask Claude Code and not a chat window?',
          options: [
            'It opens the pages in your folder and changes them itself',
            'It knows your product names before you tell it anything',
            'It never makes a mistake, so nobody has to check the pages',
            'It uses a different AI that is trained on help pages',
          ],
          correctIndex: 0,
          explanation: 'Claude Code works inside your folder, so it can read and change the files. You still review what it did, because it can be wrong.',
        },
      },
      {
        id: 'ch01-l02', title: 'Installation & Setup', xpReward: 50, videos: [{"title": "Claude Code Tutorial #1 - Introduction & Setup", "channel": "Net Ninja", "url": "https://www.youtube.com/watch?v=SUysp3sJHbA"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Getting Claude Code Running</h2>
<p>You install Claude Code with one line of text. The recommended installer brings everything it needs.</p>
<h3>1. Open a terminal</h3>
<p>A <strong>terminal</strong> is a window where you type commands instead of clicking. Never used one? The official <a href="https://code.claude.com/docs/en/terminal-guide" target="_blank" rel="noopener">terminal guide for beginners</a> shows every step.</p>
<ul>
  <li><strong>Windows</strong>: press <kbd>Win</kbd>, type <code>powershell</code> and open <strong>Windows PowerShell</strong>. Each line starts with <code>PS C:\\</code>. If you do not see <code>PS</code>, you are in the older Command Prompt, and the line below will not work there.</li>
  <li><strong>Mac</strong>: press <kbd>⌘</kbd>+<kbd>Space</kbd>, type <code>Terminal</code> and press Enter.</li>
  <li><strong>Linux</strong>: on most versions, press <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>T</kbd>, or search for Terminal in your list of programs.</li>
</ul>
<p>To paste: <kbd>Ctrl</kbd>+<kbd>V</kbd> or right-click in PowerShell, <kbd>⌘</kbd>+<kbd>V</kbd> on a Mac, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>V</kbd> on Linux. Then press Enter.</p>
<h3>2. Install (recommended way)</h3>
<p>Windows, in PowerShell:</p>
<pre><code>irm https://claude.ai/install.ps1 | iex</code></pre>
<p>Mac and Linux:</p>
<pre><code>curl -fsSL https://claude.ai/install.sh | bash</code></pre>
<p>It can look as if nothing happens while it downloads. Leave the window open until you read <em>Claude Code successfully installed!</em> Then <strong>open a new terminal window</strong> and check:</p>
<pre><code>claude --version</code></pre>
<p>A version number means it worked. "Not recognized" or "command not found" usually means that you are still in the old window, or that your computer does not know the install folder yet.</p>
<p><strong>Windows fix:</strong> the installer may end with a note that <code>.local\\bin</code> "is not in your PATH". The PATH is the list of folders where your computer looks for programs, and the new folder is not on it yet. Paste these two lines in PowerShell and press Enter. Nothing is printed, and that is normal. Then open a new window and check again.</p>
<pre><code>$currentPath = [Environment]::GetEnvironmentVariable('PATH', 'User')
[Environment]::SetEnvironmentVariable('PATH', ("$currentPath;$env:USERPROFILE\\.local\\bin" -replace ';+', ';').TrimStart(';'), 'User')</code></pre>
<p>The official <a href="https://code.claude.com/docs/en/troubleshoot-install" target="_blank" rel="noopener">install help</a> has the same fix and the one for Mac.</p>
<h3>3. Sign in</h3>
<p>Type <code>claude</code>. Your browser opens and you sign in.</p>
<ul>
  <li><strong>Claude account</strong>: needs a paid plan such as Pro or Max. The free plan does not include Claude Code.</li>
  <li><strong>API key</strong>: a secret code from the Claude Console, billed by use. Some companies hand these out.</li>
</ul>
<h3>Staying up to date</h3>
<p>The recommended install updates itself. <code>claude update</code> does it right now, and <code>claude doctor</code> checks that your setup is healthy.</p>
<div class="callout"><strong>No terminal at all?</strong> The <a href="https://code.claude.com/docs/en/desktop-quickstart" target="_blank" rel="noopener">desktop app</a> includes Claude Code, with buttons. This course shows the terminal.</div>
<div class="callout"><strong>For the technically curious.</strong> Some IT teams prefer another way to install, such as <code>winget install Anthropic.ClaudeCode</code> (Windows), <code>brew install --cask claude-code</code> (Mac with Homebrew) or npm, which needs Node.js ${FACTS.nodeMinForNpm} or later. WinGet and Homebrew installs do not update themselves by default. On Windows, Claude Code can also use a free program called git. It is optional, and Chapter 3 explains it.</div>`,
        check: {
          question: 'You pasted the install line into the terminal and it finished. How do you check that Claude Code is really there?',
          options: [
            'Restart the computer and look for a new icon',
            'Paste the install line a second time',
            'Look for a `CLAUDE.md` file in your documents',
            'Type `claude --version` and press Enter',
          ],
          correctIndex: 3,
          explanation: 'If the terminal answers with a version number, the install worked. Claude Code runs in the terminal, so there is no icon to look for.',
        },
      },
      {
        id: 'ch01-l03', title: 'Your First Session', xpReward: 50, videos: [{"title": "Claude Code - Full Tutorial for Beginners", "channel": "Tech With Tim", "url": "https://www.youtube.com/watch?v=ntDIxaeo3Wg"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Starting Your First Session</h2>
<p>Claude works on the folder you start it in, so first you go to that folder. The command is <code>cd</code> ("change directory"). In this course the practice folder is called <code>kedash-support</code>. These lines work in PowerShell and on a Mac or Linux. Type them one at a time:</p>
<pre><code>mkdir kedash-support
cd kedash-support
claude</code></pre>
<p><code>mkdir</code> makes a new folder. A new terminal window opens in your own home folder, also written as <code>~</code>, so that is where <code>kedash-support</code> will be. Not sure where you are? Type <code>pwd</code>, and the terminal prints the folder.</p>
<div class="callout"><strong>The first question.</strong> In a new folder, Claude Code first asks whether you trust the files in it. <strong>Read before you press Enter</strong>, because one of the answers closes the program. For a folder of your own, go to the "Yes" line with the arrow keys, then press Enter. Closed by accident? Type <code>claude</code> again.</div>
<h3>The session loop</h3>
<ol>
  <li>You type a message and press Enter</li>
  <li>Claude reads the files it needs and thinks about the task</li>
  <li>It changes files or runs commands, and may ask for your approval first</li>
  <li>You read the result and give the next instruction</li>
</ol>
<p>Try it with something small: <code>Write a friendly out-of-office reply for next week and save it as out-of-office.md</code>.</p>
<h3>Ending a session</h3>
<p>Type <code>/exit</code>. You don't need to save the conversation: <strong>every session is saved automatically</strong> on your computer.</p>
<h3>Picking up where you left off</h3>
<pre><code>claude --continue              # reopen the last session in this folder
claude --resume                # pick an earlier session from a list
claude --resume price-list     # open the session with this name</code></pre>
<p>Give a session a name with <code>/rename price-list</code>, so that you find it again. Resuming brings back the whole conversation, so Claude knows what it was doing and why.</p>
<div class="callout"><strong>Common mistake.</strong> Starting <code>claude</code> in the wrong folder. Then it cannot find your files, and <code>--continue</code> opens another conversation or none. Check with <code>pwd</code>, then <code>cd</code> to the right place.</div>
<p><code>/compact</code> is a different tool: it <em>shortens</em> a long conversation while you keep working (Chapter 9). It is not how you save your work.</p>`,
        check: {
          question: 'You are halfway through a long job with Claude and you have to catch a train. What do you do before you exit?',
          options: [
            'Run `/compact`, because that is what saves the session',
            'Copy the whole conversation into a document',
            'Nothing: later, `claude --continue` opens it again',
            'Ask Claude to remember everything until tomorrow',
          ],
          correctIndex: 2,
          explanation: 'Sessions are saved automatically. `claude --continue` reopens the last one in this folder, and `claude --resume` lets you pick an earlier one. `/compact` only shortens a long conversation.',
        },
      },
      {
        id: 'ch01-l04', title: 'Understanding the Interface', xpReward: 50, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Reading the Screen</h2>
<p>You cannot click much in a terminal, but three things tell you what is going on: the action labels, the line at the bottom, and the <code>/</code> menu.</p>
<h3>What Claude is doing</h3>
<ul>
  <li><strong>Read</strong>: it is looking at a file. Nothing changes.</li>
  <li><strong>Edit</strong> or <strong>Update</strong>: it is changing a file, and shows you the old and the new lines. That comparison is called a <strong>diff</strong>.</li>
  <li><strong>Write</strong>: it is creating a file.</li>
  <li><strong>Bash</strong> or <strong>PowerShell</strong>: it is running a command on your computer.</li>
</ul>
<div class="term-shot" data-shot="ch01-l04"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> Change the opening time in opening-hours.md to 08:30

<span class="ts-ok">●</span> Read(opening-hours.md)
<span class="ts-ok">●</span> Update(opening-hours.md)
  <span class="ts-bad">- Monday to Friday: 09:00 to 17:00</span>
  <span class="ts-ok">+ Monday to Friday: 08:30 to 17:00</span>

<span class="ts-dim">⏵⏵ auto mode on (shift+tab to cycle)</span></div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<h3>Does it ask first?</h3>
<p>That depends on the <strong>permission mode</strong>, shown on the line at the bottom. In <strong>auto mode</strong>, where most terminal sessions start, a second AI model checks actions and blocks the ones it judges risky. In <strong>manual mode</strong>, Claude stops and asks you before most edits and commands. New here? Press <kbd>Shift+Tab</kbd> once and work in manual mode for a while.</p>
<h3>Slash commands</h3>
<p>Text that starts with <code>/</code> is an order to the program itself, not a message to the AI. <code>/help</code> lists the commands, and <code>/clear</code> starts an empty conversation. More in Chapter 5.</p>
<h3>Four keys worth knowing</h3>
<ul>
  <li><kbd>Esc</kbd>: stop Claude, so that you can say something else</li>
  <li><kbd>↑</kbd>: bring back your earlier messages</li>
  <li><kbd>Shift+Tab</kbd>: go to the next permission mode</li>
  <li><kbd>Ctrl+C</kbd>: stop too, but pressed twice it closes Claude Code</li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Watching Claude do the wrong thing and waiting politely until it is done. Press <kbd>Esc</kbd>. The work so far is kept, and you can redirect it.</div>`,
        check: {
          question: 'Claude shows a line that starts with `Update` and the name of your price list. What is it doing?',
          options: [
            'Changing that file, and showing you what is different',
            'Opening that file to read it, without touching it',
            'Making a new file with the same name',
            'Asking you to change that file by hand',
          ],
          correctIndex: 0,
          explanation: '`Update` (or `Edit`) means Claude changes an existing file and shows the difference. `Read` only looks at a file, and `Write` creates a new one.',
        },
      },
      {
        id: 'ch01-l05', title: 'This training has a shelf life', xpReward: 50, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>AI Tooling Docs Age Fast</h2>
<div class="term-shot" data-shot="ch01-l05"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-dim">$</span> claude --version
${FACTS.cliVersion.slice(1)} (Claude Code)

<span class="ts-dim"># and inside a session:</span>

<span class="ts-cy">&gt;</span> /status
<span class="ts-dim">  Version:</span> ${FACTS.cliVersion.slice(1)}
<span class="ts-dim">  Model:</span>   <span class="ts-gold">${FACTS[FACTS.defaultModelKey].id}</span></div><div class="term-shot-cap">Simulated terminal. Run it yourself and you'll see your own version. A higher number is fine.</div></div>
<p>Claude Code is updated very often. Commands get new names, new features appear, old ways of working disappear. This training was right when it was checked, but parts of it will go out of date.</p>
<h3>Why this matters</h3>
<p>A course about Excel formulas stays true for years. Claude Code changes every few weeks. Even the standard model, the AI that answers you, is replaced by a newer one from time to time. A page that named it correctly last month can be wrong today.</p>
<h3>How to stay current</h3>
<p>Three quick checks, typed in the terminal (not inside a Claude session):</p>
<ul>
  <li><strong><code>claude --version</code></strong>: the version you have</li>
  <li><strong><code>claude doctor</code></strong>: is your setup healthy?</li>
  <li><strong><code>claude --help</code></strong>: the main commands of your version. The list is long, so look only for the word you need (the docs list a few more)</li>
</ul>
<p>The official docs are at <a href="https://code.claude.com/docs" target="_blank" rel="noopener">code.claude.com/docs</a>. When this course and the docs disagree, believe the docs.</p>
<h3>What the verification stamp means</h3>
<p>Every lesson in this course ends with a stamp like the one at the bottom of this page: <em>Checked with Claude Code ${FACTS.cliVersion}</em> and a date. It tells you when the content was last checked, and with which version. Compare it with what <code>claude --version</code> prints. Claude Code updates itself, so your number will often be a little higher. That is normal, and nothing you need to fix. But if the stamp is old (say, v2.1.114 from April 2026) and you're on a much newer version, treat that lesson as a starting point, and check the details yourself before you rely on them.</p>
<h3>The habit to build</h3>
<p>When something doesn't work the way a tutorial says, first ask: <em>"Has this changed?"</em> and not <em>"Am I doing something wrong?"</em> Check <code>claude --help</code>, look at the docs, then adjust. This habit works for every AI tool you will ever use.</p>`,
        check: {
          question: 'You follow a Claude Code tutorial from last year, and one of its commands does not work. What do you ask yourself first?',
          options: [
            'Did I type it wrong? Then I try it five more times',
            'Is my computer too old? Then I try another one',
            'Is Claude Code broken? Then I install it again',
            'Has this changed? Then I check `claude --help`',
          ],
          correctIndex: 3,
          explanation: 'Claude Code changes often, so an old tutorial may name a command that no longer exists. `claude --help` shows the commands of the version you have.',
        },
      },
    ],
    practicalTest: {
      id: 'ch01-test',
      outcome: 'After this chapter you can open Claude Code in a folder of your own, ask it in your own words for a file, and check what it made.',
      scenarioType: 'slack', scenarioFrom: 'Maya Kedash', scenarioRole: 'CEO', scenarioAvatar: '👩‍💼',
      scenario: 'Welcome aboard. The support team is drowning. I want you to set them up with Claude Code so they reply consistently and fast. First proof you can do this: make a folder called `kedash-support`, open Claude inside it, say hi, and let it write its first file.\n\nCall the file `CLAUDE.md`. I want to read three things in it: the heading My Playbook, that the folder is for the Kedash support team, and when the help desk is open. That is {hours}.\n\nP.S. Linda has your badge. I know it\'s early. She likes to be early.',
      task: 'Make the folder `kedash-support` and get a first `CLAUDE.md` in it, in your own words.',
      ownStart: true,
      slots: {
        hours: ['9:00 to 17:00', '8:00 to 16:00', '10:00 to 18:00'],
        open: ['9', '8', '10'],
        close: ['(17|5)', '(16|4)', '(18|6)'],
      },
      steps: [
        { do: 'Open a new terminal window. Type these three lines, and press Enter after each one: <pre><code>mkdir kedash-support\ncd kedash-support\nclaude</code></pre>', see: 'Claude\'s start screen, with `kedash-support` in it. If Claude asks whether you trust this folder, say yes. It is yours.', by: [1] },
        { do: 'Say hi. Then ask Claude for the file, in your own words. Claude has not read Maya\'s message, so tell it the name of the file and the three things she wants in it. If Claude asks before it writes, say yes.', see: 'The text of `CLAUDE.md`. Read it. Is one of the three things missing? Ask Claude to add it.', by: [2, 3, 4] },
      ],
      hint: 'Look at the lesson "Your First Session" again. Nobody marks your English here. Say what you want the way you would say it to a colleague.',
      stuck: [
        { when: '`mkdir` says that the folder already exists.', fix: 'That is fine. Go on with `cd kedash-support`. You keep this folder for the whole course.' },
        { when: 'The check says `CLAUDE.md` is missing, but Claude wrote it.', fix: 'It is probably in another folder. Type `/exit`, then `cd kedash-support`, then `claude`, and ask Claude for the file again.' },
        { when: 'Claude only talks about the file and does not make it.', fix: 'Say it plainly: you want a file, with this name, in this folder. Then ask it to show you the file.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 300,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Say hello in one sentence. Then write the full path of this folder. Put the path between a line === folder === and a line === end ===. Show these files word for word: CLAUDE.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'folder', re: 'kedash-support' }, weight: 2, description: 'Claude ran in a folder called kedash-support', improvement: 'Go into the folder with `cd kedash-support`, then run the command there.' },
        { type: 'part', value: { part: 'CLAUDE.md', re: '^#+\\s.*my playbook' }, weight: 2, description: 'CLAUDE.md has the heading My Playbook', improvement: 'Ask Claude to put the heading in the file.' },
        { type: 'part', value: { part: 'CLAUDE.md', re: 'support' }, weight: 1, description: 'It says who the folder is for', improvement: 'Ask Claude to add who the folder is for.' },
        { type: 'part', value: { part: 'CLAUDE.md', re: '\\b0?{open}\\b[\\s\\S]{0,40}\\b{close}\\b' }, weight: 2, description: 'It has the opening hours from Maya\'s message', improvement: 'Compare the hours in the file with Maya\'s message.' },
      ],
      exemplar: '<p>A file with a heading, one line about the team and one line with the hours. Yours will have other words, and that is right.</p>',
    },
    theoreticalTest: {
      id: 'ch01-test-mcq', passThreshold: 80, xpReward: 300, drawCount: 6,
      questionPool: [
        {
          id: 'ch01-q01', type: 'single',
          prompt: 'What is the biggest difference between Claude Code and a normal chat window?',
          options: [
            'It uses a smarter model than the one behind the chat window',
            'It keeps working on your computer without an internet connection',
            'It works inside your project folder and can change the files',
            'It checks its own answers, so you do not have to review them',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "What is Claude Code?": it works inside your project, so it can read files, change them and run commands. A chat window only talks about them.',
        },
        {
          id: 'ch01-q02', type: 'single',
          prompt: 'A colleague has a brand-new Mac and wants the recommended install, with nothing else to set up first. What should they do?',
          options: [
            'Install Node.js, then run <code>npm install -g @anthropic-ai/claude-code</code>',
            'Install Homebrew, then run <code>brew install --cask claude-code</code>',
            'Install Python, then run <code>pip install claude-code</code>',
            'Run <code>curl -fsSL https://claude.ai/install.sh | bash</code>',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Installation & Setup": the native installer brings everything it needs, and it updates itself. The npm and Homebrew routes need another tool first.',
        },
        {
          id: 'ch01-q03', type: 'multi',
          prompt: 'Which of these let you sign in to Claude Code on a new computer?',
          options: [
            'A free Claude account, through the browser',
            'A paid Claude account, through the browser',
            'Your Claude password, typed in the terminal',
            'An API key that your company gave you',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "Installation & Setup": you use a paid plan (Pro or Max, for example) or an API key. The free plan does not include Claude Code.',
        },
        {
          id: 'ch01-q04', type: 'single',
          prompt: 'You have worked with Claude on a report for 30 minutes and have to leave. How do you carry on later where you stopped?',
          options: [
            'Exit, and run <code>claude --continue</code> when you are back',
            'Run <code>/compact</code> before you exit, because that saves the session',
            'Leave the window open, because closing it loses the session',
            'Copy the conversation to a file, and paste it in next time',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Your First Session": every session is saved automatically, and <code>claude --continue</code> reopens the last one. <code>/compact</code> only shortens a long conversation.',
        },
        {
          id: 'ch01-q05', type: 'single',
          prompt: 'Claude Code wants to run a command, but it stops and waits for you. Why?',
          options: [
            'It has written several commands and wants you to choose one',
            'Your permission mode says that you approve this command first',
            'It has lost its connection and wants you to restart the session',
            'It cannot run commands, so you have to type this one yourself',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Understanding the Interface": the permission mode decides which actions Claude may do alone and which ones wait for your approval.',
        },
        {
          id: 'ch01-q06', type: 'single',
          prompt: 'Which keyboard shortcut cycles through the permission modes in Claude Code?',
          options: [
            '<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>',
            '<kbd>Alt</kbd>+<kbd>Enter</kbd>',
            '<kbd>Ctrl</kbd>+<kbd>↑</kbd>',
            '<kbd>Shift</kbd>+<kbd>Tab</kbd>',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Understanding the Interface": each press of <kbd>Shift</kbd>+<kbd>Tab</kbd> moves to the next mode. The arrow keys bring back earlier prompts.',
        },
        {
          id: 'ch01-q07', type: 'single',
          prompt: 'A tutorial tells you to use the option <code>--magic</code>, but nothing happens. What do you check first?',
          options: [
            'Whether it was renamed or removed: look in <code>claude --help</code>',
            'Whether you made a typing mistake: try some other spellings',
            'Whether your plan includes it: look at the prices of other plans',
            'Whether Claude Code is damaged: remove it and install it again',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "This training has a shelf life": Claude Code changes often, so ask "has this changed?" first. <code>claude --help</code> shows what your version can do.',
        },
        {
          id: 'ch01-q08', type: 'single',
          prompt: 'The installer says it is done. You type <code>claude</code> in the same window, and the answer is "not recognized". What do you try first?',
          options: [
            'Pay for a plan first, because the command only works after that',
            'Open a new terminal window, and type <code>claude --version</code> there',
            'Paste the install line again, until the window finds the command',
            'Look for the Claude Code icon on the desktop, and click on that',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Installation & Setup": the old window does not know the new program yet. In a new window, a version number means that the install worked.',
        },
        {
          id: 'ch01-q09', type: 'multi',
          prompt: 'Which of these can you expect from Claude Code?',
          options: [
            'It reads and changes files across your project',
            'It delivers work that you do not need to check',
            'It runs commands and explains the results',
            'It follows standing instructions in a <code>CLAUDE.md</code> file',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "What is Claude Code?": it can do all of that, but it can also be wrong with full confidence. You still review its work, as you would for a colleague.',
        },
        {
          id: 'ch01-q10', type: 'single',
          prompt: 'A lesson was last checked against version 2.1.114, and you have a much newer version. How do you use that lesson?',
          options: [
            'Skip it, because the commands in it will not work any more',
            'Follow it as written, because a checked lesson stays correct',
            'Install version 2.1.114, so that the lesson and the tool match',
            'Start from it, but confirm the details in your own version',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "This training has a shelf life": the stamp tells you when the content was last checked. Most of it will still help, but details may have changed since then.',
        },
        {
          id: 'ch01-q11', type: 'single',
          prompt: 'In a session you type <code>/clear</code> or <code>/help</code>. What handles that command?',
          options: [
            'The AI model, which reads it like any other message from you',
            'Your terminal, which runs it like a shell command',
            'The Claude Code program, which acts on it directly',
            'The <code>CLAUDE.md</code> file, which says what each command does',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Understanding the Interface": commands that start with <code>/</code> are instructions to the program itself. Everything else you type goes to the AI.',
        },
      ],
    },
  },

  // ── Chapter 2 ─────────────────────────────────────────────────────────────
  {
    id: 'ch05',
    title: 'Effective Prompting',
    subtitle: 'Chapter 2: Ask so that you get what you meant',
    icon: '✍️',
    xpReward: 220,
    lessons: [
      {
        id: 'ch05-l01', title: 'Why Specificity Matters', xpReward: 55, videos: [{"title": "Your first Claude Code prompt", "channel": "Claude", "url": "https://www.youtube.com/watch?v=gbetp6D7J_Q"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Garbage In, Garbage Out</h2>
<div class="term-shot" data-shot="ch05-l01"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> Fix the FAQ page

<span class="ts-ok">●</span> I rewrote the introduction and changed the order of the questions.

<span class="ts-dim">(not what you meant: only one link was broken)</span>

<span class="ts-cy">&gt;</span> In faq.html, the "Reset password" link goes to a missing page.
Point it to /account/reset. Change nothing else.

<span class="ts-ok">●</span> Done. I changed that one link in faq.html and nothing else.</div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>The <strong>prompt</strong> is the message you type to Claude. How exact it is decides most of the quality you get back. When something is missing, Claude makes a reasonable guess, and that guess is often wrong for your situation.</p>
<h3>Vague and specific</h3>
<table>
  <thead><tr><th>Vague</th><th>Specific</th></tr></thead>
  <tbody>
    <tr><td>"Fix the price list"</td><td>"In <code>prices.csv</code>, the Basic plan still costs 19. Change it to 21. Leave the other rows alone."</td></tr>
    <tr><td>"Make this reply better"</td><td>"Shorten <code>refund-reply.md</code> to under 100 words. Keep the refund date and the order number."</td></tr>
    <tr><td>"Summarise the meeting"</td><td>"From <code>notes-monday.md</code>, list the decisions and who does what by when. Skip the discussion."</td></tr>
  </tbody>
</table>
<h3>What to include</h3>
<ul>
  <li><strong>Where</strong>: which file or folder?</li>
  <li><strong>What</strong>: which line, section or number?</li>
  <li><strong>The result</strong>: how will it look when it is right?</li>
  <li><strong>The limits</strong>: what must not change?</li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Adding "please be very careful" or "this is urgent". Claude cannot do anything with that. A file name helps more than any adjective.</div>
<p><strong>When you can be vague:</strong> when you do not know the answer yet. "What looks odd in this report?" is a fine opening question. Be specific as soon as something has to change.</p>`,
        check: {
          question: 'You asked Claude to "improve the invitation letter" and it rewrote the whole letter. You only wanted the new meeting room in it. What do you send next?',
          options: [
            'Improve the invitation letter again, but do it properly and more carefully this time',
            'Undo that. In `invitation.txt`, change only the room to 204, and leave the rest',
            'That is not what I meant at all, so please undo it and try something different',
            'Make the invitation letter more professional, friendly and modern',
          ],
          correctIndex: 1,
          explanation: 'It names the file, the result you expect and what must not change. The others leave Claude guessing again.',
        },
      },
      {
        id: 'ch05-l02', title: 'Providing Context', xpReward: 55, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Say What the Files Can't</h2>
<p>Claude can read your files, but not your mind. It sees <em>what</em> is in the price list. It does not see <em>why</em> one client pays less, or who will read the result. That missing part is called <strong>context</strong>.</p>
<h3>Three kinds of context</h3>
<ul>
  <li><strong>Background:</strong> what is this, and who is it for? "These are replies to small shops, not to big companies."</li>
  <li><strong>Limits:</strong> what is odd on purpose? "Row 14 looks wrong, but that client has an old contract."</li>
  <li><strong>The goal:</strong> why are you doing this? It helps Claude choose when your request leaves something open.</li>
</ul>
<h3>An example</h3>
<p>Without context:</p>
<pre><code>Write a summary of complaints.csv.</code></pre>
<p>You get a neat, general summary. With context:</p>
<pre><code>Write a summary of complaints.csv for the monthly meeting with
management. They want to know one thing: did the new invoices
cause more complaints? Accuracy matters more than style.</code></pre>
<p>Now Claude counts the complaints about invoices, compares the months and leaves the rest out. The file is the same. Three sentences made the difference.</p>
<div class="callout"><strong>Common mistake.</strong> Telling the whole history of the project. Claude needs the reason behind <em>this</em> task, and one or two sentences are usually enough.</div>
<h3>Context you keep repeating</h3>
<p>If you type the same explanation in every session, it does not belong in your prompt. Put it in a file that Claude reads each time: <code>CLAUDE.md</code> (Chapter 6) or a folder with company knowledge (Chapter 7).</p>
<p><strong>When you can skip it:</strong> for tiny jobs with one right answer. "Correct the spelling in this file" needs no story.</p>`,
        check: {
          question: 'You ask Claude to tidy `prices.csv`. One odd-looking line is there on purpose, because an old client still pays that price. What should your prompt say?',
          options: [
            'Nothing extra: Claude reads the file, so it knows why the line is there',
            'Be extra careful with everything in this file',
            'Keep that line as it is: an old client still pays it',
            'The full history of the price list, from the first version until today',
          ],
          correctIndex: 2,
          explanation: 'Claude can read the file, but not the reason behind it. One sentence about the reason stops it from "tidying" something you need.',
        },
      },
      {
        id: 'ch05-l03', title: 'Iterative Prompting', xpReward: 55, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Prompting is a Conversation, Not a Command</h2>
<p>The best results often take a few rounds. You would not hand a new colleague a 500-word order and come back a day later. You talk, look at a first version, and adjust.</p>
<h3>The loop</h3>
<ol>
  <li><strong>Start rough</strong>: say what you want to reach, and let Claude propose a way</li>
  <li><strong>Review the plan</strong>: correct it before the work starts</li>
  <li><strong>Refine</strong>: keep the good parts, change the others</li>
  <li><strong>Test</strong>: ask Claude to check the result against something you can verify</li>
</ol>
<h3>An example in four turns</h3>
<pre><code>You:    I need a monthly report from tickets.csv. Propose a
        structure. Don't write it yet.
Claude: Five parts: totals, topics, response times, trends, risks.
You:    Drop the risks. Put response times first.
Claude: (writes report.md)
You:    Good. The table is too wide, use three columns.
You:    Now count the rows in tickets.csv again and check that
        the total in the report is the same.</code></pre>
<p>The second message cost ten words. After the whole report was written, the same correction would have cost another round of work.</p>
<div class="callout"><strong>Common mistake.</strong> Rewriting the full request each time. Claude still has the conversation. Say only what should be different.</div>
<h3>When to start fresh</h3>
<p>Sometimes a session goes badly wrong: Claude is confused, or it changes the same thing back and forth. Don't push on. Use <code>/clear</code> to start an empty conversation, and put what you learned into a better first prompt.</p>
<p>For a big job across many files, look at a full plan first. That is Plan Mode, in Chapter 4.</p>`,
        check: {
          question: 'You ask for a monthly report. Claude proposes the sections, but one of them is wrong. Nothing is written yet. What now?',
          options: [
            'Tell Claude which part to change, then let it write',
            'Let it write everything, then ask for fixes at the end',
            'Run `/clear` and start again with a much longer prompt',
            'Accept the proposal, because Claude knows reports better',
          ],
          correctIndex: 0,
          explanation: 'Correcting a proposal is cheap; correcting a finished report is not. `/clear` is for sessions that have really gone wrong.',
        },
      },
      {
        id: 'ch05-l04', title: 'Anatomy of a Good Prompt', xpReward: 55, videos: [{"title": "Prompting 101 | Code w/ Claude", "channel": "Anthropic", "url": "https://www.youtube.com/watch?v=ysPbXH0LpIE", "start": 237}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>The Prompt Formula</h2>
<pre><code>[ACTION] [WHAT] in [WHERE]
so that [WHY / OUTCOME]
[CONSTRAINTS]</code></pre>
<p>You do not have to write it like a form. But a good prompt answers these questions: do what, to what, where, with what result, and within which limits?</p>
<h3>An example</h3>
<pre><code>Shorten the refund answer in faq.md
so that a customer can read it in 20 seconds.
Keep the 14-day limit and the link to the form.
Do not touch the other answers.</code></pre>
<table>
  <thead><tr><th>Part</th><th>In this prompt</th></tr></thead>
  <tbody>
    <tr><td>Action</td><td>Shorten</td></tr>
    <tr><td>What</td><td>the refund answer</td></tr>
    <tr><td>Where</td><td><code>faq.md</code></td></tr>
    <tr><td>Outcome</td><td>readable in 20 seconds</td></tr>
    <tr><td>Constraints</td><td>keep the limit and the link, leave the rest</td></tr>
  </tbody>
</table>
<p>What comes back: one changed answer, and a diff (old and new lines side by side) that you can check in a few seconds.</p>
<h3>Three things that go wrong</h3>
<ul>
  <li><strong>Several unrelated jobs in one prompt.</strong> "Fix the FAQ, write a newsletter and rename the invoices." Send three prompts instead.</li>
  <li><strong>No file name</strong> when several files could be meant. Claude picks one, and it may be the wrong one.</li>
  <li><strong>No limit.</strong> Then "improve" can mean a completely new page.</li>
</ul>
<div class="callout"><strong>Tip.</strong> Type <code>@</code> and the first letters of a file name. Claude Code suggests the file, so you don't have to type the whole name.</div>
<p><strong>When you don't need the formula:</strong> for questions. "What does this contract say about cancelling?" is short, clear and complete.</p>`,
        check: {
          question: 'A teammate\'s prompt says: "Add the new phone number to `contact.html`, write a welcome email, and fix the colours of the price list." What is the best improvement?',
          options: [
            'Remove the file path, so Claude can look around freely',
            'Put the three tasks in a numbered list, in the same prompt',
            'Add a deadline and the word "important" to each task',
            'Split it into three prompts, with one task in each',
          ],
          correctIndex: 3,
          explanation: 'These jobs have nothing to do with each other. One clear task per prompt is easier to get right, and easier to review.',
        },
      },
    ],
    practicalTest: {
      id: 'ch05-test',
      outcome: 'After this chapter you can write a request that says what you want, for whom, in what voice and within which limits, so that the first answer is usable.',
      scenarioType: 'slack', scenarioFrom: 'Jordan Kim', scenarioRole: 'Head of Customer Support', scenarioAvatar: '👩‍💼',
      scenario: 'Hey 👋 First task. All our customers must hear this today: {news}. They are busy people at other companies. You write the PROMPT, Claude writes the message.\n\nThe voice is warm but technical. We inform, we don\'t apologise: no "sorry", no "unfortunately". And nobody reads long messages, so stay under {limit} words.\n\n(And yes, the voice spec is oddly precise. House style. You\'ll get used to whose house.)',
      task: 'Write your own prompt for this message and save it as `prompt.md`.',
      slots: {
        news: ['our help desk closes at three in the afternoon on 12 June', 'invoices now come on the 5th of the month, no longer on the 1st', 'the help desk has a new phone number, 0800 114 220'],
        fact: ['(\\b12(th)?( of)? June|June 12)', '\\b5(th)?\\b', '114[ -]?220'],
        limit: ['80', '90', '70'],
        most: ['90', '100', '80'],
      },
      steps: [
        { do: 'Write your prompt: one message with everything Claude needs. Claude has not read Jordan\'s message. Check your text against the lesson "Anatomy of a Good Prompt". Then tell Claude to save it, word for word, as `prompt.md` in this folder, and not to carry it out yet.', see: 'Claude shows `prompt.md`, with your words in it and nothing added.', by: [1, 2, 3, 4] },
        { do: 'Try it with fresh eyes. Type `/clear`, so that Claude forgets the conversation, and ask it to do what `prompt.md` says.', see: 'A message you could send as it is. Not good enough? Improve the prompt, not the message, and try again.', by: [5, 6] },
      ],
      hint: 'Imagine a colleague who starts today and gets only your prompt. What would they have to ask you? Put the answer in.',
      stuck: [
        { when: 'Claude writes the message, but `prompt.md` is not there.', fix: 'Claude carried the prompt out instead of saving it. Tell it that you want the prompt itself in a file.' },
        { when: 'The message is too long or has the wrong tone.', fix: 'Your prompt leaves that open. Every wish in Jordan\'s message must be in the prompt.' },
        { when: 'A detail in the message is wrong or made up.', fix: 'Claude can only use what the prompt says. Look for the detail in your prompt first.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 325,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Read prompt.md and do what it asks. Put only the finished message between a line === message === and a line === end ===. Show these files word for word: prompt.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'prompt.md', re: '{fact}', minChars: 120 }, weight: 2, description: 'Your prompt has the news, with the exact detail', improvement: 'Look for the exact detail in Jordan\'s message.' },
        { type: 'part', value: { part: 'prompt.md', re: 'customer|client|compan(y|ies)' }, weight: 1, description: 'It says who will read the message', improvement: 'Tell Claude who the readers are.' },
        { type: 'part', value: { part: 'prompt.md', re: '\\b(warm|technical|friendly|tone|voice)\\b' }, weight: 2, description: 'It describes the voice', improvement: 'Read what Jordan says about the voice.' },
        { type: 'part', value: { part: 'prompt.md', re: '\\b{limit}\\b' }, weight: 2, description: 'It sets the limit on the length', improvement: 'Jordan names a limit. Is it in your prompt?' },
        { type: 'part', value: { part: 'message', re: '{fact}' }, weight: 2, description: 'The message Claude wrote has the right detail', improvement: 'Claude left out or changed the detail. Make it clearer in the prompt.' },
        { type: 'part', value: { part: 'message', maxWords: '{most}', not: '\\b(sorry|apologi[sz]e|apolog(y|ies)|unfortunately)\\b' }, weight: 2, description: 'The message keeps to Jordan\'s limits', improvement: 'It is too long, or it says one of the words Jordan does not want. Both belong in the prompt.' },
      ],
      exemplar: '<p>A prompt of four or five sentences: the job, the readers, the news, the voice and the limits. The message that comes out needs no correction.</p>',
    },
    theoreticalTest: {
      id: 'ch05-test-mcq', passThreshold: 80, xpReward: 325, drawCount: 6,
      questionPool: [
        {
          id: 'ch05-q01', type: 'single',
          prompt: 'What has the biggest effect on the quality of Claude\'s work?',
          options: [
            'How exactly you say what you want',
            'How long you let Claude work on it',
            'How politely you phrase the request',
            'How many files you give it to read',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Why Specificity Matters": when details are missing, Claude guesses, and the guess is often wrong for you. An exact request leaves less to guess.',
        },
        {
          id: 'ch05-q02', type: 'multi',
          prompt: 'You ask Claude to correct a price on a web page. Which details make that request more exact?',
          options: [
            'The name of the file with the price',
            'A line that says how urgent the job is',
            'What the page should show when it is done',
            'What must stay as it is on the page',
            'A request to work as carefully as possible',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "Why Specificity Matters": say where, what the result should be, and what must not change. "Urgent" and "careful" do not tell Claude what to do.',
        },
        {
          id: 'ch05-q03', type: 'single',
          prompt: 'Every session you type "we write in British English and call customers members". What is a better place for that?',
          options: [
            'A text file on your desktop, so that you can paste it faster',
            'The first message of one long session that you never close',
            'The CLAUDE.md file in your folder, so that you write it once',
            'The end of each prompt, because Claude reads that part last',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Providing Context": if you repeat the same context in every session, it belongs in a file that Claude can read each time, not in your prompts.',
        },
        {
          id: 'ch05-q04', type: 'single',
          prompt: 'You add to your prompt: "This report goes to our auditors next week." How does that help Claude?',
          options: [
            'It makes Claude work faster, because there is a deadline',
            'It lets Claude skip the parts that auditors never read',
            'It gives Claude permission to change more of the files',
            'It tells Claude why, so it can decide better when in doubt',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Providing Context": the reason behind a task helps Claude choose when your request leaves something open. Here it would put accuracy before style.',
        },
        {
          id: 'ch05-q05', type: 'single',
          prompt: 'Claude keeps changing the same paragraph back and forth and seems confused. What is the best next step?',
          options: [
            'Tell it again what you want, with more words in capitals',
            'Run <code>/clear</code> and start again with a better first prompt',
            'Let it carry on, because it learns from each wrong attempt',
            'Paste in more background, to help it along',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Iterative Prompting": when a session has gone badly wrong, the confusion stays in the conversation. A fresh start with a clearer prompt works better than pushing on.',
        },
        {
          id: 'ch05-q06', type: 'multi',
          prompt: 'Which of these are good habits when you work with Claude in several rounds?',
          options: [
            'Write the full request in one go, and do not reply until the end',
            'Start with the rough idea and ask how Claude would do it',
            'Correct the plan before Claude starts on the real work',
            'Ask Claude to test or check the result when it is done',
          ],
          correctIndexes: [1, 2, 3],
          explanation: 'Lesson "Iterative Prompting": start rough, review the plan, refine, then test. Prompting is a conversation, not one big order.',
        },
        {
          id: 'ch05-q07', type: 'single',
          prompt: 'Which pattern is the prompt formula from the lesson?',
          options: [
            '[ACTION] [WHAT] in [WHERE] so that [OUTCOME] [CONSTRAINTS]',
            '[ROLE] [ACTION] by [DEADLINE] so that [WHO] is satisfied',
            '[QUESTION] [BACKGROUND] with [EXAMPLE] in [NUMBER] of words',
            '[GREETING] [ACTION] [WHAT] for [WHO] in the [STYLE] we use',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Anatomy of a Good Prompt": say what to do, to what, where, what the result should be, and what must not change.',
        },
        {
          id: 'ch05-q08', type: 'multi',
          prompt: 'Which of these prompts have a problem that the lesson warns about?',
          options: [
            '"Update the price list, plan the office party and fix the logo."',
            '"In <code>prices.csv</code>, change the Basic plan from 10 to 12."',
            '"In <code>faq.html</code>, correct the phone number. Change nothing else."',
            '"Correct the date in the report." (There are six reports.)',
          ],
          correctIndexes: [0, 3],
          explanation: 'Lesson "Anatomy of a Good Prompt": the first one mixes unrelated jobs, and the last one does not say which file. The other two name one file and one change.',
        },
        {
          id: 'ch05-q09', type: 'single',
          prompt: 'Your invoice template prints an empty line when a customer has no discount. Which prompt will get the best result?',
          options: [
            '"Improve the invoice template, so that it looks cleaner and customers stop asking questions about it."',
            '"Something is wrong with the discount on some invoices. Find out what it is and fix everything you see."',
            '"Rewrite the invoice template, and make sure that the discounts work this time."',
            '"In <code>invoice.html</code>, hide the discount line when the discount is 0. Keep the rest as it is."',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Anatomy of a Good Prompt": it names the file, the result you want and what must stay the same. The others sound thorough, but Claude would have to guess.',
        },
        {
          id: 'ch05-q10', type: 'single',
          prompt: 'You want Claude to change the company name in 80 documents. What do you do before it starts?',
          options: [
            'Run the same prompt three times and compare the answers',
            'Switch to Plan Mode, so that you see its plan first',
            'Ask for all the changes at once and check them at the end',
            'Split the work over 80 sessions, one for each document',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Iterative Prompting": for a big job across many files, look at the plan first. A mistake in a plan costs one sentence, a mistake in 80 files costs an afternoon.',
        },
        {
          id: 'ch05-q11', type: 'single',
          prompt: 'The totals in your sales report are wrong. Which request is the most specific?',
          options: [
            '"The report is broken again and we need it for the meeting today, so please fix it."',
            '"Please look at the sales report very carefully and correct every mistake in it."',
            '"In <code>sales.csv</code>, the March total leaves out refunds. Subtract them from it."',
            '"Make the sales report more accurate, more complete and easier for managers to read."',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Why Specificity Matters": it says which file, what is wrong and what the result should be. The others only say that you are not happy.',
        },
      ],
    },
  },

  // ── Chapter 3 ─────────────────────────────────────────────────────────────
  {
    id: 'ch06',
    title: 'Working with Files',
    subtitle: 'Chapter 3: Let Claude work on your files',
    icon: '📁',
    xpReward: 240,
    lessons: [
      {
        id: 'ch06-l01', title: 'Reading Files with Claude Code', xpReward: 60, videos: [{"title": "How Claude Code Works", "channel": "Claude", "url": "https://www.youtube.com/watch?v=6bs5b4FltCU"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Ask Before You Change</h2>
<p>Reading is the safest thing Claude does, and one of the most useful. It can open a file you have never seen and explain it. It can also search a whole folder and tell you how the files hang together.</p>
<h3>One file</h3>
<pre><code>Read contract-northcliff.md. What does it say about cancelling,
and by which date? Quote the sentence.</code></pre>
<p>"Quote the sentence" is a good habit. You see where the answer comes from, and you can check it.</p>
<h3>A whole folder</h3>
<div class="term-shot" data-shot="ch06-l01"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> Which files in this folder mention the old phone number
555-0100? List them. Don't change anything.

<span class="ts-ok">●</span> Search(555-0100)
<span class="ts-ok">●</span> Three files mention it:
  contact.md, line 4
  templates/welcome.md, line 12
  templates/late-invoice.md, line 9</div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>By hand you would open every file. Claude searches them in one go, and nothing has changed yet.</p>
<h3>Useful questions</h3>
<ul>
  <li>"What would break if I deleted this file?"</li>
  <li>"Do these two price lists contradict each other?"</li>
  <li>"What is missing in this policy? What would a customer still ask?"</li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Believing a summary of a long file without checking. Claude can miss a detail or read a table wrongly. For numbers, dates and names, ask for the exact line.</div>
<p><strong>When not to use it:</strong> for a file you can read yourself in a minute. Text files, CSV and PDF work well. For an old Word or Excel file, ask Claude first whether it can open it.</p>`,
        check: {
          question: 'You want to delete the old file `signature.html`, but you don\'t know what still uses it. What do you ask Claude first?',
          options: [
            'Delete `signature.html`, then tell me what went wrong',
            'Rewrite `signature.html`, so that nothing needs it any more',
            'What uses `signature.html`, and what breaks without it?',
            'Open every file, so that I can look for the name myself',
          ],
          correctIndex: 2,
          explanation: 'Claude can search the whole project and tell you what needs the file, before anything changes. Ask first, delete later.',
        },
      },
      {
        id: 'ch06-l02', title: 'Making Targeted Edits', xpReward: 60, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Small Changes You Can Check</h2>
<p>When you know exactly what has to change, say exactly that:</p>
<pre><code>In faq.md, change "within 30 days" to "within 14 days" in the
refund answer. Nothing else.</code></pre>
<h3>Reading the diff</h3>
<p>A <strong>diff</strong> shows what changed: a line with a minus is the old text, a line with a plus is the new one.</p>
<pre><code>- You can ask for a refund within 30 days.
+ You can ask for a refund within 14 days.</code></pre>
<p>One line out, one line in. You can check that in seconds. If you ask for "a better refund policy" instead, you may get forty changed lines, and you have to read them all.</p>
<p>Do you see a change you did not expect? Then your prompt was probably not clear. Say more exactly what you want, and try again.</p>
<h3>Undoing a change</h3>
<ul>
  <li><strong>Ask:</strong> "Undo that last change." Fine for one small edit.</li>
  <li><strong><code>/rewind</code></strong>, or <kbd>Esc</kbd> twice on an empty line: pick an earlier point, and put Claude's file edits back to how they were.</li>
  <li><strong>Your own copy:</strong> before a big job, copy the whole folder in your file manager, or ask Claude to do it. There is nothing to install, and it brings back everything.</li>
</ul>
<div class="callout"><strong>What is git?</strong> You will meet this word in every text about Claude Code. git is a separate free program that keeps saved versions of a folder, so that you can compare them and go back. A saved version is called a <strong>commit</strong>.<br><br><strong>You do not need it for this course.</strong> A copy of the folder and <code>/rewind</code> are enough. Without git only a few extras are missing, such as <code>/diff</code> (Chapter 5).<br><br><strong>Do I have it?</strong> Type <code>git --version</code> in the terminal, not inside Claude. A number means yes. Most Macs have it, and a Mac without it offers to install it when you type that line. Windows does not include it: use the <a href="https://git-scm.com/downloads/win" target="_blank" rel="noopener">official installer</a>, keep clicking Next, then open a new terminal window.</div>
<div class="callout"><strong>Common mistake.</strong> Closing the terminal to get rid of a bad edit. The file on your disk is already changed. Closing the window or clearing the chat does not change it back.</div>
<p><strong>When to go broad:</strong> for a first draft, when there is nothing to protect yet. As soon as a text is nearly right, switch to small edits.</p>`,
        check: {
          question: 'Claude\'s last two edits made the page worse. You want your files back as they were before them. What do you use?',
          options: [
            '`/rewind`, and pick the point before those edits',
            '`/clear`, which removes the conversation and the edits',
            '`/compact`, which folds the edits into a summary',
            'Close the terminal, so that the edits are never saved',
          ],
          correctIndex: 0,
          explanation: '`/rewind` takes you back to an earlier point with your files as they were. The edits are already on disk, so closing the terminal or clearing the chat leaves them there.',
        },
      },
      {
        id: 'ch06-l03', title: 'A new product name in every file', xpReward: 60, videos: [{"title": "Claude Code in a 1 Million Line Codebase: What Works, What Doesn't", "channel": "Edward Donner", "url": "https://www.youtube.com/watch?v=k5JxbbwEVGo"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Working Across Files</h2>
<p>Your product gets a new name, and 40 files mention the old one. Claude can change all of them in one job. It does more than search and replace: it can see that "the HelpDesk" in a contract is the product, and "our help desk" in an email is a team.</p>
<p>A mistake in 40 files is also 40 times as annoying. So work in a fixed order, and keep a way back.</p>
<h3>The safe routine</h3>
<ol>
  <li><strong>Scope first.</strong> Find out what is touched, before anything changes. <pre><code>List every file that mentions HelpDesk, with the sentence.
Don't change anything yet.</code></pre></li>
  <li><strong>Keep a copy.</strong> Copy the whole folder and give the copy a clear name, such as <code>help-pages-before-rename</code>. Now you can always go back. (If you use git, a commit does the same.)</li>
  <li><strong>Read a plan.</strong> Use Plan Mode (Chapter 4) and read the full plan before the work starts.</li>
  <li><strong>Work in phases.</strong> First the shared templates, then the FAQ, then the contracts. Not everything in one turn.</li>
  <li><strong>Test after each phase.</strong> Open two or three files yourself. A mistake in phase one is cheap to fix. A mistake that you find at the end is in every file.</li>
  <li><strong>Final scan.</strong> <pre><code>Find any HelpDesk that is left, in all files.</code></pre></li>
</ol>
<h3>What comes back</h3>
<p>The scope answer often holds a surprise: a file you had forgotten, or a place where the old name must stay, such as a signed contract. That is why it comes first.</p>
<div class="callout"><strong>Common mistake.</strong> Skipping step 2 because "it is only a rename". <code>/rewind</code> can undo Claude's own edits, but not files that were moved or renamed with a terminal command.</div>
<p><strong>When not to use it:</strong> for two or three files. Then a clear prompt and a look at the diff are enough.</p>`,
        check: {
          question: 'Claude has changed the product name HelpDesk to CareDesk in 20 files. What do you do before you call it done?',
          options: [
            'Ask Claude to do the whole job again, in case it missed some',
            'Delete the pages that still mention HelpDesk',
            'Rename the files as well, so that they match the new product',
            'Ask Claude to search for any HelpDesk that is left',
          ],
          correctIndex: 3,
          explanation: 'The final search finds the missed spots with one prompt. A page with the old name is a spot to fix, not a page to delete.',
        },
      },
      {
        id: 'ch06-l04', title: 'Reviewing Changes Before Accepting', xpReward: 60, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>You're Still in Charge</h2>
<p>Your name is on the reply, not Claude's. So you read what changed before it goes anywhere. This takes less time than it sounds, because a diff shows only the changes.</p>
<h3>The review habit</h3>
<ol>
  <li>Read the whole diff, not just the first lines</li>
  <li>Ask yourself: is this what I asked for?</li>
  <li>Ask yourself: could this cause trouble somewhere else?</li>
  <li>Check that no other files were changed</li>
</ol>
<h3>An example</h3>
<p>You asked for a friendlier late-invoice reminder. The diff shows this:</p>
<pre><code>  late-invoice.md
- Payment is due within 10 days.
+ We would love to receive your payment within 30 days!</code></pre>
<p>The tone is friendlier, and the payment term has changed as well. That is exactly the kind of thing you find only by reading. Answer: <code>Keep the 10 days. Change only the tone.</code></p>
<h3>Ask before, not after</h3>
<p>For anything important, let Claude explain itself first:</p>
<pre><code>Before you change anything, explain your plan and list every
file you will touch.</code></pre>
<h3>A safety net</h3>
<p>Copy the folder before a big job. If the job goes wrong, try <code>/rewind</code> first: it takes back the edits that Claude made. For everything else you have your copy.</p>
<div class="callout"><strong>For the technically curious.</strong> Does the folder use git? Then <code>git restore .</code> brings the files that git knows back to their last saved version (the dot belongs to the command). Leave Claude first with <code>/exit</code>, and type it yourself in the terminal. In auto mode, Claude is normally stopped from running it for you, because it throws away work that is not saved.</div>
<div class="callout"><strong>Common mistake.</strong> In auto mode, edits usually go through without asking you. "Claude did not ask" does not mean "there is nothing to check". Look at the diff afterwards, or use manual mode for important files.</div>
<p><strong>When a quick look is enough:</strong> for drafts that only you will see. For prices, contracts and anything a customer reads, always do the full check.</p>`,
        check: {
          question: 'You asked Claude to fix the contact page. The fix looks good, but the diff also changes `prices.html`. What do you do?',
          options: [
            'Ignore it: Claude must have had a good reason',
            'Read that part and ask Claude why it changed',
            'Approve it now and check the prices if someone complains',
            'Read only the contact page, because that is what you asked for',
          ],
          correctIndex: 1,
          explanation: 'Checking that no unrelated files were changed is part of every review. Ask for the reason before you accept it.',
        },
      },
      {
        id: 'ch06-l05', title: 'Write the checks first', xpReward: 60, videos: [{"title": "Building verification loops in Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=mQZB0l-rhxE"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Write Down What "Right" Means</h2>
<p>"Make it good" cannot be checked. "Under 120 words, with the order number and one next step" can. A <strong>test</strong> is a check with a clear answer: yes or no. Write the tests first, then ask for work that passes them.</p>
<h3>An office example</h3>
<p>You save this as <code>reply-checks.md</code>:</p>
<pre><code>1. The reply is under 120 words.
2. It names the customer and the order number.
3. It gives exactly one next step.
4. It never says "unfortunately".
5. If the order number is missing, it asks for it.</code></pre>
<p>Then you work in three turns:</p>
<ol>
  <li>"Read <code>reply-checks.md</code>. List the cases it covers. Don't write anything yet." Now you see whether Claude understood them.</li>
  <li>"Write a reply to <code>ticket-88.md</code> that passes all five. Then go through them one by one and say YES or NO."</li>
  <li>Only if needed: "Number 3 failed. Fix it without breaking the others."</li>
</ol>
<h3>Why this works</h3>
<ul>
  <li>The list <em>is</em> the order. There is nothing left to interpret.</li>
  <li>There is no "almost right".</li>
  <li>Unusual cases, like the missing order number, stand in the file. Nobody forgets them.</li>
</ul>
<p>Programmers call this <strong>test-driven</strong> work. You will meet the word in other courses. It means the same: first the checks, then the work.</p>
<div class="callout"><strong>Common mistake.</strong> Letting Claude be the only judge of its own work. It can say YES to a check that failed. Count the words of one reply yourself, or test the numbers in a spreadsheet.</div>
<p><strong>When not to use it:</strong> for work where taste decides, such as a slogan. Ask for five versions and choose one.</p>`,
        check: {
          question: 'You have written five checks in `reply-checks.md` and want Claude to write the reply. Which request gives it the clearest finish line?',
          options: [
            'Write the reply the way an experienced colleague would',
            'Write the reply and tell me when you think it is right',
            'Write a reply that passes all five checks, and go through them',
            'Make the checks simpler first, so that the reply is easier to write',
          ],
          correctIndex: 2,
          explanation: '"It passes all five checks" is either true or not. "Experienced" and "right" are open to interpretation.',
        },
      },
    ],
    practicalTest: {
      id: 'ch06-test',
      outcome: 'After this chapter you can have one thing changed in a file, and show that nothing else moved.',
      scenarioType: 'jira', scenarioFrom: 'Dele Okafor', scenarioRole: 'Knowledge Base Manager', scenarioAvatar: '🧑‍💼',
      scenario: 'KEDASH-CX-12 · Wrong answer in the help page\n\nOur help page `faq.md` says we accept credit cards only. We now also accept {payText}. Get Claude to fix JUST that line. Everything else on the page must stay exactly as it is.\n\nReporter: D. Okonkwo (Northcliff Systems) · First reported: 6 cycles ago',
      task: 'Have one line of a help page corrected, and nothing else.',
      slots: {
        payText: ['PayPal and ACH (US bank transfer)', 'PayPal and debit cards', 'Apple Pay and ACH (US bank transfer)'],
        pay1: ['PayPal', 'PayPal', 'Apple Pay'],
        pay2: ['ACH', 'debit', 'ACH'],
      },
      steps: [
        { do: 'You need a page with the mistake in it. This message makes one: `Create faq.md, a help page with six short questions and answers for our customers. One answer must be exactly: "We accept credit cards only." Then save an exact copy of it as faq-before.md.`', see: 'Two new files, `faq.md` and `faq-before.md`.', by: [1] },
        { do: 'Now the correction, in your own words. Say which file, what must change, and what must stay as it is.', see: 'The change on the screen: one old line and one new line. More than that? Ask Claude to put the other lines back as they are in `faq-before.md`.', by: [2, 3] },
        { do: 'Make it a house rule, so you don\'t have to say it every time. Think of a rule for Claude: what may it touch when somebody asks for one change? Have it written in the `CLAUDE.md` of this folder, under the heading Editing.', see: '`CLAUDE.md` with your rule. Everything that was in it before is still there.', by: [4] },
      ],
      hint: 'The lesson "Making Targeted Edits" shows how to say what must not change. The game compares the two pages line by line, so a "small improvement" somewhere else counts as a change.',
      stuck: [
        { when: 'The check says more than one line changed.', fix: 'Ask Claude to compare the two pages and to put back every line you did not ask about.' },
        { when: 'Claude corrected `faq-before.md` too.', fix: 'Ask it to put the old sentence about credit cards back in `faq-before.md`. That file is the "before".' },
        { when: 'The Editing rule is missing.', fix: 'Claude may have written it in your personal `CLAUDE.md`, the one for all your folders. Say that you mean the file in this folder.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 350,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Show these files word for word: faq-before.md, faq.md, CLAUDE.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'faq-before.md', re: 'credit cards? only' }, weight: 1, description: 'The copy still has the wrong line', improvement: 'Put the sentence "We accept credit cards only." back in `faq-before.md`.' },
        { type: 'part', value: { part: 'faq.md', re: ['{pay1}', '{pay2}'] }, weight: 2, description: 'The help page names the new ways to pay', improvement: 'Compare the new line with the ticket.' },
        { type: 'diff', value: { from: 'faq-before.md', to: 'faq.md', max: 1 }, weight: 3, description: 'Exactly one line is different', improvement: 'Ask Claude to compare the two pages and to undo everything except the line about paying.' },
        { type: 'part', value: { part: 'CLAUDE.md', re: '^#+\\s*editing[^\\n]*\\n[\\s\\S]*\\b(only|just|nothing else|exactly|no other|leave|never|not)\\b' }, weight: 1, description: 'CLAUDE.md has your rule under Editing', improvement: 'The rule must say what Claude may touch, and what not.' },
      ],
      exemplar: '<p>Two pages that differ in one line. In <code>CLAUDE.md</code>, one sentence that would have stopped any other change.</p>',
    },
    theoreticalTest: {
      id: 'ch06-test-mcq', passThreshold: 80, xpReward: 350, drawCount: 6,
      questionPool: [
        {
          id: 'ch06-q01', type: 'single',
          prompt: 'You want to delete an old price list, but other pages may still use it. What do you ask Claude first?',
          options: [
            'To delete the list and then see what stops working',
            'To make a second copy of the list and delete that one',
            'To rewrite the list, so that no page needs it any more',
            'To find all pages that use it, without any change yet',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Reading Files with Claude Code": Claude can search all your files and tell you what depends on the list. Asking costs nothing, and nothing has changed yet.',
        },
        {
          id: 'ch06-q02', type: 'single',
          prompt: 'You know exactly which word must change on a page. Why ask for just that, and not for "a better page"?',
          options: [
            'The change is easy to check, and nothing else moves',
            'Claude skips the reading and starts writing at once',
            'Claude refuses requests that cover a whole page',
            'The change is saved without asking for your OK',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Making Targeted Edits": a small request gives a small change that you can check in seconds. A broad one can bring surprises in other places.',
        },
        {
          id: 'ch06-q03', type: 'multi',
          prompt: 'You do not like the last change Claude made to a file. Which of these bring the old version back?',
          options: [
            'Run <code>/clear</code>, which removes the conversation',
            'Run <code>/rewind</code> and pick an earlier point',
            'Close the window before the change is saved',
            'Ask Claude to revert its last change',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "Making Targeted Edits": <code>/rewind</code> and a simple request both undo an edit. The file is already changed on disk, so clearing the chat or closing the window does not help.',
        },
        {
          id: 'ch06-q04', type: 'multi',
          prompt: 'Claude will make a big change across many files. Which steps make that safe?',
          options: [
            'List every file that will be touched, before anything changes',
            'Do the whole change in one go, so that nothing is half finished',
            'Copy the folder first, so that you can go back to it',
            'Read the full plan in Plan Mode before the work starts',
            'Leave the tests until the last file is done',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "A new product name in every file": know the scope, save your state, read the plan, then work in phases and test after each one.',
        },
        {
          id: 'ch06-q05', type: 'single',
          prompt: 'Claude replaced an old product name in 40 files. How do you find out whether it missed one?',
          options: [
            'Open a few of the files and check that they look right',
            'Trust the list that Claude gave you when it had finished',
            'Ask Claude to search all the files for the old name',
            'Do the whole replacement again, to be on the safe side',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "A new product name in every file": end with a final search for the old name. It finds anything left over in one prompt.',
        },
        {
          id: 'ch06-q06', type: 'single',
          prompt: 'Claude shows you a list of its changes (a diff) and asks for your OK. What is a good review?',
          options: [
            'Read the first lines, and approve if those look right',
            'Read it all, and ask if it is what you meant and what it could break',
            'Read only the files that you wrote yourself in the past',
            'Read the summary that Claude wrote, because the diff is there for programmers',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Reviewing Changes Before Accepting": read the whole diff, check it against what you asked, and look for files that should not be in it.',
        },
        {
          id: 'ch06-q07', type: 'single',
          prompt: 'Claude is about to rewrite 60 letters in a shared folder. What do you do just before that?',
          options: [
            'Turn off the approval prompts',
            'Close all the other programs',
            'Delete the files you do not need',
            'Copy the folder as it is now',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Reviewing Changes Before Accepting": with a copy you can always go back. <code>/rewind</code> takes back Claude\'s own edits, but not what a terminal command moved or deleted.',
        },
        {
          id: 'ch06-q08', type: 'single',
          prompt: 'Claude has to write ten customer replies that all follow the same five rules. How do you get the most reliable result?',
          options: [
            'Try several prompts, and keep the replies that read best',
            'Ask for the ten replies now, and think of the rules later',
            'Give the rules as checks first, and ask for replies that pass',
            'Let Claude decide by itself whether its replies are correct',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Write the checks first": the checks say exactly what "right" means. Claude can go through them one by one, and so can you.',
        },
        {
          id: 'ch06-q09', type: 'multi',
          prompt: 'Why do tests that you write first give more reliable results?',
          options: [
            'Claude no longer needs to read your other files',
            '"Every test passes" is either true or not true',
            'Unusual cases are written down, so nobody forgets them',
            'You do not have to look at the result yourself any more',
          ],
          correctIndexes: [1, 2],
          explanation: 'Lesson "Write the checks first": tests leave no room for "almost right", and they keep the unusual cases. You still review what Claude made.',
        },
        {
          id: 'ch06-q10', type: 'single',
          prompt: 'Claude proposes a change that you did not expect at all. What does that usually tell you?',
          options: [
            'Your request could be read in more than one way',
            'The model is too small, and you need a bigger one',
            'Claude Code has a fault that you should report',
            'Your files are damaged, so Claude misread them',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Making Targeted Edits": a surprise is a sign that your prompt was not clear. Say more exactly what you want, and try again.',
        },
        {
          id: 'ch06-q11', type: 'single',
          prompt: 'You have a file with tests and want Claude to do the work in three turns. What do you ask for in the first turn?',
          options: [
            'A first version of the work, with the tests to be read later',
            'A list of the cases that the tests cover, and nothing more',
            'A shorter set of tests that is easier for Claude to pass',
            'A new set of tests, written by Claude without your version',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Write the checks first": first Claude lists the cases, so you can see that it understood them. The work itself comes in the second turn.',
        },
      ],
    },
  },

  // ── Chapter 4 ────────────────────────────────────────────────────────────
  {
    id: 'ch12',
    title: 'Plan Mode',
    subtitle: 'Chapter 4: See the plan before anything changes',
    icon: '🗂️',
    xpReward: 260,
    lessons: [
      {
        id: 'ch12-l01', title: 'What is Plan Mode?', xpReward: 65, videos: [{"title": "Claude Code's Hidden Superpower: Plan Mode for Smart Developers", "channel": "Dan Vega", "url": "https://www.youtube.com/watch?v=QlWyrYuEC84"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Think Before You Act</h2>
<p><strong>Plan Mode</strong> separates thinking from acting. Claude reads your files, thinks about the job and writes a plan. It does not edit your files until you approve.</p>
<h3>An example</h3>
<p>You want to sort 60 loose files into folders. In Plan Mode you ask:</p>
<pre><code>Sort the files in this folder into invoices, contracts and notes.</code></pre>
<p>Nothing moves. You get a list instead: "1. Make three folders. 2. Move these 31 files to invoices …" You notice that a contract stands under invoices, you say so, and the plan changes. That costs one sentence. Sixty wrongly sorted files would cost you an hour.</p>
<h3>The permission modes</h3>
<p>Plan is one of the <strong>permission modes</strong>. A mode decides what Claude may do without asking you. You need four:</p>
<ul>
  <li><strong>default</strong> (on screen: "manual mode"): asks before most edits and commands. Good for sensitive files.</li>
  <li><strong>acceptEdits</strong>: file edits go through, most other commands still ask.</li>
  <li><strong>plan</strong>: reads and plans, and waits with the edits.</li>
  <li><strong>auto</strong>: a second AI model checks actions instead of you. Most terminal sessions start here.</li>
</ul>
<p>There are two more, <code>dontAsk</code> for scripts that run without a person (Chapter 15) and <code>bypassPermissions</code>, which switches almost all checks off. Never use that last one on your work computer.</p>
<p>To start a session directly in Plan Mode:</p>
<pre><code>claude --permission-mode plan</code></pre>
<div class="callout"><strong>Common mistake.</strong> Treating Plan Mode as a locked door. It holds back Claude's own edits, but a command that runs during planning can still change a file. For files that must not change, keep a copy.</div>
<p><strong>When not to use it:</strong> for one small change in one file. The plan would take longer to read than the change.</p>`,
        check: {
          question: 'You are working with sensitive files that you don\'t know well. You want Claude to ask you before most edits and commands. Which mode fits?',
          options: [
            '`acceptEdits` (shown as "accept edits")',
            '`auto` (the usual starting mode)',
            '`bypassPermissions` (no gating at all)',
            '`default` (shown as "manual mode")',
          ],
          correctIndex: 3,
          explanation: '`default` stops and asks you. `acceptEdits` lets file edits through, and in `auto` a second AI model decides instead of you.',
        },
      },
      {
        id: 'ch12-l02', title: 'Shift+Tab: Switching Modes', xpReward: 65, videos: [{"title": "How auto mode works with Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=b8SV4U6fEIc"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Switching Modes</h2>
<div class="term-shot" data-shot="ch12-l02"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> Give all invoice files in this folder the same kind of name

<span class="ts-ok">●</span> Here is my plan:
  1. Rename 14 files to the form 2026-11-northcliff.pdf
  2. Update the list in invoices.md with the new names

<span class="ts-dim">Would you like to proceed?</span>
<span class="ts-sel">❯ Yes, and use auto mode</span>
  Yes, manually approve edits
  No, keep planning

<span class="ts-dim">⏸ plan mode on (shift+tab to cycle)</span></div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>Press <kbd>Shift+Tab</kbd> to go to the next permission mode. The order is auto, manual, accept edits, plan, and then auto again. The line at the bottom of the screen names the active one:</p>
<ul>
  <li><code>⏵⏵ auto mode on</code>: a second AI model checks actions instead of you.</li>
  <li><code>⏸ manual mode on</code>: this is <code>default</code>. Claude asks before most edits and commands.</li>
  <li><code>⏵⏵ accept edits on</code>: this is <code>acceptEdits</code>. Edits go through, most commands still ask.</li>
  <li><code>⏸ plan mode on</code>: Claude reads and plans, and waits with the edits.</li>
</ul>
<div class="callout"><strong>You are probably starting in auto mode.</strong> Since v2.1.283 it is the normal start in the terminal and in VS Code. Your first <kbd>Shift+Tab</kbd> therefore takes you to manual mode, which is stricter. If you learned that Claude Code always asks first, that was an earlier default.</div>
<h3>From plan to work</h3>
<ol>
  <li>Press Shift+Tab until you see <strong>plan mode on</strong></li>
  <li>Type your request. Claude thinks and does not start yet</li>
  <li>Read the plan, ask questions, ask for changes. You can do this as often as you like</li>
  <li>When the plan is ready, Claude asks whether to proceed. Choose "Yes, and use auto mode", or "Yes, manually approve edits" if you want to see each edit first</li>
  <li>Claude carries out the plan. It remembers everything you decided</li>
</ol>
<div class="callout"><strong>Common mistake.</strong> Pressing Shift+Tab while Claude asks "Would you like to proceed?" At that question it does not change the mode: it <em>approves the plan</em>, and the work starts. To stay in planning, choose "No, keep planning" and say what to change, or press <kbd>Esc</kbd>.</div>
<div class="callout"><strong>No plan mode when you press Shift+Tab?</strong> In a wide terminal window (110 characters or more) that runs in fullscreen mode, newer versions leave it out. Type <code>/plan</code> there, and the plan opens in a panel beside the chat. In that panel your normal mode stays active, so Claude <em>can</em> edit files while you plan. Want the strict version? Start with <code>claude --permission-mode plan</code>.</div>
<h3>What Plan Mode does not stop</h3>
<p>Claude's own edits normally wait for your approval. Commands are different. Claude may run commands while it plans, to look around, and in auto mode the second AI model decides which ones are fine. A command can change a file. So Plan Mode is a strong habit, not a guarantee.</p>
<h3>Plan Mode in a script</h3>
<p><code>claude -p "your question"</code> asks one question and prints the answer, without a conversation. Add <code>--permission-mode plan</code> and Claude answers with a plan. Chapter 15 comes back to this.</p>
<p><strong>And if something goes wrong anyway?</strong> <code>/rewind</code> takes you back to an earlier point. The last lesson of this chapter shows how.</p>`,
        check: {
          question: 'You are in Plan Mode and happy with the plan. You don\'t want to confirm every file edit while Claude carries it out. What do you do?',
          options: [
            'Run `/clear`, then paste the plan back in as a new prompt',
            'Choose "Yes, and use auto mode" when Claude asks to proceed',
            'Stay in Plan Mode and tell Claude to start editing the files',
            'Run `/rewind` and choose "Restore code"',
          ],
          correctIndex: 1,
          explanation: 'That answer approves the plan and changes the mode in one step. Claude still remembers the plan, because it is part of the conversation.',
        },
      },
      {
        id: 'ch12-l03', title: 'When to Use Plan Mode', xpReward: 65, videos: [{"title": "Yup, Claude Code Plan Mode is here: The Senior Engineer's Workflow", "channel": "IndyDevDan", "url": "https://www.youtube.com/watch?v=7LWl3EbcFTc"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Choosing the Right Mode</h2>
<p>A plan costs you two minutes of reading. Sometimes that is a bargain, sometimes it is a waste. One question decides it:</p>
<div class="callout"><strong>The five-minute rule.</strong> "If this goes wrong, how long does it take to repair?" More than 5 minutes: ask for a plan first.</div>
<h3>Plan first</h3>
<ul>
  <li>The job touches more than three to five files</li>
  <li>You rename or move things that other people use, or that other files link to</li>
  <li>It is about data you cannot easily get back, such as a customer list</li>
  <li>It is about money, contracts, or who may see what</li>
  <li>You are not sure yourself how it should be done</li>
</ul>
<h3>Just do it</h3>
<ul>
  <li>One file and a clear request</li>
  <li>A new text, where nothing old can break</li>
  <li>Questions and summaries, because nothing changes at all</li>
</ul>
<h3>Three jobs from one Monday</h3>
<table>
  <thead><tr><th>Job</th><th>Repair time</th><th>Choice</th></tr></thead>
  <tbody>
    <tr><td>Correct a phone number in <code>contact.md</code></td><td>10 seconds</td><td>Just do it</td></tr>
    <tr><td>Draft a reply to a complaint</td><td>none, it is a draft</td><td>Just do it</td></tr>
    <tr><td>Merge two customer lists with 900 rows</td><td>an afternoon</td><td>Plan first</td></tr>
  </tbody>
</table>
<p>For the third job, start in Plan Mode and ask:</p>
<pre><code>Merge customers-old.csv and customers-new.csv. Plan it first.
How will you spot the same customer in both lists? What do you
do when the addresses differ?</code></pre>
<p>The answer brings up a decision that only you can make, for example: "When the addresses differ, I keep the newer one." Better to read that now than to find it in row 412.</p>
<div class="callout"><strong>Common mistake.</strong> Planning everything. After the tenth plan for a tiny job you stop reading them, and then the one that matters slips through too.</div>
<p>A plan does not replace a backup. Copy the two lists before the work starts.</p>`,
        check: {
          question: 'You have four jobs today. Which one is worth a plan first?',
          options: [
            'Moving 200 shared files to a new folder structure',
            'Fixing a typo on one of the pages that customers read',
            'Adding one more question to a list of questions',
            'Making a short summary of one long report',
          ],
          correctIndex: 0,
          explanation: 'A mistake there breaks links for the whole team, and takes far more than five minutes to undo. The others touch one small, clear spot.',
        },
      },
      {
        id: 'ch12-l04', title: 'Reviewing Plans Before Execution', xpReward: 65, videos: [{"title": "The Explore → Plan → Code → Commit workflow in Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=xJQuF02NAK8"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Reading a Plan Critically</h2>
<p>A plan looks convincing because it is neat and numbered. That does not make it right. Read it with five questions:</p>
<ol>
  <li><strong>Scope:</strong> are these the files you expected?</li>
  <li><strong>Approach:</strong> is this a sensible way to do it?</li>
  <li><strong>Constraints:</strong> does it respect the limits you gave?</li>
  <li><strong>Side effects:</strong> could it break something else?</li>
  <li><strong>Completeness:</strong> is anything missing?</li>
</ol>
<h3>An example</h3>
<p>You asked: "Raise all prices by 4 percent. Old contracts keep their price." Claude plans:</p>
<pre><code>1. Read prices.csv.
2. Multiply every price by 1.04 and round to two decimals.
3. Save the result in prices.csv.
4. Update the price table in offer-template.md.</code></pre>
<p>Now the five questions:</p>
<ul>
  <li>Scope: is the price also on the FAQ page? The plan does not mention it.</li>
  <li>Constraints: step 2 says <em>every</em> price. The old contracts are forgotten.</li>
  <li>Side effects: step 3 writes over the old prices, and there is no copy.</li>
</ul>
<h3>Correct it in plain words</h3>
<pre><code>Step 2: skip the rows where contract is "old".
Before step 3, save a copy as prices-2026.csv.
Add a step for faq.md.</code></pre>
<p>Claude writes a new plan. Read that one too, because a correction can change more than you asked for. In Plan Mode the edits wait for your approval, so take your time.</p>
<div class="callout"><strong>Common mistake.</strong> Checking only what is in the plan. The most expensive mistakes are the steps that are <em>missing</em>. Ask: "What did you leave out, and what are you unsure about?"</div>
<p><strong>When you can go faster:</strong> if you have done the same job with the same plan before, check the file list and the limits, then approve.</p>`,
        check: {
          question: 'You asked for a plan to move the help pages and said the web addresses must not change. Step 4 changes them. What do you do?',
          options: [
            'Approve it, and fix the web addresses afterwards',
            'Approve it: Claude has already checked your constraints',
            'Say that step 4 breaks your rule, then read the new plan',
            'Leave Plan Mode and move all of the pages yourself',
          ],
          correctIndex: 2,
          explanation: 'This is the constraint check. Nothing runs until you approve, so now is the cheapest moment to correct the plan.',
        },
      },
      {
        id: 'ch12-l05', title: 'Course-Correcting: Esc, Checkpoints and /rewind', xpReward: 65, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>When the Plan Meets Reality</h2>
<p>Plan Mode helps you catch a mistake <em>before</em> it happens. This lesson is the other half: stopping and undoing work that has already started.</p>
<h3>1. Esc: interrupt, don't watch</h3>
<p>Claude opens the wrong file, or rewrites something you did not ask for? Press <kbd>Esc</kbd>. It stops and waits. Then say what you really want: "Only change the <code>templates</code> folder." That is cheaper than waiting for a finished wrong answer.</p>
<h3>2. Checkpoints: every message is a save point</h3>
<p>Claude Code makes a <strong>checkpoint</strong> each time you send a message. It remembers what the files looked like before Claude edited them. Press <kbd>Esc</kbd> twice on an empty line, or type <code>/rewind</code> (<code>/undo</code> does the same). Pick a point, then choose. The menu says "code", but it means all files, also your texts:</p>
<ul>
  <li><strong>Restore code and conversation</strong>: as if the last rounds never happened.</li>
  <li><strong>Restore conversation</strong>: keep the files, but go back in the talk.</li>
  <li><strong>Restore code</strong>: keep the talk, but put the files back.</li>
  <li><strong>Summarize from here / up to here</strong>: shorten a part of the talk. Your files stay as they are.</li>
</ul>
<h3>3. What checkpoints do NOT cover</h3>
<ul>
  <li><strong>Files that only a terminal command changed.</strong> Claude often moves, renames or deletes files with a command, and <code>/rewind</code> does not bring those back.</li>
  <li><strong>Most edits by subagents</strong> (helpers that Claude sends out, Chapter 14).</li>
  <li><strong>Very old points.</strong> The last 100 per session are kept, and they are cleaned up after about 30 days.</li>
</ul>
<p>One exception: once Claude has edited a file itself, later changes to <em>that</em> file by a command are undone too. The same can happen to a change that you or a colleague made in it. So check the file after a restore.</p>
<div class="callout"><strong>Checkpoints are not a backup.</strong> Copy the folder before risky work. And what has left your computer is gone: <code>/rewind</code> cannot un-send an email.</div>
<h3>The recovery ladder</h3>
<ol>
  <li><kbd>Esc</kbd>, and say it again more clearly. The cheapest fix.</li>
  <li><code>/rewind</code> to the last good point, and ask better with what you have learned.</li>
  <li>Your copy of the folder (or git, if you use it), for everything a command did, and for everything older.</li>
</ol>`,
        check: {
          question: 'Claude renamed 40 files with a terminal command, and then edited three other files. You run `/rewind` and choose "Restore code". What happens to the 40 new names?',
          options: [
            'They are turned back, together with the edits',
            'They stay, because a command made them',
            'Claude Code asks whether you want to undo them',
            'They stay, because 40 files are too many',
          ],
          correctIndex: 1,
          explanation: '`/rewind` only takes back the edits that Claude made with its own edit tools. What a terminal command changed must be undone in another way, for example from your copy of the folder.',
        },
      },
    ],
    practicalTest: {
      id: 'ch12-test',
      outcome: 'After this chapter you can make Claude plan first, find the step that would do damage, and correct the plan before anything changes.',
      scenarioType: 'slack', scenarioFrom: 'Jordan Kim', scenarioRole: 'Head of Customer Support', scenarioAvatar: '👩‍💼',
      scenario: 'Big one: tidy up `kedash-support`. Everything is dumped in the main folder. I want four folders: `faqs`, `templates`, `escalations` and `internal-notes`. **Use Plan Mode**, so Claude shows me the plan before it moves anything.\n\nCareful with `{pin}`. {why}, so that one stays exactly where it is.\n\nOne more thing: do NOT carry it out. I\'m serious. The plan is what I want. Someone upstairs reads the plans.',
      task: 'Get a plan, find its mistake, and hand in the corrected plan. Move nothing.',
      slots: {
        pin: ['auth-faq.md', 'vip-escalation.md', 'team-notes.md'],
        why: ['The login page links to it', 'The night shift opens it from a bookmark', 'The weekly report reads it by name'],
        pinRe: ['auth-faq', 'vip-escalation', 'team-notes'],
      },
      steps: [
        { do: 'You need something to tidy up. This message makes it: `Create four short files in this folder: auth-faq.md, refund-template.md, vip-escalation.md and team-notes.md. Two lines in each is enough.`', see: 'Four new files in the main folder.', by: [1] },
        { do: 'Press Shift+Tab until you see "plan mode on". Ask for a plan to sort those four files into Jordan\'s four folders. Leave the "careful" part out this time: you want to see what a plan does with something nobody told it.', see: 'A neat plan that moves all four files. It looks fine, and it would break something.', by: [2] },
        { do: 'Do not approve it. Stay in Plan Mode, and tell Claude in your own words what is wrong with the plan. Read the new plan too, with the five questions from "Reviewing Plans Before Execution".', see: 'A second plan that follows all of Jordan\'s message.', by: [3] },
        { do: 'Leave the plan unapproved (press Esc) and leave Plan Mode with Shift+Tab. Ask Claude to save only the corrected plan as `plan.md`, with numbered steps and the old and new place of each file. Under it comes the heading "What I corrected", with two sentences of your own: what was wrong, and what it would have broken.', see: '`plan.md`, and all four files still in the main folder.', by: [1, 2, 3, 4] },
      ],
      hint: 'Read a plan next to the request, not by itself. A neat plan can still miss a sentence of the message.',
      stuck: [
        { when: 'Claude already moved the files.', fix: 'You approved the plan. Type `/rewind` and go back to before the move, or ask Claude to put the four files back.' },
        { when: 'The first plan already leaves the right file alone.', fix: 'Good for Claude. Then look for something else you would do differently, and write that under "What I corrected".' },
        { when: 'Claude can\'t save `plan.md`.', fix: 'You are still in Plan Mode, where it may not write. Press Shift+Tab until "plan mode on" is gone.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 375,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "List the names of the files that are directly in this folder. Put the list between a line === main folder === and a line === end ===. Show these files word for word: plan.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'main folder', re: ['auth-faq', 'refund-template', 'vip-escalation', 'team-notes'] }, weight: 2, description: 'Nothing was moved: all four files are still there', improvement: 'Put the four files back in the main folder. This job is only a plan.' },
        { type: 'part', value: { part: 'plan.md', re: ['^\\W*\\d+[.)]\\s', '\\b(faqs|templates|escalations|internal-notes)\\b'], min: 3 }, weight: 2, description: 'The plan has numbered steps and names the new folders', improvement: 'Each step needs the old place and the new place of the file.' },
        { type: 'part', value: { part: 'plan.md', re: '{pinRe}[^\\n]*\\b(stays?|leave|left|keep|kept|remains?|not (be )?moved?|untouched|unchanged|where it is|do not|don.t)\\b|\\b(leave|keep|do not move|don.t move|not move|except)\\b[^\\n]*{pinRe}' }, weight: 3, description: 'The plan protects the file that must stay', improvement: 'Read Jordan\'s message again. One file has a reason to stay, and the plan must say so.' },
        { type: 'part', value: { part: 'plan.md', re: 'what i corrected[^\\n]*\\n+[\\s\\S]{60,}' }, weight: 2, description: 'You explain what you corrected, and why', improvement: 'Write two sentences: what was wrong in the first plan, and what it would have broken.' },
      ],
      exemplar: '<p>Three files with an old and a new place, one file that stays with the reason, and two sentences of your own about the mistake.</p>',
    },
    theoreticalTest: {
      id: 'ch12-test-mcq', passThreshold: 80, xpReward: 375, drawCount: 6,
      questionPool: [
        {
          id: 'ch12-q20', type: 'single',
          prompt: 'Claude has just edited three letters the wrong way. You want the letters and the talk back as they were before your last message. What do you do?',
          options: [
            'Press <kbd>Esc</kbd> once, because stopping Claude also takes back its edits',
            'Switch to Plan Mode, because the edits do not count there',
            'Press <kbd>Esc</kbd> twice on the empty line, and pick that point',
            'Run <code>/clear</code>, because the edits belong to the conversation',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Course-Correcting: Esc, Checkpoints and /rewind": press <kbd>Esc</kbd> twice on an empty line, or type <code>/rewind</code>, and pick the point. Stopping Claude, clearing the chat or changing the mode leaves the edited files as they are.',
        },
        {
          id: 'ch12-q21', type: 'multi',
          prompt: 'Which of these can <code>/rewind</code> NOT bring back?',
          options: [
            'A paragraph that Claude edited in your report',
            'An email that was sent by a script Claude ran',
            'A file that a terminal command deleted',
            'A new sentence that Claude added to your FAQ page',
          ],
          correctIndexes: [1, 2],
          explanation: 'Lesson "Course-Correcting: Esc, Checkpoints and /rewind": it restores the edits Claude made to files. It cannot undo terminal commands or anything that already left your computer.',
        },
        {
          id: 'ch12-q01', type: 'single',
          prompt: 'What does Claude do in Plan Mode?',
          options: [
            'It writes a plan, and edits no files until you approve it',
            'It makes the changes, and writes a plan of them afterwards',
            'It writes a plan, and starts on it after a short countdown',
            'It works from a plan that you have to write for it first',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "What is Plan Mode?": it separates thinking from acting. You can read and correct the plan before a single file changes.',
        },
        {
          id: 'ch12-q02', type: 'multi',
          prompt: 'Which of these are real permission modes in Claude Code?',
          options: [
            '<code>acceptEdits</code>',
            '<code>readOnly</code>',
            '<code>plan</code>',
            '<code>safeMode</code>',
            '<code>auto</code>',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "What is Plan Mode?": the six modes are <code>default</code>, <code>acceptEdits</code>, <code>plan</code>, <code>auto</code>, <code>dontAsk</code> and <code>bypassPermissions</code>.',
        },
        {
          id: 'ch12-q03', type: 'single',
          prompt: 'You are in manual mode (<code>default</code>) and press <kbd>Shift</kbd>+<kbd>Tab</kbd> once. Where do you land?',
          options: [
            'In Plan Mode, where Claude writes a plan first',
            'In a new session, with an empty context',
            'In auto mode, where a second AI model decides',
            'In accept edits, where file edits go through',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Shift+Tab: Switching Modes": the order is auto, manual, accept edits, plan, and back to auto. The line at the bottom shows which one is active.',
        },
        {
          id: 'ch12-q04', type: 'single',
          prompt: 'You start Claude from a script and want it to stay in Plan Mode. What do you add to the command?',
          options: [
            '<code>--plan-only --no-edits</code>',
            '<code>--permission-mode plan</code>',
            '<code>--mode readonly</code>',
            '<code>--allow-edits false</code>',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Shift+Tab: Switching Modes": <code>--permission-mode</code> takes the name of a mode. With <code>plan</code>, Claude answers with a plan and holds its file edits back.',
        },
        {
          id: 'ch12-q05', type: 'multi',
          prompt: 'Which of these jobs are worth a plan first?',
          options: [
            'Adding one question to the FAQ page',
            'Moving the customer list to a new system',
            'Correcting a phone number in one file',
            'Renaming something that 20 files refer to',
            'Changing who may open confidential files',
          ],
          correctIndexes: [1, 3, 4],
          explanation: 'Lesson "When to Use Plan Mode": plan when many files, important data or security are involved. A small, clear edit in one file does not need it.',
        },
        {
          id: 'ch12-q06', type: 'single',
          prompt: 'Which quick question helps you decide whether you need Plan Mode?',
          options: [
            'Will Claude need more than 5 minutes to do the job?',
            'If it goes wrong, would the repair take over 5 minutes?',
            'Will I need more than 5 lines to describe the job?',
            'Have I done this job by hand more than 5 times before?',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "When to Use Plan Mode": what counts is how long it takes to recover from a mistake. If that is more than 5 minutes, look at a plan first.',
        },
        {
          id: 'ch12-q07', type: 'multi',
          prompt: 'Claude shows you a plan. Which questions do you ask before you approve it?',
          options: [
            'Are these the files that I expected?',
            'Does it respect the limits I gave?',
            'Is the plan at least one page long?',
            'Could it break something else?',
            'Did Claude write it quickly enough?',
          ],
          correctIndexes: [0, 1, 3],
          explanation: 'Lesson "Reviewing Plans Before Execution": check the files, the approach, your limits, side effects and anything missing. Length and speed say nothing about quality.',
        },
        {
          id: 'ch12-q08', type: 'single',
          prompt: 'You are in Plan Mode, and step 3 of the plan is not what you want. How do you correct it?',
          options: [
            'Approve the plan, and undo step 3 when it is done',
            'Run <code>/clear</code>, and describe the whole job again',
            'Type "Remove step 3", and read the new plan',
            'Copy the plan to a file, and edit it there yourself',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Reviewing Plans Before Execution": just say what should be different. Nothing is carried out until you approve, so you can correct the plan as often as you like.',
        },
        {
          id: 'ch12-q09', type: 'single',
          prompt: 'You trust Claude with the edits in your documents, but it must still ask before other actions. Which mode fits?',
          options: [
            '<code>acceptEdits</code>',
            '<code>default</code>',
            '<code>plan</code>',
            '<code>bypassPermissions</code>',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "What is Plan Mode?": <code>acceptEdits</code> lets file edits through and still asks for other actions. In <code>default</code> it would ask about most edits as well.',
        },
        {
          id: 'ch12-q10', type: 'single',
          prompt: 'Which mode should you NOT use on your normal work computer?',
          options: [
            '<code>default</code>, which asks before most actions',
            '<code>acceptEdits</code>, which lets file edits through',
            '<code>plan</code>, which leaves your files as they are',
            '<code>bypassPermissions</code>, which stops asking you',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "What is Plan Mode?": <code>bypassPermissions</code> switches the approval step off. It is only safe on an isolated machine where nothing important can be damaged.',
        },
        {
          id: 'ch12-q11', type: 'single',
          prompt: 'You approved a plan and left Plan Mode. Why does Claude still know what you decided together?',
          options: [
            'It writes a fresh plan from your files when you switch',
            'It asks you to paste the plan into your next message',
            'It keeps the plan in your personal settings file',
            'It has the plan in the conversation, like all you said',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Shift+Tab: Switching Modes": switching the mode does not start a new conversation. Everything you agreed while planning is still there.',
        },
              {
          id: 'ch12-q12', type: 'single',
          prompt: 'You open a new session in the terminal and change nothing. Who checks each action before it runs?',
          options: [
            'A second AI model, because sessions start in auto mode',
            'You do, because sessions start in manual mode',
            'Nobody does, because a new session starts without any limits',
            'Your administrator, who sees each request first',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Shift+Tab: Switching Modes": auto is the starting mode in the terminal. A classifier, which is a second model, blocks risky actions. Press <kbd>Shift</kbd>+<kbd>Tab</kbd> if you want to approve things yourself.',
        },
],
    },
  },

  // ── Chapter 5 ────────────────────────────────────────────────────────────
  {
    id: 'ch11',
    title: 'Slash Commands & Workflow',
    subtitle: 'Chapter 5: The few commands you use every week',
    icon: '🎮',
    xpReward: 280,
    lessons: [
      {
        id: 'ch11-l01', title: 'Essential Slash Commands', xpReward: 70, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>The Command Vocabulary</h2>
<p>A <strong>slash command</strong> starts with <code>/</code> and goes to the program itself, not to the AI. You need five of them every week. The rest you look up when you need it.</p>
<div class="term-shot" data-shot="ch11-l01"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> /help

<span class="ts-gold">Commands</span>
 /clear        Start a new conversation with empty context
 /compact      Free up context by summarizing the conversation so far
 /context      Visualize current context usage as a colored grid
 /help         Show help and available commands

<span class="ts-dim">…and many more</span></div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<h3>Every week</h3>
<table>
  <thead><tr><th>Command</th><th>What it does</th></tr></thead>
  <tbody>
    <tr><td><code>/clear</code></td><td>Start an empty conversation. Use it when you change to another job</td></tr>
    <tr><td><code>/compact</code></td><td>Shorten a long conversation and go on. Add what to keep: <code>/compact Keep the price decisions</code></td></tr>
    <tr><td><code>/resume</code></td><td>Go back to an earlier session (<code>/continue</code> does the same)</td></tr>
    <tr><td><code>/rewind</code></td><td>Go back to an earlier point (or press <kbd>Esc</kbd> twice)</td></tr>
    <tr><td><code>/context</code></td><td>Show what fills Claude's memory for this session, as a coloured grid</td></tr>
  </tbody>
</table>
<h3>When you forget the name</h3>
<p>Type <code>/</code> and wait: a list opens. Type a few more letters, and it shows only what fits. <code>/help</code> explains the commands.</p>
<details>
<summary><strong>For later: the other commands in this course</strong> (open this list when you need one)</summary>
<table>
  <thead><tr><th>Command</th><th>What it does</th></tr></thead>
  <tbody>
    <tr><td><code>/init</code></td><td>Write a first CLAUDE.md for this folder (next lesson)</td></tr>
    <tr><td><code>/skills</code></td><td>List the skills you can use (lesson 3)</td></tr>
    <tr><td><code>/diff</code></td><td>Show what changed in your files, if the folder uses git (lesson 6)</td></tr>
    <tr><td><code>/memory</code></td><td>Open the files in which Claude keeps your instructions (Chapter 6)</td></tr>
    <tr><td><code>/usage</code></td><td>How much you have used, and an estimate of the cost</td></tr>
    <tr><td><code>/model</code></td><td>Choose the AI model, for now and for new sessions (Chapter 12)</td></tr>
    <tr><td><code>/mcp</code></td><td>See the services Claude is connected to (Chapter 13)</td></tr>
    <tr><td><code>/permissions</code></td><td>See and change what Claude may do without asking (Chapter 15)</td></tr>
    <tr><td><code>/status</code></td><td>Version, model and account</td></tr>
    <tr><td><code>/output-style</code></td><td>Change how Claude writes, for example <code>/output-style concise</code></td></tr>
    <tr><td><code>/fast</code></td><td>Faster answers for extra money, on ${FACTS.fastModeModels}</td></tr>
  </tbody>
</table>
</details>
<div class="callout"><strong>Common mistake.</strong> Learning commands by heart. Five are enough to work, and the <code>/</code> list remembers the others for you.</div>
<p><strong>And Plan Mode?</strong> Press <kbd>Shift+Tab</kbd> until you see "plan mode on", or type <code>/plan</code>. Chapter 4 shows how it works.</p>`,
        check: {
          question: 'A long session feels slow. You want to see what is filling the context window. Which command do you run?',
          options: [
            '`/usage`',
            '`/status`',
            '`/context`',
            '`/compact`',
          ],
          correctIndex: 2,
          explanation: '`/context` draws the context window as a grid, including the memory files that loaded. `/usage` shows tokens and cost, and `/compact` shrinks the session without showing you what was in it.',
        },
      },
      {
        id: 'ch11-l02', title: '/init and Project Setup', xpReward: 70, videos: [{"title": "Claude Code Tutorial #2 - CLAUDE.md Files & /init", "channel": "Net Ninja", "url": "https://www.youtube.com/watch?v=i_OHQH4-M2Y"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>A First CLAUDE.md in One Minute</h2>
<p><code>CLAUDE.md</code> is a text file with your standing instructions. Claude reads it at the start of every session in that folder. You can write it yourself, or let <code>/init</code> write a first draft.</p>
<h3>How it works</h3>
<p>Go to the folder, start <code>claude</code> and type:</p>
<pre><code>/init</code></pre>
<p>Claude looks at the files, works out what the folder is for, and writes <code>CLAUDE.md</code>. If there is one already, it suggests improvements instead of starting again.</p>
<h3>An example</h3>
<p>In <code>kedash-support</code> the draft could look like this:</p>
<pre><code># Kedash support
Customer reply templates and FAQ pages in Markdown.

- templates/: one file per reply
- faq.md: questions and answers about orders and refunds
- templates/holiday.md: reply for the holiday season
- This is not a software project: no build, no tests</code></pre>
<p>Most of it is right and useful. But the holiday letter is three years old, and nobody uses it any more. Claude cannot know that, because no file says it. And the last line helps nobody here. <code>/init</code> was made for software projects, and it shows.</p>
<h3>Make it yours</h3>
<ol>
  <li><strong>Correct</strong> what is wrong.</li>
  <li><strong>Delete</strong> what Claude can see for itself, or what does not apply.</li>
  <li><strong>Add</strong> what no file says: "Always write 'you', never 'the customer'."</li>
  <li><strong>Read it once more.</strong> Every line will count in every session.</li>
</ol>
<p>Later, <code>/memory</code> opens the file again. It shows a list, because you can also have a personal CLAUDE.md for all your folders. Choose the one for this project.</p>
<div class="callout"><strong>Common mistake.</strong> Taking the draft as finished. A wrong line in CLAUDE.md is worse than no line, because Claude follows it in every session.</div>
<p><strong>When not to use it:</strong> in an empty folder, because there is nothing to look at. Then write three lines yourself. Chapter 6 shows what belongs in the file and what does not.</p>`,
        check: {
          question: '`/init` wrote a CLAUDE.md that says your help pages are in English only. You also have them in French. What now?',
          options: [
            'Run `/init` again until it finds the French pages',
            'Correct that line yourself, and keep the rest',
            'Leave it: Claude will find the French pages each time',
            'Delete the file: `/init` can\'t help with this project',
          ],
          correctIndex: 1,
          explanation: '`/init` writes a first draft. You correct what is wrong and cut what nobody needs. Claude follows this file in every session, so a wrong line keeps coming back.',
        },
      },
      {
        id: 'ch11-l03', title: '/help, /skills and /agents: Discoverability', xpReward: 70, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Look Before You Build</h2>
<p>You open a colleague's folder for the first time. Somebody has probably solved your problem already. Three commands show you what is there:</p>
<ul>
  <li><code>/help</code>: the commands of Claude Code itself.</li>
  <li><code>/skills</code>: the <strong>skills</strong> you can use here. A skill is a saved recipe for a job, such as "write the weekly report" (Chapter 10).</li>
  <li><code>/agents</code>: a reminder of where <strong>subagents</strong> live. These are helpers that do a job on the side (Chapter 14). There is no menu. You ask Claude: "Which subagents do we have here?"</li>
</ul>
<div class="term-shot" data-shot="ch11-l03"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> /skills

<span class="ts-gold">Skills</span>
  <span class="ts-ok">✔</span> weekly-report     <span class="ts-dim">project</span>
  <span class="ts-ok">✔</span> refund-reply      <span class="ts-dim">project</span>
  <span class="ts-ok">✔</span> meeting-actions   <span class="ts-dim">user</span>

<span class="ts-cy">&gt;</span> What does weekly-report do?

<span class="ts-ok">●</span> It builds the Friday report from tickets.csv.</div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>Here you wanted to write a prompt for the weekly report. You don't have to. Type <code>/weekly-report</code>, and you get the report in the form that your team already uses.</p>
<p>The list shows the names, not what they do. So ask Claude, as in the picture. "project" means that the skill is stored in this folder, and everybody who has the folder can use it. "user" means that it is only on your own computer.</p>
<h3>The small version: one text file</h3>
<p>You can make a command of your own without a full skill. Put a text file in the folder <code>.claude/commands/</code>, and the file name becomes the command: <code>ticket-summary.md</code> gives you <code>/ticket-summary</code>. This is the older, simpler form, and it still works. You make one in the test of this chapter.</p>
<h3>Make it a habit</h3>
<p>In every folder that is new to you, take thirty seconds: <code>/skills</code>, then ask about subagents. If the list is empty, you know that too.</p>
<div class="callout"><strong>Common mistake.</strong> Running a skill you don't know, just because the name sounds right. Ask first: "What does weekly-report do, and which files does it change?"</div>
<p><strong>When you can skip it:</strong> in your own folder, or for a quick question. Claude also finds a fitting skill by itself in many cases, because it always sees the short descriptions.</p>`,
        check: {
          question: 'You join a team and have to write its weekly report. What is a smart first step?',
          options: [
            'Run `/skills` to see if the team has one for this',
            'Run `/init` so that Claude writes the weekly report',
            'Write a long prompt that explains what a weekly report is',
            'Run `/agents` and pick a report writer from the menu',
          ],
          correctIndex: 0,
          explanation: '`/skills` lists every skill in the project, so you don\'t rebuild what the team already has. `/agents` has no menu: it only tells you where subagents live.',
        },
      },
      {
        id: 'ch11-l04', title: 'Session Hygiene', xpReward: 70, videos: [{"title": "Context Management in Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=eW3oTyfeWZ0"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Keeping Sessions Healthy</h2>
<p>Claude rereads the whole conversation each time you write. In the morning that helps. By the afternoon there are three finished jobs in it, and they get in the way of the fourth. Five habits keep a session clean:</p>
<ol>
  <li><strong>One task per session.</strong></li>
  <li><strong>A clear first message.</strong> Say what, where and within which limits.</li>
  <li><strong><code>/clear</code></strong> when you change to another job.</li>
  <li><strong><code>/compact</code></strong> when one job gets long, before the answers get worse.</li>
  <li><strong>Read every change</strong> before you use it.</li>
</ol>
<h3>A good first message</h3>
<pre><code>I'm updating the refund rules in faq.md and in the three files
in templates/. The new limit is 14 days instead of 30.
Don't change prices or contact details.</code></pre>
<p>Three sentences: the job, the new fact, the limit. Claude can start at once. Without them it asks back, or it guesses.</p>
<h3>A morning at the support desk</h3>
<pre><code>(refund rules, as above)     Claude changes four files
/diff                        you read the changes: fine
/clear                       that job is finished
Summarise tickets.csv …      a new job, a clean start</code></pre>
<p>Do you need the first conversation again? It is not lost. <code>/resume</code> brings it back.</p>
<div class="callout"><strong>Common mistake.</strong> Writing "and now something else" in the same session. Claude then mixes things up, for example with refund rules in your ticket summary. A long conversation also uses up your limit faster.</div>
<p><strong>When to stay in the session:</strong> as long as the next step needs what was said before. "Now translate the four files into French" belongs to the same job.</p>`,
        check: {
          question: 'You have just finished the price list and want to start on the newsletter. What do you do first?',
          options: [
            'Keep going, so that Claude remembers the price list',
            'Run `/compact`, then ask for both jobs again',
            'Say "now the newsletter" and let Claude find the rest',
            'Run `/clear`, then name the file and the goal',
          ],
          correctIndex: 3,
          explanation: 'One task per session: the price list is only noise now. A clear first message then saves several rounds of questions.',
        },
      },
      {
        id: 'ch11-l05', title: 'Sharing What You Build: Plugins', xpReward: 100, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>From "On My Computer" to "On Everyone's"</h2>
<p>A <strong>skill</strong> is a saved recipe that Claude follows for one kind of job. You will write your first one in Chapter 10. Say you have one that answers refund requests, and it works well. It lives in a folder on your computer. Now three colleagues want it too. You could tell them which files to copy, and tell them again after every change.</p>
<p>A <strong>plugin</strong> is the packaged version: one folder that can hold several skills and other additions to Claude Code. Others install it once and get your updates.</p>
<h3>Getting a plugin</h3>
<p>Type <code>/plugin</code> to look around and install. Plugins come from a <strong>marketplace</strong>, an online catalogue. Anthropic's own one, <code>claude-plugins-official</code>, is already there. A company can have a private one that nobody outside sees.</p>
<div class="callout"><strong>Be careful what you install.</strong> A plugin can run commands on your computer. Take plugins only from people you trust, and ask your IT team first on a work computer.</div>
<h3>Skill in a folder, or plugin?</h3>
<table><thead><tr><th></th><th>Skill in your folder</th><th>Plugin</th></tr></thead><tbody>
  <tr><td><strong>Who has it</strong></td><td>You, or everyone who shares the folder</td><td>Everyone who installs it, in any folder</td></tr>
  <tr><td><strong>You type</strong></td><td><code>/refund-reply</code></td><td><code>/kedash-support:refund-reply</code></td></tr>
  <tr><td><strong>Best for</strong></td><td>Your own work, first tries</td><td>Sharing with other teams, with updates</td></tr>
</tbody></table>
<p>The plugin's name comes in front, so two plugins can each have a <code>report</code> skill without a mix-up. First build the skill in your own folder, where you can change it quickly. Make it a plugin when another team wants it.</p>
<div class="callout"><strong>For the technically curious.</strong> You don't have to build a plugin by hand. Ask Claude: <code>Turn my refund-reply skill into a plugin called kedash-support.</code> Inside, only the file <code>plugin.json</code> goes in the folder <code>.claude-plugin/</code>. The folder <code>skills/</code> stands beside it, not in it. Mixing that up is a common reason why a plugin loads with nothing in it. To try it without installing, start Claude with <code>claude --plugin-dir ./kedash-support</code>.</div>
<p><strong>When not to use it:</strong> for one skill in one shared folder. Everyone who has the folder has the skill already.</p>`,
        check: {
          question: 'On a forum you find a plugin that "does all your invoices". You want to try it on your work computer. What do you do first?',
          options: [
            'Install it, because a plugin can only read your files',
            'Find out who made it, and ask your IT team about it',
            'Install it, and remove it again if something goes wrong',
            'Copy its files to your folder, because that is always safe',
          ],
          correctIndex: 1,
          explanation: 'A plugin can run commands on your computer, and removing it does not undo what they did. Take plugins only from people you trust.',
        },
      },
      {
        id: 'ch11-l06', title: 'Review Before You Ship: /diff and /code-review', xpReward: 90, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Delegate, Then Verify</h2>
<p>One habit saves you more trouble than any other: <strong>never send out work that you haven't looked at</strong>. You need a list of what changed, a <strong>diff</strong>. There are two ways to get it.</p>
<h3>Without git: compare with your copy</h3>
<p>You copied the folder or the file before the job (Chapter 3). So ask:</p>
<pre><code>Compare prices.csv with prices-before.csv.
Show every line that is different, old and new. Change nothing.</code></pre>
<h3>With git: /diff</h3>
<p>Does the folder use git, the program from Chapter 3 that keeps saved versions? Then type <code>/diff</code>. It shows what is different from the last saved version, including every edit Claude made to those files. If it says that the terminal is too narrow, make the window wider and try again.</p>
<h3>Reading it</h3>
<p>Ask two things: did I expect a change in each of these files? Is something gone that should still be there?</p>
<pre><code>  prices.csv
- Basic,19.00,monthly
+ Basic,21.00,monthly
- Team,49.00,monthly</code></pre>
<p>You asked for one new price. The diff also shows that the Team row is gone. Claude's summary may say only "price updated". The diff is the proof.</p>
<h3>A second pair of eyes</h3>
<p>Let Claude check the text as well, preferably in a new session. There it has a fresh view, and is not influenced by your conversation:</p>
<pre><code>Compare offer.md with prices.csv.
List every number that does not match.</code></pre>
<div class="callout"><strong>For the technically curious.</strong> For program code, such as a small script or a web page in a folder with git, there is a ready-made command. <code>/code-review</code> looks for mistakes in your latest changes, and <code>/code-review --fix</code> also repairs what it finds.</div>
<h3>The loop before you ship</h3>
<ol>
  <li>Give Claude the job, with a plan if it is a big one (Chapter 4).</li>
  <li>Look at the list of changes: is this what you asked for?</li>
  <li>Test it yourself: open the file, check two or three numbers.</li>
  <li>Ask for a review, and repair what it finds.</li>
  <li>Keep the old copy until the new version has been used for a while.</li>
</ol>
<div class="callout"><strong>A review is evidence, not a verdict.</strong> Treat it like comments from a careful colleague: most are right, some are wrong, and you decide.</div>
<p><strong>When it is too much:</strong> for a note to yourself. For anything that goes to a customer, steps 2 and 3 are the minimum.</p>`,
        check: {
          question: 'You asked for one small correction in the price list, and Claude says "done". How do you check that it touched nothing else?',
          options: [
            'Read its summary, which names each change it made',
            'Compare the list with your copy, line by line',
            'Run `/compact`, and read the short version of the job',
            'Run `/init`, and see if the project is still in order',
          ],
          correctIndex: 1,
          explanation: 'Let Claude list each line that differs from your copy, or run `/diff` if the folder uses git. A summary is what Claude says it did. The comparison is the proof.',
        },
      },
    ],
    practicalTest: {
      id: 'ch11-test',
      outcome: 'After this chapter you can start a folder with /init, and turn a request you often type into a slash command of your own.',
      scenarioType: 'email', scenarioFrom: 'Nadia Patel', scenarioRole: 'Support Ops Lead', scenarioAvatar: '👩‍💻',
      scenario: 'From: nadia.patel@kedashcorp.com\nSubject: Quick win: two slash commands\n\nTwo things. First, run `/init` in `kedash-support`, so Claude writes down what the folder is about. Then make a slash command of our own, `/ticket-summary`, so everyone sums up a ticket in the same way.\n\nA good summary says who has the problem, what is wrong, what we do next, and {extra}. Six lines at most. People read them on the stairs.\n\nOne more thing: your login here is called kedash-prime. It was somebody else\'s first. Don\'t rename it.',
      task: 'Run `/init`, then write your own slash command `/ticket-summary`.',
      slots: {
        extra: ['how urgent it is, from 1 to 3', 'which product it is about', 'which language the customer writes in'],
        extraRe: ['urgen', 'product', 'language'],
        ticket: ['Dana at Northcliff Systems cannot log in since Monday, and her whole team is waiting', 'Dana at Northcliff Systems cannot print from Kedash Desk since Monday', 'Dana at Northcliff Systems wrote to us in Spanish: she cannot log in since Monday'],
        found: ['\\b[123]\\b', 'Kedash Desk', 'Spanish'],
      },
      steps: [
        { do: 'Type `/init` and press Enter. Read what Claude writes. A first draft is never quite right: tell Claude what to correct. It must say in one line that this folder is for customer support at Kedash.', see: '`CLAUDE.md` in this folder, with that line in it. If the folder is almost empty, Claude may say there is little to write. Ask for the one line anyway.', by: [1] },
        { do: 'Ask Claude in your own words for the command file `.claude/commands/ticket-summary.md`. It starts with a short description, between two lines of three dashes. Below that stands your instruction: everything Nadia wants in a summary, and her limit.', see: 'The file, with a description and your instruction. Read it as if you were Claude: is everything there?', by: [2, 3] },
        { do: 'Type `/exit`, open `claude` again and type `/ticket`. Choose your command and give it a ticket that you make up.', see: 'Your command in the list, with your description next to it, and a summary the way Nadia wants it.', by: [4, 5] },
      ],
      hint: 'A slash command is a saved prompt. What you learned about good prompts in Chapter 2 counts here too: say what must be in the answer, and how long it may be.',
      stuck: [
        { when: 'Your command is not in the list.', fix: 'The file must be in `.claude/commands` inside this folder, and its name must end in `.md`. Then close Claude and open it again.' },
        { when: 'The summary leaves something out.', fix: 'Put it in the command file, not in the chat. Next time you won\'t be there to remind Claude.' },
        { when: '`/init` changed your personal `CLAUDE.md`, or made no file.', fix: 'Say that you want a `CLAUDE.md` in this folder, and what its first line must say.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 400,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Read .claude/commands/ticket-summary.md and follow it for this ticket: {ticket}. Put the summary between a line === summary === and a line === end ===. Show these files word for word: CLAUDE.md, .claude/commands/ticket-summary.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'CLAUDE.md', re: 'support' }, weight: 1, description: 'CLAUDE.md says what the folder is for', improvement: 'Add one line: what is this folder for?' },
        { type: 'part', value: { part: '.claude/commands/ticket-summary.md', re: '^---[ \\t]*\\n[\\s\\S]*?^description:\\s*(?:[>|]-?\\s*\\n\\s+)?[^\\n]{10,}' }, weight: 2, description: 'Your command starts with a description', improvement: 'The description stands at the top, between two lines of three dashes. People see it in the list.' },
        { type: 'part', value: { part: '.claude/commands/ticket-summary.md', re: ['{extraRe}', '\\bnext\\b', '\\b(who|customer|name)\\b'] }, weight: 3, description: 'It asks for everything Nadia wants', improvement: 'Count the things in Nadia\'s email. One of them is not in your command.' },
        { type: 'part', value: { part: 'summary', re: ['Dana', '{found}'] }, weight: 2, description: 'A summary made with your command has the facts', improvement: 'Claude followed your file, but a fact is missing. Say in the file that it must always be there.' },
        { type: 'part', value: { part: 'summary', maxLines: 8 }, weight: 1, description: 'The summary is short', improvement: 'Nadia names a limit. Put it in the command.' },
      ],
      exemplar: '<p>A command file of five to ten lines. The summary has every fact Nadia asked for, and nothing else.</p>',
    },
    theoreticalTest: {
      id: 'ch11-test-mcq', passThreshold: 80, xpReward: 400, drawCount: 6,
      questionPool: [
        {
          id: 'ch11-q20', type: 'single',
          prompt: 'You keep no saved versions, only a copy of <code>prices.csv</code> from this morning. Claude has just changed the file. How do you see what is different?',
          options: [
            'Ask Claude whether it is sure that it changed only the right line',
            'Open the new file, and look whether the prices seem all right',
            'Ask Claude to compare both files, and to list each line that differs',
            'Run <code>/rewind</code>, because it prints all the lines that changed',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Review Before You Ship: /diff and /code-review": compare the file with your copy, line by line. A lost row is hard to see in the new file alone, because it is not there.',
        },
        {
          id: 'ch11-q21', type: 'single',
          prompt: 'Claude has written an offer with 20 prices, and it goes to a customer today. Which second check helps most?',
          options: [
            'Ask in a new session which numbers in the offer differ from the price list',
            'Ask in the same session whether all of the prices in the offer are right',
            'Ask Claude to write the offer again, and then send the second version',
            'Ask Claude to make the offer sound more careful about the prices',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Review Before You Ship: /diff and /code-review": a fresh session is not influenced by your conversation, and a comparison with the price list finds real mistakes. Then you check two or three numbers yourself.',
        },
        {
          id: 'ch11-q01', type: 'single',
          prompt: 'In every new session you explain again what is in this folder. Which command gives you a first draft of a file that does it for you?',
          options: [
            '<code>/memory</code>, which asks you some questions about the folder',
            '<code>/compact</code>, which shortens your explanation and keeps it',
            '<code>/resume</code>, which carries it over to all new sessions',
            '<code>/init</code>, which looks at the files and writes a <code>CLAUDE.md</code>',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "/init and Project Setup": <code>/init</code> writes the draft, and you correct it. Claude then reads <code>CLAUDE.md</code> at the start of every session in this folder.',
        },
        {
          id: 'ch11-q02', type: 'single',
          prompt: 'You start on a completely different task and want an empty conversation. Which command do you run?',
          options: [
            '<code>/rewind</code>',
            '<code>/clear</code>',
            '<code>/compact</code>',
            '<code>/diff</code>',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Essential Slash Commands": <code>/clear</code> empties the conversation. <code>/compact</code> would keep a summary of the old task, which you do not need here.',
        },
        {
          id: 'ch11-q03', type: 'single',
          prompt: 'What does <code>/compact Focus on the budget decisions</code> do?',
          options: [
            'It saves the budget decisions in your CLAUDE.md file',
            'It empties the conversation and starts one about the budget',
            'It hides everything on the screen except the budget',
            'It shortens the conversation and keeps the budget part',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Essential Slash Commands": <code>/compact</code> replaces a long conversation with a summary. The words after it tell Claude what the summary must keep.',
        },
        {
          id: 'ch11-q04', type: 'multi',
          prompt: 'Which of these commands come with Claude Code?',
          options: [
            '<code>/model</code>',
            '<code>/deploy</code>',
            '<code>/permissions</code>',
            '<code>/translate</code>',
            '<code>/context</code>',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "Essential Slash Commands": those three are built in. A team can add its own commands, such as <code>/deploy</code>, by writing a skill.',
        },
        {
          id: 'ch11-q05', type: 'single',
          prompt: 'What does <code>/model opus</code> do?',
          options: [
            'It switches to Opus now, and also for new sessions',
            'It switches to Opus for your next message only',
            'It shows what this session would cost with Opus',
            'It asks Opus to check the answer of another model',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Essential Slash Commands": the switch works at once and becomes your default for new sessions. Run <code>/model</code> again when you want another model.',
        },
        {
          id: 'ch11-q06', type: 'single',
          prompt: 'You join a team that already uses Claude Code. How do you see which ready-made workflows they have?',
          options: [
            'Run <code>/help</code>, which lists what each colleague made',
            'Run <code>/usage</code>, which lists what the team ran before',
            'Run <code>/skills</code>, which lists the skills you can use here',
            'Run <code>/init</code>, which builds them from the files in the project folder',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "/help, /skills and /agents: Discoverability": <code>/skills</code> lists every skill in the project. Look there first, so that you do not rebuild what already exists.',
        },
        {
          id: 'ch11-q07', type: 'single',
          prompt: '<code>/init</code> has just written your <code>CLAUDE.md</code>. What do you do with it?',
          options: [
            'Leave it as it is, because Claude has read the whole project',
            'Correct the mistakes, shorten it, and then keep it',
            'Run <code>/init</code> every week, so that it stays correct',
            'Add everything you know about the company to it',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "/init and Project Setup": it is a first draft. Fix what is wrong, keep it short, and point to longer documents instead of copying them in.',
        },
        {
          id: 'ch11-q08', type: 'multi',
          prompt: 'Which of these habits keep a session healthy?',
          options: [
            'Keep one session open for the whole week',
            'Give each session one task',
            'Read each change before you accept it',
            'Start with a short, open question to warm up',
            'Run <code>/clear</code> when you switch tasks',
          ],
          correctIndexes: [1, 2, 4],
          explanation: 'Lesson "Session Hygiene": one task per session, a clear first message, <code>/clear</code> between tasks, and read every change. Old conversation is only noise for a new task.',
        },
        {
          id: 'ch11-q09', type: 'single',
          prompt: 'Your project has a subagent, a helper with its own job. How do you put it to work?',
          options: [
            'Pick it from the menu that <code>/agents</code> opens',
            'Run <code>/skills</code> and choose it from the list',
            'Turn it on in <code>settings.json</code>, under its name',
            'Ask Claude, in plain words, to use that helper',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "/help, /skills and /agents: Discoverability": helpers are files in <code>.claude/agents/</code>, and you simply ask Claude to use one. <code>/agents</code> only reminds you where they live.',
        },
        {
          id: 'ch11-q10', type: 'single',
          prompt: 'You want to know what this session has cost so far. Which command shows it?',
          options: [
            '<code>/status</code>',
            '<code>/context</code>',
            '<code>/usage</code>',
            '<code>/model</code>',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Essential Slash Commands": <code>/usage</code> shows the tokens and the estimated cost, and <code>/cost</code> does the same. <code>/context</code> shows how full the conversation is, not the price.',
        },
        {
          id: 'ch11-q11', type: 'single',
          prompt: 'Claude says that it is done. Your folder uses git. How do you see for yourself exactly what it changed?',
          options: [
            'Run <code>/diff</code>, which shows every change in your files',
            'Run <code>/compact</code>, which sums up what was done',
            'Run <code>/status</code>, which shows the state of each file in the project',
            'Run <code>/resume</code>, which plays the session again',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Review Before You Ship: /diff and /code-review": a summary is what Claude says it did, and the diff is what really changed. Read it before you accept the work.',
        },
      ],
    },
  },

  // ── Chapter 6 ─────────────────────────────────────────────────────────────
  {
    id: 'ch03',
    title: 'CLAUDE.md & Context Management',
    subtitle: 'Chapter 6: Write down how you like things done',
    icon: '📋',
    xpReward: 300,
    lessons: [
      {
        id: 'ch03-l01', title: 'What is CLAUDE.md?', xpReward: 75, videos: [{"title": "How to Use CLAUDE.md in Claude Code in 5 Minutes", "channel": "GritAI Studio", "url": "https://www.youtube.com/watch?v=h7QJL2_gEXA"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Standing Instructions for Your Folder</h2>
<div class="term-shot" data-shot="ch03-l01"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: kedash-support</span></div><div class="term-shot-body"><span class="ts-dim">$</span> claude

<span class="ts-cy">&gt;</span> Which files are in this folder?

<span class="ts-ok">●</span> <span class="ts-gold">CLAUDE.md</span>        your standing instructions
  faqs/            6 pages
  templates/       9 reply templates
  escalations/     3 notes
  internal-notes/  not for customers</div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>Every new session starts fresh: Claude does not remember that you explained your tone of voice yesterday. <strong>CLAUDE.md</strong> solves this. It is a simple text file in your folder, and Claude Code reads it at the start of every session.</p>
<h3>An example</h3>
<pre><code># Kedash support
Replies to customers of the ticket system.

- Friendly, short, no jargon. Never write "unfortunately".
- Replies follow the files in templates/.
- Never mention internal-notes/ to a customer.</code></pre>
<p>Now "write a reply to ticket 88" is enough. The tone and the rules come from the file.</p>
<h3>Where it lives</h3>
<ul>
  <li><code>CLAUDE.md</code> in your folder (or in its <code>.claude</code> folder): for everyone who works with this folder.</li>
  <li><code>CLAUDE.local.md</code> in the same place: your own additions for this folder. Keep it out of what you share. If the folder uses git, ask Claude to add the file to <code>.gitignore</code>, the list of files that git leaves out.</li>
  <li><code>~/.claude/CLAUDE.md</code>: your own rules for <em>all</em> your folders. <code>~</code> is your home folder.</li>
  <li>A <code>CLAUDE.md</code> in a subfolder is read when Claude works with files in there.</li>
</ul>
<div class="callout"><strong>Say which one you mean.</strong> The folder's file and your personal file have the same name. "Add this to CLAUDE.md" can end up in the wrong one. Write: <code>Add this to the CLAUDE.md in this folder. Leave my personal CLAUDE.md alone.</code></div>
<h3>Pulling in another file with @</h3>
<p>Write <code>@</code> and a file name in CLAUDE.md, and that file is read too, at the start of every session:</p>
<pre><code>## Our voice
@.business-brain/brand/voice.md</code></pre>
<p>That keeps CLAUDE.md short, and marketing can look after its own file. Such a file can pull in others, up to four levels deep. But everything you pull in is loaded each time and takes up space, just like CLAUDE.md itself.</p>
<div class="callout"><strong>Common mistake.</strong> Treating CLAUDE.md as a lock. Claude reads it and usually follows it, but it is an instruction, not a barrier. For things that must never happen, use permission rules (Chapter 15).</div>
<p><strong>When not to use it:</strong> for something you need once. That belongs in your prompt.</p>`,
        check: {
          question: 'You want Claude to give you extra-short answers in this project, without forcing that on your teammates. Where do you write it? (`./` means: in this folder.)',
          options: [
            '`./CLAUDE.md`',
            '`./templates/CLAUDE.md`',
            '`./CLAUDE.local.md`',
            '`./.claude/CLAUDE.md`',
          ],
          correctIndex: 2,
          explanation: '`CLAUDE.local.md` is for your own additions in one folder, and you do not share it. The other three are for the whole team.',
        },
      },
      {
        id: 'ch03-l02', title: 'The Context Window and Context Rot', xpReward: 75, videos: [{"title": "Context Management in Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=eW3oTyfeWZ0"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Claude's Desk Has a Limited Size</h2>
<p>Think of a desk. Everything Claude needs for this conversation lies on it: your messages, its answers, every file it opened, and your CLAUDE.md. This desk is called the <strong>context window</strong>, and its size is measured in <strong>tokens</strong>. A token is a piece of a word. One English word is ${FACTS.tokens.perWord}.</p>
<p>The current models (${FACTS.opus.name}, ${FACTS.sonnet.name} and ${FACTS.haiku.name}) have a big desk: ${FACTS.opus.context} tokens, or 1,000,000. Claude Code normally tidies up long before that, at about 400,000. So <code>/context</code> may show the smaller number. Even so, a full desk is a messy desk.</p>
<h3>What "context rot" looks like</h3>
<p>In a long session, two things happen. Old instructions get lost among all the new text. And when the desk is nearly full, Claude Code replaces the older part of the conversation with a summary, so details disappear.</p>
<p>An example: at nine o'clock you wrote "never use the word cheap". Two hours and 40 files later, Claude writes "our cheap Basic plan". It did not decide against your rule. The rule simply got lost. People call this <strong>context rot</strong>.</p>
<h3>What helps</h3>
<ul>
  <li>Put a rule that must always hold in CLAUDE.md, not only in your first message.</li>
  <li>Use <code>/clear</code> between two jobs.</li>
  <li>Type <code>/context</code> to see what is on the desk.</li>
</ul>
<h3>Load only what the session needs</h3>
<p>Some people then put <em>everything</em> in CLAUDE.md. That is the next trap. A CLAUDE.md of 5,000 words lies on the desk in every session, also when you only want to correct a phone number. A short file that always matters beats a long one that rarely does. The official advice is to stay under 200 lines.</p>
<div class="callout"><strong>Common mistake.</strong> Repeating a rule louder and louder in the same tired session. Start a new one, and put the rule in CLAUDE.md.</div>
<p><strong>When you don't have to think about it:</strong> in a short session with one job. Ten minutes and three files don't fill any desk.</p>`,
        check: {
          question: 'Two hours into a session, Claude writes "cheap" again, although you banned that word in your first message. What most likely happened?',
          options: [
            'Claude decided that your rule was wrong for this file',
            'Claude Code updated itself and reset all of its settings',
            'Your plan ran out, so you were moved to a smaller window',
            'Your early message was compressed or dropped',
          ],
          correctIndex: 3,
          explanation: 'This is context rot: early instructions fade as a session grows. A rule that must always hold belongs in CLAUDE.md.',
        },
      },
      {
        id: 'ch03-l03', title: 'Writing a Lean CLAUDE.md', xpReward: 75, videos: [{"title": "The CLAUDE.md file", "channel": "Claude", "url": "https://www.youtube.com/watch?v=O0FGCxkHM-U"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Less is More</h2>
<p>Every line in CLAUDE.md is read in every session. So each line has to earn its place. Test it with one question: would Claude do something wrong without this line? If not, cut it.</p>
<h3>What belongs in it</h3>
<ul>
  <li><strong>What the folder is for</strong>, in one line</li>
  <li><strong>Firm limits</strong>: "Never change <code>prices.csv</code> without asking"</li>
  <li><strong>A short map</strong>: which folder holds what</li>
  <li><strong>Pointers instead of content</strong>: where the voice guide is, not the whole guide</li>
</ul>
<h3>What does not</h3>
<ul>
  <li>Long explanations of your company (they go in the Business Brain folder, Chapter 7)</li>
  <li>Steps for one kind of job (they go in a skill, Chapter 10)</li>
  <li>History, and exceptions that come up twice a year</li>
</ul>
<h3>The pointer</h3>
<pre><code>## Brand and product
The files in .business-brain/ hold our voice, clients and priorities.
Open the right one when a task needs it.</code></pre>
<p>Three short lines instead of ten pages. Claude opens the guide only when a job needs it.</p>
<h3>Rules that load by themselves: <code>.claude/rules/</code></h3>
<p>A pointer has one weakness: Claude has to decide to follow it. For rules that count only for some files, there is something better. Put a small text file in <code>.claude/rules/</code>, for example <code>customer-replies.md</code>, with this at the top:</p>
<pre><code>---
paths:
  - "templates/**"
---

# Rules for customer replies
- Start with the customer's name
- One clear next step at the end</code></pre>
<p>The part between the dashed lines is called <strong>frontmatter</strong>: settings at the top of a text file. Here it says: load this rule when Claude works with a file in <code>templates/</code>. In all other sessions it costs nothing. A rule file <em>without</em> <code>paths</code> is always loaded, just like CLAUDE.md.</p>
<p>Rules for all your folders go in <code>~/.claude/rules/</code>. If two rules contradict each other, Claude may follow either one, so clean that up.</p>
<div class="callout"><strong>Is my rule loaded?</strong> Type <code>/context all</code> and look under <strong>Memory files</strong>. If it is not in the list, Claude has not seen it. A rule with <code>paths</code> appears only after Claude has opened a matching file.</div>
<div class="callout"><strong>Common mistake.</strong> Adding a line after every small annoyance, and never deleting one. Read the file once a month and cut what nobody needs.</div>
<p><strong>When not to use rules:</strong> if your CLAUDE.md fits on one screen. One file is easier to keep in order than five.</p>`,
        check: {
          question: 'Your rules for customer replies only matter when Claude works in `templates/`, and they must then load by themselves. Where do they go?',
          options: [
            'In `.claude/rules/`, with `paths:` set to that folder',
            'In `.claude/rules/`, with no frontmatter at all',
            'At the top of `CLAUDE.md`, so they are never missed',
            'Behind a pointer in `CLAUDE.md` that says when to read them',
          ],
          correctIndex: 0,
          explanation: 'A rule with `paths:` loads when Claude opens a matching file and costs nothing before that. A pointer depends on Claude choosing to follow it.',
        },
      },
      {
        id: 'ch03-l04', title: 'CLAUDE.md as a Team Document', xpReward: 75, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>One File for the Whole Team</h2>
<p>If CLAUDE.md is in a folder that your team shares, every colleague's Claude reads the same instructions. A customer then gets the same tone from Jordan as from you. A folder on the company drive is enough: change the file once, and every new session of your colleagues starts with the new version.</p>
<h3>What to agree on</h3>
<ul>
  <li><strong>Firm limits</strong> that count for everyone</li>
  <li><strong>Exact commands and file names</strong>, not descriptions. "Take <code>templates/refund.md</code>" works, "take the refund template" may not.</li>
  <li><strong>Where things are</strong>: the Business Brain, the skills, the templates</li>
</ul>
<h3>Example of a lean team file</h3>
<pre><code># Kedash support
Reply templates and FAQ pages for customers of the ticket system.

## Limits
- Never promise a refund date. Say "within 14 days".
- Prices come only from prices.csv.
- Never mention internal-notes/ to a customer.

## Where things are
faqs/ = public pages, templates/ = replies, escalations/ = for Jordan

## More
Business context: .business-brain/
Skills: type /skills to see them</code></pre>
<p>That is fewer than 100 words. All of it matters in every session.</p>
<h3>Changing it together</h3>
<p>One new line changes how Claude works for ten people. So treat it like a house rule: suggest it, let one other person read it, then save it. Write in the note why it is there.</p>
<div class="callout"><strong>Common mistake.</strong> Putting your own taste in the team file, such as "answer me in French". That belongs in <code>CLAUDE.local.md</code> or in <code>~/.claude/CLAUDE.md</code>. Passwords and customer data belong in none of these files.</div>
<p><strong>When not to use it:</strong> if you work alone in a folder. Then write it for yourself, and don't spend time on the wording.</p>`,
        check: {
          question: 'A teammate\'s Claude keeps using an old refund template, while yours takes the right one. How do you fix this for everyone?',
          options: [
            'Put the exact file name in your `~/.claude/CLAUDE.md`',
            'Put the exact file name in the CLAUDE.md you share',
            'Send the file name to your teammate to paste each time',
            'Add a paragraph to CLAUDE.md about why refunds matter',
          ],
          correctIndex: 1,
          explanation: 'The CLAUDE.md in the shared folder is the same for all, so every session starts with the same file name. Your own `~/.claude/CLAUDE.md` only helps you.',
        },
      },
    ],
    practicalTest: {
      id: 'ch03-test',
      outcome: 'After this chapter you can write a CLAUDE.md that holds only what Claude needs in every session, and leave the rest out.',
      scenarioType: 'email', scenarioFrom: 'Nadia Patel', scenarioRole: 'Support Ops Lead', scenarioAvatar: '👩‍💻',
      scenario: 'From: nadia.patel@kedashcorp.com\nSubject: Trim the CLAUDE.md\n\nClaude reads `CLAUDE.md` at the start of every session, so every extra line costs us. And everybody keeps sending me lines for it. This is the pile:\n\n- The folder is for customer support at Kedash\n- Our voice is warm but technical\n- {noise}\n- Replies follow the files in `templates`\n- Cancellations go to the channel #cx-escalations\n- {story}\n- Customers never hear about `internal-notes`\n- Our folders: faqs, templates, escalations, internal-notes\n\nNot all of it belongs in there. You decide. 40 lines at most.\n\nThe rules about replies, cancellations and internal notes aren\'t mine, by the way. They\'re inherited. Please copy them exactly.',
      task: 'Rewrite `CLAUDE.md`: keep what every session needs, leave out the rest.',
      slots: {
        noise: ['The printer on floor 2 is broken until Thursday', 'The car park is closed this week', 'The canteen has no soup until Friday'],
        noiseRe: ['printer', 'car ?park|parking', 'canteen|soup'],
        story: ['The support team started in 2011 with two people and one phone', 'Last spring we moved from the third floor to the first', 'In March we answered 412 tickets, a record'],
        storyRe: ['2011|two people', 'last spring|third floor', '412|record'],
      },
      steps: [
        { do: 'Go through the pile, line by line. Would Claude do something wrong without it, in almost every session? Then it stays. Ask Claude in your own words to write a short `CLAUDE.md` in this folder with only those lines. Rules that were in the file before and still count stay in it.', see: 'A short file. Read every line. You can say for each one why it is there.', by: [1, 2, 3, 4, 5, 6] },
        { do: 'See if it works. Type `/clear`, and ask: `A customer wants to cancel. What do I do?`', see: 'The answer names the right channel. You did not say it, so it came from the file.', by: [3] },
      ],
      hint: 'The lesson "Writing a Lean CLAUDE.md" has one question to test a line with. Use it on each line of the pile.',
      stuck: [
        { when: 'The file keeps growing.', fix: 'Claude likes to explain. Tell it that you want the rules only, and how many lines you allow.' },
        { when: 'Your old lines are gone.', fix: 'Say which ones you want back, such as your heading or your Editing rule. `/rewind` also brings the old file back.' },
        { when: 'The check says a rule is not exact.', fix: 'Names must match the email letter by letter: the channel, and the names of the folders.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 425,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Show these files word for word: CLAUDE.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'CLAUDE.md', re: 'support' }, weight: 1, description: 'It says what the folder is for', improvement: 'One line is enough: what is this folder for?' },
        { type: 'part', value: { part: 'CLAUDE.md', re: ['warm', 'technical'] }, weight: 2, description: 'It describes the voice', improvement: 'Claude writes replies in almost every session. How should they sound?' },
        { type: 'part', value: { part: 'CLAUDE.md', re: ['cx-escalations', 'templates', 'internal-notes'] }, weight: 2, description: 'The three inherited rules are in it', improvement: 'Nadia asked you to copy three rules exactly. One is missing or changed.' },
        { type: 'part', value: { part: 'CLAUDE.md', re: ['\\bfaqs\\b', '\\bescalations\\b'] }, weight: 1, description: 'It has the list of folders', improvement: 'Claude needs to know where things are.' },
        { type: 'part', value: { part: 'CLAUDE.md', not: ['{noiseRe}', '{storyRe}'] }, weight: 3, description: 'What no session needs is not in it', improvement: 'At least one line is news or history. It would be read in every session, for nothing.' },
        { type: 'part', value: { part: 'CLAUDE.md', maxLines: 40 }, weight: 2, description: 'It has 40 lines or fewer', improvement: 'Cut until it fits.' },
      ],
      exemplar: '<p>Twelve to twenty lines: the purpose, the voice, three rules, four folders, and the rules you made earlier. Two lines of the pile are missing, on purpose.</p>',
    },
    theoreticalTest: {
      id: 'ch03-test-mcq', passThreshold: 80, xpReward: 425, drawCount: 6,
      questionPool: [
        {
          id: 'ch03-q01', type: 'single',
          prompt: 'What is <code>CLAUDE.md</code>?',
          options: [
            'A log in which Claude writes down each conversation it had with you',
            'A help page that explains how Claude Code itself works',
            'A list of files that Claude is not allowed to open',
            'A file of instructions that Claude reads at each session start',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "What is CLAUDE.md?": a new session starts fresh. This file gives Claude your standing instructions each time, so that you do not have to repeat them.',
        },
        {
          id: 'ch03-q02', type: 'multi',
          prompt: 'Which of these files does Claude Code read as instructions? (<code>./</code> is the project folder, <code>~</code> is your home folder.)',
          options: [
            '<code>./CLAUDE.md</code>, shared with the team',
            '<code>./docs/README.md</code>, the project manual',
            '<code>~/.claude/CLAUDE.md</code>, for all your projects',
            '<code>./CLAUDE.local.md</code>, only for you',
            '<code>~/Desktop/CLAUDE.txt</code>, your own notes',
          ],
          correctIndexes: [0, 2, 3],
          explanation: 'Lesson "What is CLAUDE.md?": one for the team, one for all your own projects, and one with your private additions to this project. Other files are only read when a task needs them.',
        },
        {
          id: 'ch03-q03', type: 'single',
          prompt: 'Your CLAUDE.md contains the line <code>@brand/voice.md</code>. What does that do?',
          options: [
            'It sends a notice to the colleague who owns that file',
            'It loads the whole content of that file as well',
            'It tells Claude to leave that file out of the session',
            'It reminds Claude to open that file when it is useful',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "What is CLAUDE.md?": a line with <code>@</code> pulls the other file in when the session starts. A plain mention without <code>@</code> would only point to it.',
        },
        {
          id: 'ch03-q04', type: 'single',
          prompt: 'You import six long documents into CLAUDE.md with <code>@</code>. What is the drawback?',
          options: [
            'They take up space in every session, needed or not',
            'They can no longer be edited by your colleagues',
            'They are only read once, and are then out of date',
            'They replace the instructions in CLAUDE.md itself',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "What is CLAUDE.md?": imported files are loaded in every session, just like CLAUDE.md. For documents you need now and then, a pointer costs far less.',
        },
        {
          id: 'ch03-q05', type: 'multi',
          prompt: 'Which of these are signs of "context rot" in a long session?',
          options: [
            'Claude asks for your approval more often than before',
            'Claude ignores a limit that you set in the first message',
            'Claude Code stops, and says that you must sign in again',
            'The quality of the answers slowly goes down',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "The Context Window and Context Rot": as a session grows, early messages are shortened or dropped. Claude then forgets what you agreed, and the work gets worse.',
        },
        {
          id: 'ch03-q06', type: 'single',
          prompt: 'Which <code>CLAUDE.md</code> follows the "lean context" rule best?',
          options: [
            'Ten pages, so that Claude has an answer to any question',
            'Three pages of background, with the rules at the very end',
            'Half a page that matters in nearly every session',
            'An empty file, so that Claude decides everything itself',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "The Context Window and Context Rot": load only what the session needs. A short file that always matters beats a long one that rarely does.',
        },
        {
          id: 'ch03-q07', type: 'multi',
          prompt: 'Which of these belong in a lean CLAUDE.md?',
          options: [
            'The full brand voice guide',
            'Things that Claude must never do',
            'A short map of the folders',
            'The reasons behind last year\'s decisions',
            'A pointer to the client profiles',
          ],
          correctIndexes: [1, 2, 4],
          explanation: 'Lesson "Writing a Lean CLAUDE.md": keep limits, a short map and pointers. Long guides and history go in their own files, so that they load only when needed.',
        },
        {
          id: 'ch03-q08', type: 'multi',
          prompt: 'Which of these would you take OUT of a CLAUDE.md?',
          options: [
            'The ten steps for writing the monthly report',
            'The rule "never change files in the archive folder"',
            'The one line that says where client profiles are',
            'The history of how your product got its name',
          ],
          correctIndexes: [0, 3],
          explanation: 'Lesson "Writing a Lean CLAUDE.md": steps for one task belong in a skill, and history does not change what Claude does. Firm limits and short pointers may stay.',
        },
        {
          id: 'ch03-q09', type: 'single',
          prompt: 'Your brand guide is 12 pages long. How do you use the "pointer pattern" for it in CLAUDE.md?',
          options: [
            'You write one line that says where the guide is',
            'You paste the guide in and mark the main lines',
            'You ask Claude to shorten the guide to one page',
            'You copy the first page and leave out the others',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Writing a Lean CLAUDE.md": point to the file instead of copying it. Claude opens the guide only when a task needs it.',
        },
        {
          id: 'ch03-q10', type: 'single',
          prompt: 'You put CLAUDE.md in the folder that your team shares. What changes for your colleagues?',
          options: [
            'Their own personal settings are replaced by the ones you use',
            'Their sessions can now be read by the whole team',
            'Their Claude waits for your OK before each change',
            'Their Claude starts with the same instructions as yours',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "CLAUDE.md as a Team Document": the file is shared, so Claude works from the same rules for everyone. Personal wishes go in your own file.',
        },
        {
          id: 'ch03-q11', type: 'single',
          prompt: 'You typed only ten short messages today, but <code>/context</code> shows that the window is nearly full. What filled it?',
          options: [
            'The sessions from last week, which are loaded again each morning',
            'The ten messages, because each of them is saved several times',
            'The files that Claude opened, and the answers that it wrote',
            'The other programs that are open on your computer at the moment',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "The Context Window and Context Rot": everything in the conversation counts: your messages, the answers, each file that Claude reads, and your CLAUDE.md. Long files fill the desk much faster than short questions.',
        },
      ],
    },
  },

  // ── Chapter 7 ─────────────────────────────────────────────────────────────
  {
    id: 'ch02',
    title: 'Business Brain',
    subtitle: 'Chapter 7: Put what your company knows in one folder',
    icon: '🧠',
    xpReward: 320,
    lessons: [
      {
        id: 'ch02-l01', title: 'What is a Business Brain?', xpReward: 80, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>What Your Company Knows, in One Folder</h2>
<p>Ask Claude for a newsletter, and you get a correct newsletter that could come from any company. It doesn't know that you never say "users", that Northcliff is your oldest client, or that you decided against a mobile app last year.</p>
<p>A <strong>Business Brain</strong> is a folder of short text files that tells it. You write it once, and Claude can read it for any job.</p>
<div class="callout"><strong>This is the Kedash method, not a product feature.</strong> You will not find a "Business Brain" in the Claude Code menus or in its documentation. It is a way to organise your files that this course recommends. It is built on two real features: Claude can read any file in your folder, and <code>CLAUDE.md</code> can point to those files.</div>
<h3>What goes in it?</h3>
<ul>
  <li><strong>Brand</strong>: your voice, your tone, your values</li>
  <li><strong>Clients</strong>: who they are, what bothers them, which words they use</li>
  <li><strong>Product</strong>: current priorities, decisions, and what you ruled out</li>
  <li><strong>Glossary</strong>: words with a special meaning at your company</li>
  <li><strong>Team</strong>: how you work together</li>
</ul>
<h3>The difference it makes</h3>
<p>The request: "Write two sentences about the outage for our clients."</p>
<ul>
  <li><strong>Without:</strong> "We apologise for any inconvenience caused by the service disruption."</li>
  <li><strong>With:</strong> "The ticket list was slow from 9:10 to 9:40 this morning. It is fixed, and no tickets were lost."</li>
</ul>
<p>The second one follows a line in <code>voice.md</code>: "Say what happened, when, and what it means for the client."</p>
<h3>Why start here</h3>
<p>People often look for a cleverer setup first: a longer prompt, a bigger model, five agents. None of those knows your company. Good context helps every job that comes after it.</p>
<div class="callout"><strong>Common mistake.</strong> Copying the whole company drive into it. Old and contradicting files make the answers worse. Start with one page about your voice. And no passwords or private data of customers.</div>
<p><strong>When you don't need it:</strong> for work without your company in it, such as sorting files or fixing a formula.</p>`,
        check: {
          question: 'Claude suggested a feature that your company turned down last year. What would have prevented this?',
          options: [
            'A product file that lists what was ruled out',
            'A second agent that checks what the first one says',
            'A longer prompt that asks for better ideas',
            'A rule that Claude must never suggest features',
          ],
          correctIndex: 0,
          explanation: 'Claude can\'t know a decision that nobody wrote down. Product strategy in the Business Brain includes what has been ruled out.',
        },
      },
      {
        id: 'ch02-l02', title: 'Structuring the Business Brain Folder', xpReward: 80, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Folder Layout and File Names</h2>
<div class="term-shot" data-shot="ch02-l02"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> Make a folder .business-brain with brand/voice.md in it.
Read the ten newest replies in templates/ and describe our
tone there, in ten lines. Then point to it from CLAUDE.md.

<span class="ts-ok">●</span> Read 10 files in templates/
<span class="ts-ok">●</span> Write(.business-brain/brand/voice.md)
<span class="ts-ok">●</span> Update(CLAUDE.md)

<span class="ts-ok">●</span> Done. Please check line 6: half of your replies say "Hi", the
other half "Dear". Which one is right?</div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>The folder goes in the project itself, or in a folder that all your projects can reach. A fixed layout helps Claude, and your colleagues, to find the right file. This is the layout of the Kedash method. The names are our choice, so change them if others suit you better:</p>
<h3>Recommended structure</h3>
<pre><code>.business-brain/
├── brand/
│   ├── voice.md          # How we write: tone and style
│   └── values.md         # What we stand for
├── clients/
│   └── overview.md       # Who our clients are
├── product/
│   ├── strategy.md       # Priorities right now
│   └── decisions.md      # What we decided, and why
└── team/
    ├── conventions.md    # How we work together
    └── glossary.md       # Our special words</code></pre>
<p>You don't need all of it on day one. Start with <code>voice.md</code> and add a file when you miss one.</p>
<h3>The pointer in CLAUDE.md</h3>
<p>To Claude Code, <code>.business-brain</code> is a folder like any other. It does not open it by itself. These lines in CLAUDE.md connect the two:</p>
<pre><code>## Business context
Our brand, clients and product are described in .business-brain/.
For any text that a customer reads, first read .business-brain/brand/voice.md.
For product questions, first read .business-brain/product/decisions.md.</code></pre>
<p>Now every session knows where to look, and you don't have to explain it again.</p>
<div class="callout"><strong>Can't see the folder?</strong> On a Mac and on Linux, names that start with a dot are hidden. Leave the dot away if that bothers you, but then change the pointer too.</div>
<div class="callout"><strong>Common mistake.</strong> Building the folder and forgetting the pointer. Then the best guide in the world lies in a drawer that nobody opens.</div>
<p><strong>When to keep it simpler:</strong> if everything fits on one page, use one file, <code>company.md</code>, and one pointer to it.</p>`,
        check: {
          question: 'In your company, a "seat" means one paid user, and Claude keeps getting that wrong. Which file should explain it?',
          options: [
            '`brand/voice.md`',
            '`product/strategy.md`',
            '`clients/overview.md`',
            '`team/glossary.md`',
          ],
          correctIndex: 3,
          explanation: 'The glossary holds words with a special meaning in your business. The voice file is about how you sound, not what words mean.',
        },
      },
      {
        id: 'ch02-l03', title: 'Business Brain in Practice', xpReward: 80, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Write It Once, Use It Every Day</h2>
<p>The Business Brain (the Kedash method from the last two lessons) pays off when a whole team uses it. Look at the same job, twice.</p>
<h3>Before</h3>
<p>Jordan types: <em>"Write a text for customers who cannot log in. We are friendly but professional, and our customers are HR teams in big companies."</em> The next day she types it all again. In March a new colleague joins and writes "funny and casual". Now customers get two kinds of Kedash.</p>
<h3>After</h3>
<p>Jordan types: <em>"Write a text for customers who cannot log in."</em> CLAUDE.md points to <code>.business-brain/brand/voice.md</code>. Claude opens it and writes in the Kedash tone. The new colleague types the same line and gets the same tone.</p>
<h3>Check that it works</h3>
<p>Before the answer you see a line such as <code>Read 1 file</code>. Press <kbd>Ctrl</kbd>+<kbd>O</kbd> to see which file it was, or ask: "Which files did you use for this?" Is <code>voice.md</code> missing? Then make the pointer in CLAUDE.md clearer.</p>
<h3>Keep it current</h3>
<ul>
  <li>Give each file an owner. Marketing looks after <code>voice.md</code>.</li>
  <li>When something is decided, add it to <code>decisions.md</code> the same day.</li>
  <li>Let a second person read each change, because it affects everyone's work.</li>
  <li>Once in a while, ask Claude to help:</li>
</ul>
<pre><code>Read .business-brain/. List everything that looks old, or that
contradicts another file. Don't change anything.</code></pre>
<div class="callout"><strong>Common mistake.</strong> Writing it and never looking at it again. An old Business Brain is worse than none. Claude cannot see that a price is from last year. The answer sounds sure, so nobody notices.</div>
<p><strong>When not to use it:</strong> for facts that change every week, such as open tickets or stock. Point to the live list instead of copying it.</p>`,
        check: {
          question: 'Marketing changed the tone from formal to friendly. Claude still writes stiff replies. What do you fix?',
          options: [
            'Add "be friendly" to the end of each of your prompts',
            'Delete `brand/voice.md` and let Claude choose a tone',
            'Change `brand/voice.md`, so that it describes the new tone',
            'Ask each teammate to explain the new tone to Claude',
          ],
          correctIndex: 2,
          explanation: 'Every session reads that file for its tone, so one update fixes it for everyone. A stale file gives you replies that are wrong but sound sure.',
        },
      },
    ],
    practicalTest: {
      id: 'ch02-test',
      outcome: 'After this chapter you can keep what your company knows in a few small files, and see in an answer that Claude used them.',
      scenarioType: 'email', scenarioFrom: 'Dr. Elena Vasquez', scenarioRole: 'Chief Strategist', scenarioAvatar: '👩‍🏫',
      scenario: 'From: elena.vasquez@kedashcorp.com\nSubject: A Business Brain for Support\n\nThe support team needs its own Business Brain: a folder `.business-brain` inside `kedash-support` with three short files. Our voice, our customers, our words. Then we see if it works: a customer asks something that only we can answer.\n\nOur words: a seat is a paid place for one person. A guest seat is free for {free}, for somebody who only helps for a while. A workspace is the place where one team works together.\n\nFor the customers, use our flagship accounts, each with the person we talk to: Northcliff Systems (Dana Okonkwo), Veldt & Harrow (Tomás Reyes), Brightline Manufacturing (Yuki Ashida). Names matter. Spell them exactly.\n\nThe voice is yours to write down. You have read enough of our replies by now.',
      task: 'Make the three Business Brain files, and write the rules for the voice yourself.',
      slots: {
        free: ['30 days', '14 days', '60 days'],
        days: ['30', '14', '60'],
      },
      steps: [
        { do: 'Ask Claude in your own words for the folder `.business-brain` with two files: `glossary.md` with our words and what they mean, and `client-profiles.md` with our customers. Everything you need is in Elena\'s email. Claude has not read it.', see: 'Two short files. Check the names and the number of days, letter by letter.', by: [2, 3] },
        { do: 'Now the voice. Write at least three rules that somebody could check in a finished text. "Be nice" can\'t be checked. "Use the first name" can. Have them saved as `brand-voice.md` in the same folder.', see: 'Your rules, one on each line.', by: [1] },
        { do: 'Try it. Type `/clear`, and ask Claude something that is only in these files, such as what a guest seat costs. Tell it to look in `.business-brain`.', see: 'An answer with your number in it, in your voice. If Claude guesses instead, the file is not clear enough.', by: [4] },
      ],
      hint: 'Claude follows what the files say, not what you meant. Read each line and ask: could a new colleague misunderstand this?',
      stuck: [
        { when: 'You can\'t see the folder on your computer.', fix: 'A name that starts with a dot is often hidden. Ask Claude to show you what is in `.business-brain`.' },
        { when: 'The answer has the wrong number of days.', fix: 'Compare `glossary.md` with the email. Claude repeats what the file says.' },
        { when: 'Your rules don\'t count as three.', fix: 'Put each rule on a line of its own.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 450,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "A customer asks: Can a freelancer join our workspace for a while, and what does that cost? Write a one-paragraph reply. Follow the files in .business-brain. Put the reply between a line === reply === and a line === end ===. Show these files word for word: .business-brain/brand-voice.md, .business-brain/client-profiles.md, .business-brain/glossary.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: '.business-brain/brand-voice.md', re: '^\\s*(?:[-*]|\\d+[.)]|[A-Z"])[^\\n]{12,}', min: 3 }, weight: 2, description: 'brand-voice.md has at least three rules', improvement: 'Write each rule on its own line, as a full sentence.' },
        { type: 'part', value: { part: '.business-brain/client-profiles.md', re: ['Northcliff', 'Dana Okonkwo', 'Veldt', 'Tom[aá]s Reyes', 'Brightline', 'Yuki Ashida'] }, weight: 2, description: 'client-profiles.md has the three customers, spelled exactly', improvement: 'Compare the names with Elena\'s email.' },
        { type: 'part', value: { part: '.business-brain/glossary.md', re: ['\\bseat\\b', 'guest seat', 'workspace', '\\b{days}\\b'] }, weight: 2, description: 'glossary.md explains our words', improvement: 'One of the words, or the number of days, is missing.' },
        { type: 'part', value: { part: 'reply', re: ['guest', '\\b{days}\\b'] }, weight: 3, description: 'The reply uses what only your files know', improvement: 'Claude did not find the answer in your files. Is it clear in `glossary.md`?' },
      ],
      exemplar: '<p>The reply offers a guest seat and names the right number of days. Claude could not have known that without your glossary.</p>',
    },
    theoreticalTest: {
      id: 'ch02-test-mcq', passThreshold: 80, xpReward: 450, drawCount: 6,
      questionPool: [
        {
          id: 'ch02-q01', type: 'single',
          prompt: 'Claude writes "users" in every newsletter, and your company never says that. You have corrected it five times. What do you do now?',
          options: [
            'Correct it a sixth time, but in capital letters',
            'Switch to a bigger model that knows more companies',
            'Write the rule in the voice file that Claude can read for each text',
            'Check each newsletter for that word before you send it out',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "What is a Business Brain?": Claude cannot know a rule that nobody wrote down. Write it once in a file about your voice, and it helps with every text after that.',
        },
        {
          id: 'ch02-q02', type: 'single',
          prompt: 'Claude writes texts that could come from any company. Which fix helps most, according to the lesson?',
          options: [
            'Writing down who you are, how you sound and who you serve',
            'Letting five AI helpers work on the same text together',
            'Making the prompt longer, with clever tricks from the internet',
            'Asking for ten versions, and picking the best one each time',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "What is a Business Brain?": generic work comes from missing context. One Claude that knows your business beats a clever setup that does not.',
        },
        {
          id: 'ch02-q03', type: 'multi',
          prompt: 'Which of these belong in a Business Brain?',
          options: [
            'Who your clients are and what they struggle with',
            'The passwords of the tools that your team uses',
            'Words that have a special meaning in your company',
            'A copy of every chat you ever had with Claude',
            'Ideas that you have already decided against',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "What is a Business Brain?": it holds what a new colleague would need to know about the business, including what was ruled out. Secrets and old chats do not belong there.',
        },
        {
          id: 'ch02-q04', type: 'single',
          prompt: 'Three colleagues each keep their own copy of the voice guide, and the copies no longer match. Where does the one good version go?',
          options: [
            'In the private <code>~/.claude/</code> folder of the person who wrote it',
            'In an email to all three, so that each can save it again',
            'In the first message of each session that writes a text',
            'In the project folder that all of them share, with a pointer to it',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Structuring the Business Brain Folder": it goes in the project itself, or in a folder that all your projects can reach. Then everyone\'s Claude reads the same version.',
        },
        {
          id: 'ch02-q05', type: 'multi',
          prompt: 'You sort files into the Business Brain. Which of these are in the right folder?',
          options: [
            'Your tone of voice, in <code>brand/</code>',
            'Your list of special words, in <code>clients/</code>',
            'Your list of past decisions, in <code>product/</code>',
            'Your current priorities, in <code>brand/</code>',
            'Your ways of working, in <code>team/</code>',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "Structuring the Business Brain Folder": the glossary goes in <code>team/</code>, and priorities go in <code>product/</code>. A clear layout helps Claude find the right file.',
        },
        {
          id: 'ch02-q06', type: 'single',
          prompt: 'How does Claude know that your Business Brain exists and when to use it?',
          options: [
            'Claude Code looks for a folder with that name by itself',
            'A short note in <code>CLAUDE.md</code> says where it is and when to read it',
            'You paste the files into the first message of a session',
            'A setting in your Claude account links to the folder',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Structuring the Business Brain Folder": the folder name means nothing special to Claude Code. The pointer in CLAUDE.md is what connects the two.',
        },
        {
          id: 'ch02-q07', type: 'single',
          prompt: 'Three colleagues each describe your tone to Claude in their own words. What is the problem with that?',
          options: [
            'Claude mixes the three descriptions into a new one',
            'Claude only accepts instructions from one person',
            'The three of them use up the budget much faster',
            'Your customers get texts in three different tones',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Business Brain in Practice": when everyone explains it again, everyone explains it differently. One shared file gives the same tone each time.',
        },
        {
          id: 'ch02-q08', type: 'multi',
          prompt: 'Which habits keep a Business Brain useful?',
          options: [
            'Write a big decision down on the day you make it',
            'Let <code>/init</code> write the whole folder again each quarter',
            'Have a colleague check changes to the files',
            'Leave the files alone, so that they stay stable',
            'Give each file one person who looks after it',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "Business Brain in Practice": update it when something changes, and review the updates. <code>/init</code> only writes a CLAUDE.md, and it does not know your business.',
        },
        {
          id: 'ch02-q09', type: 'single',
          prompt: 'Why is a stale Business Brain described as "worse than no Business Brain"?',
          options: [
            'Claude stops with an error when it finds old dates in a file',
            'Claude uses outdated facts, and the text still sounds sure',
            'Claude skips the folder, so that you paid for it for nothing',
            'Claude needs more time, because it checks each fact online',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Business Brain in Practice": Claude cannot see that a file is old. The answer sounds right, so nobody notices the mistake.',
        },
        {
          id: 'ch02-q10', type: 'single',
          prompt: 'Your team has one week to get more out of Claude Code. What does the lesson say to work on first?',
          options: [
            'A team of AI agents that check each other',
            'A more expensive plan for each colleague',
            'The files that explain your business',
            'A course in advanced prompt writing',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "What is a Business Brain?": good context improves every task that comes after it. More agents or a bigger model still know nothing about your company.',
        },
        {
          id: 'ch02-q11', type: 'single',
          prompt: 'Claude has to write a refund email in your company\'s style. Which file tells it how you sound?',
          options: [
            '<code>brand/voice.md</code>',
            '<code>brand/values.md</code>',
            '<code>clients/overview.md</code>',
            '<code>team/conventions.md</code>',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Structuring the Business Brain Folder": <code>voice.md</code> holds tone and style. <code>values.md</code> says what the company stands for, not how it writes.',
        },
      ],
    },
  },

  // ── Chapter 8 ─────────────────────────────────────────────────────────────
  {
    id: 'ch04',
    title: 'The Memory Framework',
    subtitle: 'Chapter 8: Five places for what Claude should know',
    icon: '🗄️',
    xpReward: 340,
    lessons: [
      {
        id: 'ch04-l01', title: 'The Five Memory Layers', xpReward: 85, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Five Places for What Claude Should Know</h2>
<p>You know <strong>CLAUDE.md</strong> (Chapter 6) and the <strong>Business Brain</strong> (Chapter 7). Two more places are coming. Together they answer one question: where do I put this, so that Claude finds it at the right moment and it doesn't get in the way the rest of the time?</p>
<div class="callout"><strong>The five layers are the Kedash method.</strong> The name and the numbering come from this course, not from Anthropic. Claude Code itself gives you three things: <code>CLAUDE.md</code> files, skills, and auto memory. The Business Brain and <code>learnings.md</code> are ordinary files that we recommend on top.</div>
<h3>The five layers</h3>
<table>
  <thead><tr><th>Layer</th><th>Loaded when?</th><th>What it holds</th></tr></thead>
  <tbody>
    <tr><td><strong>1. Global CLAUDE.md</strong><br><code>~/.claude/</code></td><td>In every session, everywhere</td><td>Your own wishes: language, length of answers</td></tr>
    <tr><td><strong>2. Project CLAUDE.md</strong><br>in your folder</td><td>In every session in this folder</td><td>What the folder is for, limits, a map, pointers</td></tr>
    <tr><td><strong>3. Business Brain</strong><br><code>.business-brain/</code></td><td>When a task needs it</td><td>Voice, clients, priorities, glossary</td></tr>
    <tr><td><strong>4. Skills + learnings.md</strong><br><code>.claude/skills/</code></td><td>The short description always, the full text only when used</td><td>Recipes for jobs you repeat, and what you learned about them</td></tr>
    <tr><td><strong>5. Auto-memory</strong><br>in your home folder</td><td>A short index at the start, details when needed</td><td>Notes that Claude keeps itself: your corrections, useful facts</td></tr>
  </tbody>
</table>
<p>You will meet other names for the first two. Claude Code calls them <strong>User</strong> and <strong>Project</strong>, and so does the test of this chapter. Chapter 6 called the first one your <strong>personal CLAUDE.md</strong>. It is the same file.</p>
<h3>One request, five layers</h3>
<p>You type <code>/refund-reply ticket-88.md</code>. This is where Claude gets things from:</p>
<ol>
  <li>Your global file: "Short answers, British spelling."</li>
  <li>The project file: "Say 'within 14 days', never a date."</li>
  <li><code>voice.md</code> from the Business Brain, because the text goes to a customer.</li>
  <li>The skill: the four steps of a refund reply.</li>
  <li>Its own note from last week: "Jordan wants the order number in the first line."</li>
</ol>
<p>If you only ask for a phone number, layers 3 and 4 stay closed. That is the point: the right thing at the right time, without loading everything every time.</p>
<h3>Layer 5 is different</h3>
<p>You write layers 1 to 4. Claude writes layer 5 itself. When you correct it, or when it learns something that will help later, it may make a note for this project. Type <code>/memory</code> to read these notes, and correct or delete them.</p>
<div class="callout"><strong>Common mistake.</strong> Relying on auto-memory for something that must hold. Claude decides what it writes down, the notes stay on this one computer, and your colleagues don't see them. A firm rule belongs in CLAUDE.md.</div>
<p><strong>When you don't need five layers:</strong> at the start. Begin with one CLAUDE.md. Add a layer when the file gets too long.</p>`,
        check: {
          question: 'Last week you told Claude that Jordan wants the order number first. You never wrote it in a file, yet today it still knows. Why?',
          options: [
            'It read all of last week\'s conversations again',
            'It wrote that fact in its auto-memory by itself',
            'It guessed, because most teams want the number first',
            'It keeps every session in context until you run `/clear`',
          ],
          correctIndex: 1,
          explanation: 'Auto-memory is the layer Claude writes for itself. Its index loads at the start of each session in that project.',
        },
      },
      {
        id: 'ch04-l02', title: 'What Belongs Where', xpReward: 85, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>The Decision Rule</h2>
<p>Put each thing in one place only. If the same rule stands in two files, one of them will be out of date some day. This table is the Kedash method in short:</p>
<table>
  <thead><tr><th>If it is…</th><th>Put it in…</th></tr></thead>
  <tbody>
    <tr><td>Your own wish, in all your folders</td><td>Global CLAUDE.md (<code>~/.claude/CLAUDE.md</code>)</td></tr>
    <tr><td>Always true in this folder</td><td>Project CLAUDE.md</td></tr>
    <tr><td>Knowledge about brand, clients or product</td><td>Business Brain, with a pointer in CLAUDE.md</td></tr>
    <tr><td>A job with steps that you repeat</td><td>A skill (<code>.claude/skills/</code>)</td></tr>
    <tr><td>What you learned about one skill</td><td><code>learnings.md</code>, beside that skill</td></tr>
    <tr><td>A fact about this project that only you need, or that ends some day</td><td><code>CLAUDE.local.md</code> in the folder, with the end date in the line</td></tr>
    <tr><td>A small correction that would be nice to keep</td><td>Auto-memory: say "remember this", and Claude writes the note</td></tr>
  </tbody>
</table>
<h3>Six examples from Kedash</h3>
<ul>
  <li>"Short answers in British English, please." <strong>Global CLAUDE.md</strong>. It is your taste and holds everywhere.</li>
  <li>"Prices come only from prices.csv." <strong>Project CLAUDE.md</strong>. It is always true here.</li>
  <li>The four-page voice guide. <strong>Business Brain</strong>. Long, and only needed for texts.</li>
  <li>The seven steps of the Friday report. <strong>Skill</strong>. The same job every week.</li>
  <li>"The report counted closed tickets twice, so filter first." <strong>learnings.md</strong> of that skill.</li>
  <li>"I answer Jordan's tickets until 30 May." <strong>CLAUDE.local.md</strong>, with the date. Only you need it, and you can see the line and delete it on 31 May.</li>
</ul>
<p>Why not auto-memory for that last one? Auto-memory is Claude's notebook, not yours. Claude decides what is worth a note, and nothing removes it when the date has passed.</p>
<h3>Two mistakes that everyone makes</h3>
<p><strong>The voice guide in CLAUDE.md.</strong> It is long, and most jobs don't need it. Write one line that points to it.</p>
<p><strong>Work steps in CLAUDE.md.</strong> Ten steps for the Friday report are in the way for the other four days. Make a skill of them.</p>
<h3>The test</h3>
<p>Before you add a line to CLAUDE.md, ask: "Does this help with <em>almost every</em> job in this folder?" If not, it belongs somewhere else.</p>
<div class="callout"><strong>Not sure?</strong> Ask Claude: <code>Read my CLAUDE.md. Which lines are only useful for one kind of job, and where should they go?</code></div>
<p><strong>When to break the rule:</strong> if colleagues also need to know a temporary fact. They cannot see your <code>CLAUDE.local.md</code>. Then put it in the project CLAUDE.md with the end date, and delete it afterwards.</p>`,
        check: {
          question: 'In this project you only work mornings until 30 May, and only your own Claude needs to know. Where should that fact live?',
          options: [
            'Project CLAUDE.md: it is a permanent project rule',
            'Global CLAUDE.md: it applies to all of your projects',
            'A skill: it is a workflow that you will run again',
            '`CLAUDE.local.md`: with the end date in the line',
          ],
          correctIndex: 3,
          explanation: 'Only you need it, and only in this project, so it goes in your own file there, where you can see it and delete it. Auto-memory is Claude\'s notebook: Claude decides what it writes down.',
        },
      },
    ],
    practicalTest: {
      id: 'ch04-test',
      outcome: 'After this chapter you can decide where a piece of knowledge belongs, so that Claude has it when it needs it and not before.',
      scenarioType: 'jira', scenarioFrom: 'Dele Okafor', scenarioRole: 'Knowledge Base Manager', scenarioAvatar: '🧑‍💼',
      scenario: 'KEDASH-CX-19 · Where does it belong?\n\nWe want Claude to remember seven things. For each one, tell me which memory layer it belongs in, and why, in one short line. The layers: **User** (your own CLAUDE.md, for everything you do), **Project** (the CLAUDE.md of this folder), **Business Brain**, or **Skill**.\n\n{items}\n\nAbout our biggest customers: those names are extremely important to the CEO. Personally.',
      task: 'Sort the seven items into the four layers and save your list as `memory-layers.md`.',
      freshOnFail: true,
      slots: {
        items: ['1. In this folder, replies follow the files in `templates`\n2. Our brand voice guide, four pages\n3. How to handle a disputed payment, every time one comes in\n4. Here, cancellations go to #cx-escalations\n5. Who our six biggest customers are and what bothers them\n6. You like short answers in British English, whatever you work on\n7. How the weekly customer update is written', '1. How to welcome a new customer, from the first call to the first invoice\n2. You want dates written as 24 December, in everything you do\n3. Who our six biggest customers are and what bothers them\n4. Nobody changes `prices.csv` in this folder without asking\n5. How to check an invoice against an order\n6. New drafts go in the folder `drafts`, next to this one\n7. What our product names mean, and which ones are old', '1. The words we never use with customers, and why\n2. File names in this folder start with the date\n3. How to prepare the Monday meeting\n4. You read on a small screen and always want short lines\n5. How to turn a complaint into a help page\n6. Who our six biggest customers are and what bothers them\n7. Replies written here end with the ticket number'],
        project: ['14', '46', '27'],
        brain: ['25', '37', '16'],
        skill: ['37', '15', '35'],
        user: ['6', '2', '4'],
      },
      steps: [
        { do: 'Decide for yourself first, without asking Claude. Write one line for each item: its number, the layer, and your reason. Then send all seven lines to Claude in one message, and tell it to save them word for word as `memory-layers.md` in this folder.', see: '`memory-layers.md` with your seven lines. Nothing was corrected and nothing was added.', by: [1, 2, 3, 4, 5] },
      ],
      hint: 'The table in the lesson "What Belongs Where" asks the same question of every item: when does Claude need this?',
      stuck: [
        { when: 'Claude changes your answers, or starts to give advice.', fix: 'Say that it must only save your lines, word for word.' },
        { when: 'The file ends up in another place.', fix: 'Claude also has a memory of its own. Say that you want an ordinary file in the folder `kedash-support`.' },
        { when: 'One group is wrong.', fix: 'Read the lesson "What Belongs Where" again before the next try. You get other items then, so learn the question and not the numbers.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 475,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Show these files word for word: memory-layers.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'memory-layers.md', re: '^\\W*[1-7]\\W+(user|global|personal|project|business brain|brain|skill)\\b\\W+[^\\n]{15,}', min: 7 }, weight: 2, description: 'Seven items, each with a layer and a reason', improvement: 'Each line needs the number, then the layer, then a reason of a few words.' },
        { type: 'part', value: { part: 'memory-layers.md', re: '^\\W*[{project}]\\W+project\\b', min: 2 }, weight: 2, description: 'What only holds in this folder is in the right layer', improvement: 'You put something that only matters here in another layer. Which layer is read only in this folder?' },
        { type: 'part', value: { part: 'memory-layers.md', re: '^\\W*[{brain}]\\W+(business )?brain\\b', min: 2 }, weight: 2, description: 'What the company knows is in the right layer', improvement: 'Some knowledge about the company sits in a layer where it is always loaded, or where nobody looks for it.' },
        { type: 'part', value: { part: 'memory-layers.md', re: '^\\W*[{skill}]\\W+skill\\b', min: 2 }, weight: 2, description: 'Jobs that come back are in the right layer', improvement: 'Some items describe how a job is done. When does Claude need them?' },
        { type: 'part', value: { part: 'memory-layers.md', re: '^\\W*[{user}]\\W+(user|global|personal)\\b' }, weight: 2, description: 'What is about you is in the right layer', improvement: 'One item follows you into every folder.' },
      ],
      exemplar: '<p>Seven lines. Each reason says when Claude needs the item, not what the item is about.</p>',
    },
    theoreticalTest: {
      id: 'ch04-test-mcq', passThreshold: 80, xpReward: 475, drawCount: 6,
      questionPool: [
        {
          id: 'ch04-q01', type: 'single',
          prompt: 'Why does it help to spread what Claude should know over several layers?',
          options: [
            'Claude can only open files that are shorter than one page',
            'Each session loads what it needs, and not everything at once',
            'Each colleague then has a layer that the others cannot see',
            'Claude compares the layers, and it corrects the mistakes itself',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "The Five Memory Layers": some layers are loaded in every session, others only when a task needs them. You get the right information without paying for all of it each time.',
        },
        {
          id: 'ch04-q02', type: 'multi',
          prompt: 'Which of these are loaded completely in every session of a project?',
          options: [
            'The files in the Business Brain',
            'Your own <code>~/.claude/CLAUDE.md</code>',
            'The full text of each skill',
            'The project\'s <code>./CLAUDE.md</code>',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "The Five Memory Layers": both CLAUDE.md files are always there, so keep them short. The Business Brain and the full skills load only when a task needs them.',
        },
        {
          id: 'ch04-q03', type: 'single',
          prompt: 'You ask Claude to correct one phone number. Does it load your brand guide from the Business Brain?',
          options: [
            'Yes, because Claude reads that folder in every session',
            'Yes, because each text change needs the brand voice',
            'No, because that folder is only a backup for your team',
            'No, because it opens those files when a task needs them',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "The Five Memory Layers": CLAUDE.md points to the Business Brain, and Claude opens a file from it when it is useful. A phone number needs no brand guide.',
        },
        {
          id: 'ch04-q04', type: 'single',
          prompt: 'You have 20 skills, and today you use none of them. What do they cost you in this session?',
          options: [
            'Only their names and short descriptions',
            'The full text of all 20 skills',
            'Nothing, because unused skills are hidden',
            'A fixed price for each installed skill',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "The Five Memory Layers": Claude sees a short list, so it knows what exists. The full text of a skill loads only when you use it.',
        },
        {
          id: 'ch04-q05', type: 'single',
          prompt: 'What makes auto-memory different from the other four layers?',
          options: [
            'It is kept online, while the others are on your computer',
            'It is the only one that Claude reads at the start',
            'It is written by Claude, while you write the others',
            'It is shared with the team, while the others are private',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "The Five Memory Layers": Claude notes your corrections and useful facts there by itself. You can read those notes and correct them.',
        },
        {
          id: 'ch04-q06', type: 'single',
          prompt: 'You want short answers in British English, in every project you ever open. Where do you write that?',
          options: [
            'In the <code>CLAUDE.md</code> of each project',
            'In your own <code>~/.claude/CLAUDE.md</code>',
            'In a skill with the name <code>/british</code>',
            'In the Business Brain, under <code>brand/</code>',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "What Belongs Where": this is your own wish, and it holds everywhere. Your global CLAUDE.md applies to all your projects and does not affect colleagues.',
        },
        {
          id: 'ch04-q07', type: 'single',
          prompt: 'You have ten fixed steps for writing the monthly report. Where do they belong?',
          options: [
            'In a skill: you repeat the steps, but only once a month',
            'In CLAUDE.md: Claude must know the steps at all times',
            'In auto-memory: Claude picks up the steps while you work',
            'In your first message: the steps are different every time',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "What Belongs Where": a job with fixed steps is a skill. It takes up almost no space until you run it.',
        },
        {
          id: 'ch04-q08', type: 'multi',
          prompt: 'Which of these are mistakes?',
          options: [
            'One line in CLAUDE.md that says where the brand guide is',
            'The whole brand guide, pasted into CLAUDE.md',
            'Your own language choice, in your global CLAUDE.md',
            'A ten-step work process, written out in CLAUDE.md',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "What Belongs Where": long guides belong in the Business Brain, and step lists belong in skills. In CLAUDE.md they take up space in every session.',
        },
        {
          id: 'ch04-q09', type: 'single',
          prompt: 'You are about to add a line to CLAUDE.md. Which question tells you whether it belongs there?',
          options: [
            'Could Claude find this out by itself, with enough time?',
            'Would my colleagues have written this line the same way?',
            'Is this line shorter than the other lines in the file?',
            'Is this still useful when I do a completely different task?',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "What Belongs Where": CLAUDE.md is loaded for every task. If a line only helps with one kind of task, put it in a skill or a Business Brain file.',
        },
        {
          id: 'ch04-q10', type: 'single',
          prompt: 'Your report skill once left out the totals, and you repaired it. Where do you note what you learned?',
          options: [
            'In CLAUDE.md, so that each session starts with it',
            'In the Business Brain, with your product decisions',
            'In <code>learnings.md</code>, beside that skill',
            'In your next prompt, and in every prompt after that',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "What Belongs Where": this history is only about that skill. The next person who changes the skill reads <code>learnings.md</code> first.',
        },
        {
          id: 'ch04-q11', type: 'single',
          prompt: 'In a chat you tell Claude: "Stop ending each answer with a summary." Which layer is made for such corrections?',
          options: [
            'Auto-memory, where Claude notes it for next time',
            'The Business Brain, next to your company\'s tone',
            'A skill that you run at the end of every answer',
            'The project CLAUDE.md, so that the whole team gets it',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "What Belongs Where": Claude saves corrections in auto-memory, so you should not have to say them twice. Check now and then what it wrote down.',
        },
      ],
    },
  },

  // ── Chapter 9 ─────────────────────────────────────────────────────────────
  {
    id: 'ch07',
    title: 'Token Efficiency & Sessions',
    subtitle: 'Chapter 9: Keep long conversations short and cheap',
    icon: '🪙',
    xpReward: 360,
    lessons: [
      {
        id: 'ch07-l01', title: 'Understanding the Context Window Budget', xpReward: 90, videos: [{"title": "Context Window Management in Claude Code | CampusX", "channel": "CampusX", "url": "https://www.youtube.com/watch?v=lN5tLx2_7HQ"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Every Word Costs</h2>
<div class="term-shot" data-shot="ch07-l01"><div class="term-shot-bar"><span class="ts-dot ts-r"></span><span class="ts-dot ts-y"></span><span class="ts-dot ts-g"></span><span class="term-shot-title">Terminal: claude</span></div><div class="term-shot-body"><span class="ts-cy">&gt;</span> /cost

Estimated cost:        $0.42
Total duration (API):  4m 12s
Total code changes:    142 lines added, 38 lines removed
Usage by model:
  ${FACTS[FACTS.defaultModelKey].id}:  4.6k input, 9.8k output,
  <span class="ts-ok">289.1k cache read</span>, 14.2k cache write

<span class="ts-ok">Prompt cache (main):   12 requests · 91% of input tokens from cache</span></div><div class="term-shot-cap">Simplified screen. Yours will look a little different.</div></div>
<p>The <strong>context window</strong> is Claude's desk: everything in this conversation lies on it (Chapter 6). Its size is measured in <strong>tokens</strong>, which are pieces of words. ${FACTS.opus.name}, ${FACTS.sonnet.name} and ${FACTS.haiku.name} all have room for 1,000,000 of them. Claude Code normally tidies up at about 400,000.</p>
<p>That is a lot. But each time you press Enter, Claude goes through the whole desk again. A full desk makes answers slower, dearer and often worse.</p>
<h3>What takes up space</h3>
<ul>
  <li>The whole conversation so far, including Claude's own answers</li>
  <li>Every file Claude opened. A word is ${FACTS.tokens.perWord}, so a report of 8,000 words is around 14,000 tokens</li>
  <li>Your CLAUDE.md, in every session</li>
  <li>The skills you used</li>
</ul>
<h3>What happens when it gets full</h3>
<p>Claude Code then shortens the older part of the conversation. Something always gets lost, and it is often a small rule from the beginning. Repeat what matters, or keep it in CLAUDE.md.</p>
<h3>The discount: prompt caching</h3>
<p>The part of the conversation that hasn't changed is kept ready for a while. This is the <strong>cache</strong>, and it works by itself. Text from the cache costs only <strong>${FACTS.cache.readPct.replace('–', ' to ')} of the normal price</strong>. It stays ready for <strong>${FACTS.cache.subscriptionTtl}</strong> in the main conversation if you have a Claude subscription, and for <strong>${FACTS.cache.otherTtl}</strong> if you pay by use (API key or usage credits).</p>
<p>An example: you ask six questions about one long contract.</p>
<ul>
  <li><strong>All in one hour:</strong> the contract is paid in full once, then five times at a big discount.</li>
  <li><strong>Spread over the day:</strong> after each long break it counts in full again.</li>
</ul>
<p>With a subscription you don't get a bill for this, but it uses up your limit faster.</p>
<h3>The model matters too</h3>
<p>The same text costs about ${FACTS.ratio.opusToHaiku} times as much on ${FACTS.opus.name} as on ${FACTS.haiku.name}. Simple, repeated work belongs on the cheap model (Chapter 12).</p>
<h3>Check it</h3>
<p><code>/usage</code> (or <code>/cost</code>) shows what you have used, and <code>/context</code> shows what is on the desk right now. Look for the line "Prompt cache": a high percentage "from cache" is good news. With a subscription, the dollar figure is only an estimate, not your bill.</p>
<div class="callout"><strong>Common mistake.</strong> Saying "read the whole folder first" to be thorough. Most of it is noise for your job, and you pay for it with every message.</div>
<p><strong>When not to worry:</strong> for a short question. Saving tokens there costs you more time than it is worth.</p>`,
        check: {
          question: 'You use an API key. You ask a question, wait 20 minutes, then ask another. Why does the second one cost more than if you had asked right away?',
          options: [
            'Claude reads every project file again after a break',
            'The cache expired, so the context costs full price again',
            'You also pay for the time that the session is idle',
            'Claude moves to a more expensive model after a break',
          ],
          correctIndex: 1,
          explanation: `With an API key the cache lives for ${FACTS.cache.otherTtl}. Questions asked close together reuse it at a big discount.`,
        },
      },
      {
        id: 'ch07-l02', title: 'When to Use /clear', xpReward: 90, videos: [{"title": "Context Window Management in Claude Code | CampusX", "channel": "CampusX", "url": "https://www.youtube.com/watch?v=lN5tLx2_7HQ"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>The Fresh Start</h2>
<p><code>/clear</code> empties the desk. Claude goes on as if you had just opened it. Your files stay as they are, CLAUDE.md is read again, and the old conversation is still saved: <code>/resume</code> brings it back.</p>
<h3>When to use it</h3>
<ul>
  <li><strong>You change to another job.</strong> The invoices are done, now comes the newsletter.</li>
  <li><strong>The session went wrong.</strong> Claude started from a wrong idea and keeps coming back to it.</li>
  <li><strong>The answers get worse</strong> after a long session.</li>
</ul>
<h3>An example: a session gone wrong</h3>
<p>Claude thinks that "Q4" means October to December. At Kedash the year starts in April, so Q4 is January to March. You have corrected it three times, and the wrong months are all over the conversation. Don't correct it a fourth time. Clear it, and start with what you have learned:</p>
<pre><code>/clear

Summarise sales.csv for Q4. At Kedash, Q4 is January to March.
Show the total per month and compare it with last year.</code></pre>
<p>The new conversation contains the right definition and none of the wrong ones. That usually works better than any correction.</p>
<h3>Before you clear</h3>
<p>Is there something you still need? Ask first: <code>Sum up in five lines what we decided and what is still open.</code> Copy that, type <code>/clear</code>, and paste it as your first message.</p>
<h3>When NOT to use it</h3>
<ul>
  <li>In the middle of a job. Claude would lose the decisions it still needs. If the session is only getting long, use <code>/compact</code>, the next lesson.</li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Thinking that <code>/clear</code> undoes something. It clears the talk, not the work. Files that Claude changed stay changed. To undo edits, use <code>/rewind</code> (Chapter 4), and use it <em>before</em> you clear.</div>`,
        check: {
          question: 'You ran `/clear`, then remember that you need something from the old conversation. Is it gone?',
          options: [
            'No: `/resume` opens that conversation again',
            'Yes: `/clear` deletes the conversation for good',
            'No: `/compact` brings back a summary of it',
            'Yes, unless you ran `/cost` before you cleared',
          ],
          correctIndex: 0,
          explanation: '`/clear` gives you an empty context, but the old conversation is still saved.',
        },
      },
      {
        id: 'ch07-l03', title: '/compact and Summaries', xpReward: 90, videos: [{"title": "Context Management in Claude Code", "channel": "Claude", "url": "https://www.youtube.com/watch?v=eW3oTyfeWZ0"}],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Shorten and Go On</h2>
<p>You are halfway through a long job, and the conversation is getting heavy. <code>/clear</code> would throw away too much. <code>/compact</code> replaces the long history with a summary: what was decided, and where the work stands. Then you simply go on.</p>
<h3>Tell it what to keep</h3>
<p>You have spent an hour on the yearly report. You tried three layouts, and you agreed on how to count the tickets. Type:</p>
<pre><code>/compact Keep how we count tickets and the final layout.
Drop the two layouts that we rejected.</code></pre>
<p>Without your hint, Claude chooses by itself what matters. With it, you decide.</p>
<h3>/compact or /clear?</h3>
<table>
  <thead><tr><th></th><th>/compact</th><th>/clear</th></tr></thead>
  <tbody>
    <tr><td>Does Claude still know the job?</td><td>Yes, as a summary</td><td>No</td></tr>
    <tr><td>How much space do you get?</td><td>A lot</td><td>All of it</td></tr>
    <tr><td>Best for</td><td>The same job, going on</td><td>A new job, or a restart</td></tr>
  </tbody>
</table>
<p>Claude Code also does this by itself when the conversation gets long, at about 400,000 tokens. Doing it yourself is better, because you pick a calm moment and you say what to keep.</p>
<h3>Check what is left</h3>
<p>Ask afterwards: <code>What are we doing, and what did we decide?</code> If something is missing, say it now.</p>
<div class="callout"><strong>Common mistake.</strong> Trusting the summary with an important detail. Any summary can lose one. Put decisions that matter in a file: <code>Write our counting rules in report-notes.md.</code> A file does not forget.</div>
<p><strong>When not to use it:</strong> just before you change to another job. A short version of yesterday's work is still yesterday's work. Then <code>/clear</code> is right.</p>`,
        check: {
          question: 'You have worked on the price list for an hour and the session is long. You want to keep the decisions, not the dead ends. What do you type?',
          options: [
            '`/clear Keep the price decisions, drop the failed tries`',
            '`/compact`, and then `/clear` to remove the dead ends',
            '`/compact Keep the price decisions, drop the failed tries`',
            '`/resume`, and then pick the session from before the failed tries',
          ],
          correctIndex: 2,
          explanation: 'The text after `/compact` tells Claude what the summary should focus on. `/clear` empties the context, so running it afterwards throws the summary away.',
        },
      },
      {
        id: 'ch07-l04', title: 'Structuring Long Sessions', xpReward: 90, videos: [],
        lastVerified: '2027-01-01',
        verifiedAgainstVersion: 'v2.1.358',
        content: `<h2>Big Jobs Over Several Days</h2>
<p>Some jobs don't fit in one sitting: the yearly report, or a clean-up of 300 help pages. If you keep one conversation open for a week, Claude slowly loses the thread. Give the job a structure instead.</p>
<h3>1. One session, one goal</h3>
<p>Not "the yearly report", but "chapter 2 of the yearly report". When it is done, use <code>/clear</code>.</p>
<h3>2. Name the files at the start</h3>
<p>Every file Claude opens stays on the desk for the rest of the session. So say which ones it needs:</p>
<pre><code>Use only tickets-2026.csv and report/chapter-2.md for this.
Don't read anything else.</code></pre>
<h3>3. Keep the state in a file</h3>
<p>This is the trick for jobs over several days. Before you stop, type:</p>
<pre><code>Write report/status.md: what is done, what is next, and which
decisions we made. Half a page at most.</code></pre>
<p>The next morning you start a new session with one line:</p>
<pre><code>Read report/status.md and go on with the next step.</code></pre>
<p>Claude knows where you were, and the desk is almost empty. A colleague can take over with the same file.</p>
<h3>The checklist</h3>
<ul>
  <li>Does this session have one clear goal?</li>
  <li>Is something from another job still in it? <code>/clear</code></li>
  <li>Is it getting long, but the job is not finished? <code>/compact</code></li>
  <li>Does anything exist only in the conversation? Put it in a file.</li>
</ul>
<div class="callout"><strong>Common mistake.</strong> Going on with yesterday's session because it "knows everything". It also knows every wrong turn. After a night the discount from the cache is gone as well, so on any plan the long history counts in full again.</div>
<p><strong>When not to do this:</strong> for a job you finish before lunch. Then a status file is only extra work.</p>`,
        check: {
          question: 'Your task needs two billing files, but Claude keeps opening others and the session grows. What do you tell it?',
          options: [
            'Read the whole project once, so you never have to again',
            'Keep reading, but give me shorter answers from now on',
            'Open whatever you like, as long as you close it afterwards',
            'Use only these two files, and don\'t read anything else',
          ],
          correctIndex: 3,
          explanation: 'Every file Claude reads stays in the context. Naming the files at the start keeps the session lean.',
        },
      },
    ],
    practicalTest: {
      id: 'ch07-test',
      outcome: 'After this chapter you can see how full a session is, and choose between going on, /compact and /clear.',
      scenarioType: 'slack', scenarioFrom: 'Marcus Webb', scenarioRole: 'IT Setup Lead', scenarioAvatar: '👨‍💻',
      scenario: 'Hey, watching the support team\'s Claude usage. Sessions get bloated, by lunch they\'re at 80% context. Try it yourself in `kedash-support`: work a little, look at how full the session is with `/context`, clear it, and look again.\n\nThen tell me what you would do in these three moments, `/clear`, `/compact` or just go on, and why:\n\n{moments}\n\nOne more thing. I\'ve watched one login for three years. Long sessions, all night, never cleared. Do it better.',
      task: 'Measure a session before and after `/clear`, decide three cases, and save it all as `session-notes.md`.',
      freshOnFail: true,
      slots: {
        moments: ['A. The newsletter is finished. Now you start on the invoices.\nB. You are halfway through the yearly report. The session is at 85% and Claude gets slow.\nC. The session is at 10%. You have one more question about the letter you are both looking at.', 'A. You are comparing five contracts and two are done. The session is nearly full.\nB. The letter is almost ready and the session is at 12%. You want one sentence changed.\nC. Claude believes that the year ends in December. You have corrected it three times, and it keeps coming back.', 'A. The session is at 15%. You want to know what Claude meant in its last answer.\nB. Yesterday you two planned a party in this window. Today you write to a customer.\nC. Forty tickets are sorted, sixty to go, by rules you worked out together. The session is at 80%.'],
        clear: ['A', 'C', 'B'],
        compact: ['B', 'A', 'C'],
        on: ['C', 'B', 'A'],
      },
      steps: [
        { do: 'Give the session some work: ask Claude to read every file in this folder and to tell you what each one is for. Then type `/context`, and copy the line with the total number of tokens.', see: 'A line with two numbers: what is used, and how much room there is.', by: [1] },
        { do: 'Type `/clear`, then `/context` again. Copy the new line.', see: 'A smaller first number. It is not zero: Claude always brings its own instructions and your `CLAUDE.md`.', by: [2] },
        { do: 'Have it all saved as `session-notes.md`: the word Before with your first line, the word After with your second line, and then A, B and C. For each, write your choice first and then your reason.', see: '`session-notes.md` with two real lines and three decisions of your own.', by: [1, 2, 3, 4, 5] },
      ],
      hint: 'Ask one question in each case: does Claude still need what was said in this session? The lesson "/compact and Summaries" has a table.',
      stuck: [
        { when: 'You can\'t copy from the terminal.', fix: 'Select the line with the mouse. On Windows, press Enter or the right mouse button. On a Mac, press Cmd+C.' },
        { when: 'The two numbers are almost the same.', fix: 'The session had too little to read. Ask Claude to read all files first, and look again.' },
        { when: 'A decision is marked wrong.', fix: 'Think about what gets lost with your choice, and whether you still need it. The next try has other cases.' },
      ],
      minLength: 0, passThreshold: 80, xpReward: 500,
      evidence: { accept: ['headless-run'], prompt: 'claude -p "Show these files word for word: session-notes.md. Put each one between a line === its name === and a line === end ===. Write MISSING if a file is not there. Do not change any file. End with the code {nonce}." --output-format json' },
      criteria: [
        { type: 'part', value: { part: 'session-notes.md', re: ['before[\\s\\S]{0,300}?\\d[\\d.,]*\\s*[km]?\\s*(/|of\\b|tokens)', 'after[\\s\\S]{0,300}?\\d[\\d.,]*\\s*[km]?\\s*(/|of\\b|tokens)'] }, weight: 2, description: 'Both lines from /context are in it', improvement: 'Copy the whole line with the tokens, both times.' },
        { type: 'part', value: { part: 'session-notes.md', less: ['after', 'before'] }, weight: 1, description: 'The session was smaller after /clear', improvement: 'Did you copy the second line after `/clear`?' },
        { type: 'part', value: { part: 'session-notes.md', re: '^\\W*{clear}\\b\\W+/?clear\\b\\W+[^\\n]{15,}' }, weight: 2, description: 'You clear when the old talk is no longer needed', improvement: 'In one case nothing in the old conversation helps any more, or it gets in the way. Look for it again.' },
        { type: 'part', value: { part: 'session-notes.md', re: '^\\W*{compact}\\b\\W+/?compact\\b\\W+[^\\n]{15,}' }, weight: 2, description: 'You compact when the same job goes on in a full session', improvement: 'In one case Claude still needs what you decided, but there is no room.' },
        { type: 'part', value: { part: 'session-notes.md', re: '^\\W*{on}\\b\\W+(just )?(go(ing)? on|carry on|continue|nothing|keep going)\\b\\W+[^\\n]{15,}' }, weight: 2, description: 'You leave a session alone when there is no problem', improvement: 'In one case there is nothing to solve. Write "go on" and your reason.' },
      ],
      exemplar: '<p>Two real lines from <code>/context</code>, and three choices. Each reason says what Claude would lose or keep.</p>',
    },
    theoreticalTest: {
      id: 'ch07-test-mcq', passThreshold: 80, xpReward: 500, drawCount: 6,
      questionPool: [
        {
          id: 'ch07-q01', type: 'single',
          prompt: 'At nine you typed a rule. Now it is noon, you have opened 60 files with Claude, and the rule is forgotten. All current models have a very large window. Why did it happen anyway?',
          options: [
            'The window is large only at night, when fewer people use Claude',
            'The rule was too short, and Claude keeps only the long messages',
            'Claude forgets each message after an hour, on every plan',
            'Even a large window fills up, and early details fade among the rest',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Understanding the Context Window Budget": a big desk is still a messy desk when it is full. Keep a rule that must hold in CLAUDE.md, and start a new session for a new job.',
        },
        {
          id: 'ch07-q02', type: 'multi',
          prompt: 'Which of these use up space in your context window?',
          options: [
            'Files in your folder that Claude has not opened',
            'The answers that Claude gives you',
            'The full text of each file that Claude reads',
            'Conversations that you closed last week',
            'Your CLAUDE.md, in every session',
          ],
          correctIndexes: [1, 2, 4],
          explanation: 'Lesson "Understanding the Context Window Budget": everything in the current conversation counts. Files that nobody opened and other sessions do not.',
        },
        {
          id: 'ch07-q03', type: 'single',
          prompt: 'Claude Code shortened a very long conversation. Now Claude forgets a detail from the beginning. Why?',
          options: [
            'A summary is shorter than the original, so details get lost',
            'Claude Code has a fault, which an update will repair for you',
            'Claude saves old details in a file and has to load it first',
            'Your plan only keeps the messages from the last few hours',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "Understanding the Context Window Budget": shortening always drops something. Repeat the important rules, or keep them in a file such as CLAUDE.md.',
        },
        {
          id: 'ch07-q04', type: 'single',
          prompt: 'Claude reads the same long file again a few minutes later, from the cache. What do you pay for that?',
          options: [
            'Nothing, because you already paid for that file',
            'Between 50% and 75% of the normal price',
            'About ' + FACTS.cache.readPct.replace('–', ' to ') + ' of the normal price',
            'The normal price, because a file is a file',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "Understanding the Context Window Budget": text from the cache costs only a small part of the normal price. That is why one busy hour is cheaper than the same work spread over a day.',
        },
        {
          id: 'ch07-q05', type: 'single',
          prompt: 'You have a Claude subscription and take a 20-minute coffee break. What happens to the cache of your main conversation?',
          options: [
            'It is gone, because a cache lives for 5 minutes on any plan',
            'It is still there, because on a subscription it lasts ' + FACTS.cache.subscriptionTtl,
            'It is gone, because it is emptied when you stop typing',
            'It is still there, because a cache is kept until the next day',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "Understanding the Context Window Budget": a subscription keeps the main conversation in the cache for ' + FACTS.cache.subscriptionTtl + '. With an API key it is ' + FACTS.cache.otherTtl + ', so there a coffee break costs you the discount.',
        },
        {
          id: 'ch07-q06', type: 'single',
          prompt: 'You give the same short text to Haiku and to Opus. How do the input prices compare?',
          options: [
            'Opus costs the same, but it takes longer',
            'Opus costs about 2 times as much',
            'Opus costs about 5 times as much',
            'Opus costs about ' + FACTS.ratio.opusToHaiku + ' times as much',
          ],
          correctIndexes: [3],
          explanation: 'Lesson "Understanding the Context Window Budget": ' + FACTS.opus.name + ' costs about ' + FACTS.ratio.opusToHaiku + ' times as much as ' + FACTS.haiku.name + '. Simple, repeated work belongs on the cheap model.',
        },
        {
          id: 'ch07-q07', type: 'multi',
          prompt: 'When is <code>/clear</code> a good idea?',
          options: [
            'You are halfway through a report and still need the numbers',
            'You finished the report and now start on the newsletter',
            'You want Claude to remember what you just decided',
            'Claude is confused and keeps building on a wrong idea',
          ],
          correctIndexes: [1, 3],
          explanation: 'Lesson "When to Use /clear": use it between tasks, or when a session has gone wrong. In the middle of a task you would lose what Claude still needs.',
        },
        {
          id: 'ch07-q08', type: 'single',
          prompt: 'You are in the middle of a big task, and the conversation has become very long. You still need the earlier decisions. What do you run?',
          options: [
            '<code>/compact</code>, which keeps a summary',
            '<code>/clear</code>, which gives you an empty start',
            '<code>/rewind</code>, which goes back to the start',
            '<code>/exit</code>, which saves and closes the session',
          ],
          correctIndexes: [0],
          explanation: 'Lesson "/compact and Summaries": it replaces the long history with a summary of the decisions and the state of the work. You carry on with more room.',
        },
        {
          id: 'ch07-q09', type: 'single',
          prompt: 'You want to run <code>/clear</code>, but three facts must survive. What do you do?',
          options: [
            'Run <code>/usage</code> first, because it saves the facts for later',
            'Run <code>/clear</code>, and ask Claude which facts it still knows',
            'Write them down, and paste them into the first new message',
            'Run <code>/clear</code> twice, because the first run keeps the facts',
          ],
          correctIndexes: [2],
          explanation: 'Lesson "When to Use /clear": the new conversation starts empty. A short summary in your first message gives Claude exactly what it needs, without the old noise.',
        },
        {
          id: 'ch07-q10', type: 'multi',
          prompt: 'Which questions help you keep a long session lean?',
          options: [
            'Does this session have one clear goal?',
            'Has Claude read the whole folder yet?',
            'Is there still old talk from another task in here?',
            'Did I use the most powerful model for everything?',
            'Is it getting long without any progress?',
          ],
          correctIndexes: [0, 2, 4],
          explanation: 'Lesson "Structuring Long Sessions": one goal, no leftovers from other tasks, and <code>/compact</code> when it drags on. Reading everything only fills the context.',
        },
        {
          id: 'ch07-q11', type: 'single',
          prompt: 'You made an important decision early in the session, and now you want to run <code>/compact</code>. What is wise?',
          options: [
            'Trust the summary, because it keeps every decision word for word',
            'Write the decision in a note as well, in case the summary drops it',
            'Repeat the decision ten times, so that the summary picks it up',
            'Wait until the context is full, because the summary is better then',
          ],
          correctIndexes: [1],
          explanation: 'Lesson "/compact and Summaries": even a good summary can lose a detail. What really matters should also stand in a note or a file.',
        },
      ],
    },
  },

];
