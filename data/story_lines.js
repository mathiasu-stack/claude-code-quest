// story_lines.js — Kedash Protocol dialogue overrides (SYS-02 data, Act I copy).
//
// Tier-keyed override channel for NPC dialogue. For each map, the highest
// tier key (T0, T1, …) that is <= the player's current story tier wins.
// Fields per NPC id:
//   promptLabel        — replaces the proximity prompt label text
//   greeting           — base intro of a generated teacher (TEACHER_GREETINGS
//                        below; the hand-built cast has theirs in play.js)
//   handoff            — [praise, lead-in] after the lesson, instead of one
//                        from STORY_HANDOFFS
//   introByTier        — replaces npc.intro (must still lead into lesson/test)
//   introAppendByTier  — appended (space-separated) to the resolved intro
//   Both accept a plain string or { text, sting: true } — sting marks the
//   line for the AUDIO-01 anomaly swell (max 3 lines game-wide; keep rare)
//   nextHintByTier     — replaces npc.nextHint in the done state
//   postPassOnceByTier — shown once as dialogue body after the NPC's test is
//                        newly passed; string, or { text, speakerName,
//                        speakerRole, speakerPortrait } for a relayed speaker.
//
// HERO-01 — the player character's voice. Two channels:
//   - Any line OBJECT above may carry heroReply ("spoken") or heroThought
//     (internal — rendered italic, dimmer, no quotes). The hero beat plays
//     when the player advances (E / dismiss button) after that exact line,
//     so it can never fire against the wrong NPC text.
//   - Entry-level heroReplyByTier / heroThoughtByTier (tier-keyed like
//     introByTier) answer whatever intro rendered at that tier — used when
//     the NPC line lives in the play.js roster rather than here. Skipped
//     while a one-shot postPass beat is showing.
// Keep hero lines SHORT (one sentence, two max) and keyed to the same tier
// as the NPC line they answer — never spoil ahead of the player's tier.
//
// STAGE CUES: never write what a character does into the text ("(beat)", "(she
// nods)"): it would be printed. Write a cue in curly brackets where it happens and
// the 3D view acts it out: {pause} {nod} {lookdown} {turn:cooler} ... The list is in
// play/story/staging.js. The cues are taken out of the text at the end of this
// file. Round brackets are ordinary text a character says.
//
// Story copy lives here so play/play.js stays narrative-agnostic.

window.STORY_LINES = {

  // ——— Reception / Floor 1 ———

  linda: {
    introAppendByTier: {
      T0: {
        text: '"Your badge is ready — here. Oh, don\'t look so surprised. We print them when we\'re *confident*." {pause} "HR joke. We\'re famous for them."',
        heroReply: '"Ha! Good one. …It is a joke, right?"',
      },
    },
    nextHintByTier: {
      T0: '"Did I know your name before you said it? I\'m HR, sweetheart. Knowing names before people say them is the entire job."',
    },
    // After ch01 lesson is done — a brief catch-up, not a re-pitch.
    doneIntroByTier: {
      T0: '"Settling in, sweetheart? Don\'t forget — first lesson done, hundreds of small wins ahead. Drop by anytime you need the company line."',
      T2: '"Three weeks in and not one of your colleagues has remembered to thank me for the badge. I keep score, you know."',
      T6: '"You\'re showing me you\'re different. I like that. Don\'t change."',
      T7: '"I printed your very first badge. I\'d like to reprint this one myself — \'VP of AI\' is a lot of letters, but I\'ll make them fit." {pause}{nod} "I knew the day the ink dried, sweetheart. Knowing is the entire job."',
    },
  },

  kenji: {
    introByTier: {
      T0: {
        text: '"Yo. Kenji. You walk like the last— like a natural. Like a natural. Anyway: interface." Now that you\'ve poked at it, let me actually walk you through the interface so you know what every part does.',
        heroThought: 'Like the last what?',
      },
    },
    doneIntroByTier: {
      T0: '"You got the tour down. Cool. Cool cool cool." {tap}',
      T3: '{tap}"You\'ve been asking the right questions. Most people don\'t. {pause}Or they ask once and stop."',
      T7: '"You went all the way to the top. And you came back down to the IT bench to say hi to me." {pause}{nod} "Nobody who made it ever did that. That\'s how I knew it was finally gonna be you."',
    },
  },

  sarah: {
    postPassOnceByTier: {
      T1: {
        text: '"You did better than the last one." {pause}{shake} "Don\'t mention this. To anyone. Especially not to me."',
        heroThought: 'The last one. People here keep almost saying a name.',
      },
    },
    doneIntroByTier: {
      T7: '"I told you never to mention the \'last one.\' I can finally say it: there was one. Six, actually. You\'re the one who stayed long enough to be the last." {pause}{nod} "Better than all of them. I can say that part out loud now too."',
    },
  },

  ines: {
    introByTier: {
      // Pre-TWIST 1 (T0-T1): the new MICRO-CUTSCENE plays once on first
      // talk via pendingSceneFor → inesAnticipates. After it, this line
      // is the regular T0-T1 intro.
      T0: {
        text: '"You\'re the new one. {pause}You smell like the badge ink." {lookdown}',
        heroThought: 'She\'s coloring a floor plan. It\'s the floor I\'m on, and every room has a person\'s name on it.',
      },
      // Pre-TWIST 1 (T2): plants the clap count. Once ch04-test passes,
      // talking to her runs STORY_SCENES.twist1 instead of this intro;
      // after the scene the tier is 3 and the idle line below wins.
      T2: {
        text: '"Did you see your clapping party when you got promoted? I\'ve seen ten of those. They always clap eight times. Count next time. It\'s so weird."',
        sting: true,
        heroThought: 'Eight claps. I didn\'t count. Now I know I\'m going to.',
      },
      T3: '"Conversation Bingo. Wanna play? You always win now, it\'s less fun. It\'s still pretty fun."',
      // Post-pass idle swaps (COPY-04): the trial-of-trust pass (T6) and
      // the epilogue (T7, verbatim §5.5).
      T6: '"You keep going up and you keep coming back down. That\'s new. Nobody else came back down this many times." {spin} "I think you\'re almost done. Don\'t mess it up."',
      T7: {
        text: '"Mom\'s downstairs now. We\'re getting a real fish tank. With REAL fish, I checked."',
        heroReply: '"Count them for me when they arrive. You\'re the best counter in this building."',
      },
    },
  },

  aisha: {
    introAppendByTier: {
      // COPY-04: her one story duty — "the last person who sat here."
      T2: {
        text: '"Oh — and ignore the keybindings if they feel pre-worn. The last person who sat here had… preferences. Anyway! Not a thing. Forget I said it."',
        sting: true,
        heroThought: 'Pre-worn. Whose hands wore them in?',
      },
    },
    doneIntroByTier: {
      T0: '"You\'ve got the basics down. The fancy stuff is just more of the basics, stacked." {nod}',
      T2: '"You\'re using shortcuts I haven\'t shown you yet. That\'s either talent or familiarity. I love talent."',
      T7: '"The keybindings you inherited pre-worn? They\'re yours now — worn in by you. Leave them strange for whoever sits here next." {pause:900} "...if there\'s a next. Feels like maybe there doesn\'t have to be one anymore."',
    },
  },

  // Maya only exists as an NPC from the finale onward; this is her
  // §5.5 epilogue re-talk line at reception.
  maya: {
    introByTier: {
      T7: {
        text: '"Inbox is at zero. I don\'t know what to do with my hands."',
        heroReply: '"The lobby chairs spin really fast if you push hard. I have it on excellent authority."',
      },
    },
  },

  // The §5.5 epilogue arrival at the doors — intro lives in the play.js
  // roster, so the hero's answer uses the entry-level tier-keyed channel.
  newhire: {
    heroReplyByTier: {
      T7: '"It is. Welcome to Kedash Corp — everything here is real. As of this week."',
    },
  },

  // ——— Knowledge Library (chapter 7 beats, Act II) ———

  elena: {
    introByTier: {
      // THE mentor glitch — she calls the player a predecessor's name,
      // then corrects without blinking. Lesson lead-in preserved.
      T2: {
        text: '"Welcome to the Business Brain, Dana— {pause:1200}kid. Welcome to the Business Brain, kid. Elena. Doctor, technically." Forget prompt-engineering tricks — the real lever is centralised context. That\'s what a Business Brain is.',
        sting: true,
        heroThought: 'Dana. She didn\'t even blink. I would have blinked.',
      },
    },
    nextHintByTier: {
      T2: '"Did I call you something? I teach the same chapter to a lot of bright young people. The names compost. The material keeps."',
    },
    doneIntroByTier: {
      T7: '"I called you Dana, that first day. I remember your real name now." {pause} "Everyone\'s, actually. The names stopped composting the moment you fixed what this place was doing to them."',
    },
  },

  raj: {
    introAppendByTier: {
      T2: {
        text: '"Folder structure outlives staff structure. You\'d be amazed what a company can lose and still have great folders."',
        heroThought: 'What exactly did this company lose?',
      },
    },
  },

  noor: {
    postPassOnceByTier: {
      // T3-gated: only fires after TWIST 1 has been seen.
      T3: {
        text: '"Between us: this corner is the only place the actors don\'t bother performing in. Nobody performs for a librarian. That\'s why I asked to work here."',
        heroReply: '"Noted. This just became my favorite corner."',
      },
    },
  },

  // ——— Generated chapter mentors ———

  'auto-ch05-l01': {
    introByTier: {
      T1: {
        text: '"Today is specificity. There\'s a brief coming your way that\'s a good example: \'warm-but-technical.\' Very specific. Almost like someone\'s describing a *person* they miss, ha. Anyway."',
        heroThought: 'Who writes a brief that lonely?',
      },
    },
  },

  'auto-ch05-test': {
    introAppendByTier: {
      T1: {
        text: '"The brief comes from Jordan, in Support. Jordan\'s great, by the way. You\'ll never meet her — she\'s remote. Everyone here is sort of remote, when you think about it. Don\'t think about it."',
        heroThought: 'Don\'t think about it. …I\'m thinking about it.',
      },
    },
  },

  'auto-ch06-l04': {
    introByTier: {
      T1: '"Always read the diff. Files lie about how they got that way. There\'s an FAQ in your next ticket that\'s been wrong since before my time, and *nobody noticed?* In a support org? Files lie. Read the diff."',
    },
  },

  'auto-ch06-test': {
    postPassOnceByTier: {
      T1: {
        text: '"Oh — Marcus from IT pinged me. Says, quote, \'tell the new one: good ticket hygiene. Also tell them ticket numbers are load-bearing.\' No, I don\'t know what that means."',
        heroThought: 'Load-bearing for what?',
      },
    },
  },

  'auto-ch12-l03': {
    introByTier: {
      T1: '"Rule of thumb: the bigger the blast radius, the more you plan. Upstairs— {pause}management feels strongly about people who execute before they\'re trusted to."',
    },
  },

  'auto-ch12-test': {
    postPassOnceByTier: {
      T2: {
        text: '"Floor 2\'s open. Listen — the tests get… specific, up there. If a task ever feels like it was written for exactly one person in exactly one situation: it was. Do it well anyway. Someone reads every word you submit. *Every* word."',
        speakerName: 'Sarah Chen',
        speakerRole: 'Engineering Manager',
        speakerPortrait: '👩‍💼',
        heroThought: 'Every word. Who has that kind of time?',
      },
    },
  },

  // ——— Act II generated chapter mentors (COPY-02) ———

  'auto-ch11-l01': {
    introAppendByTier: {
      T2: '"Run /cost once a day. Money\'s real even when the org chart isn\'t— even when the org chart is *complicated*. We\'re a complicated org chart."',
    },
  },

  'auto-ch11-l04': {
    introAppendByTier: {
      T2: '"One workspace, one seat, sixteen weeks of training. Somebody is *very* invested in your hygiene. Take the compliment."',
    },
  },

  'auto-ch03-l02': {
    introAppendByTier: {
      T2: '"Context rots. Sessions forget. People too — a company can forget itself room by room and keep right on answering email. That\'s why we write things down. Write things down."',
    },
  },

  'auto-ch03-l04': {
    introAppendByTier: {
      T2: '"A CLAUDE.md is how a team remembers. Ours is how a team *would* remember. If. Anyway — subjunctive case, don\'t worry about it. ~20 to 30 lines, ruthless."',
    },
  },

  'auto-ch04-l01': {
    introAppendByTier: {
      T2: '"User memory, project memory, business brain, skills, auto-memory. Five layers. People are a sixth layer, but people leave, so we don\'t count people. Management *specifically* told me not to count people."',
    },
  },

  'auto-ch04-test': {
    postPassOnceByTier: {
      // The TWIST 1 handoff. Keyed T2 deliberately: at the moment the
      // pass lands the tier is still 2 (T3 requires the twist1 scene,
      // which this line sends the player toward) — a T3 key would
      // never fire at the handoff moment.
      T2: {
        text: '"Floor 2, cleared. Hey — the kid in the lobby\'s been asking when you\'d be done. Kids. They notice things, right?"',
        heroReply: '"Yeah — kids notice things. I should go say hi."',
      },
    },
  },

  // ——— Act III generated chapter mentors (COPY-03) ———

  'auto-ch07-l02': {
    introAppendByTier: {
      T3: '"Long sessions rot. You learn to feel it — answers get vaguer, the model starts agreeing with you too much. Companies do the exact same thing, for what it\'s worth."',
    },
  },

  'auto-ch07-test': {
    introAppendByTier: {
      T3: '"Marcus adds, quote: \'Between you and me — I\'ve been watching ONE person\'s usage for three years. Bloated sessions, 2am compactions. Don\'t end up like that. Learn this one properly.\'"',
    },
    postPassOnceByTier: {
      T3: '"Note from Marcus: \'Good numbers. Better than hers, week one.\' …He didn\'t say whose."',
    },
  },

  'auto-ch08-l01': {
    introAppendByTier: {
      T3: '"A skill is a person\'s competence with the person removed. Write enough of them and technically you never have to come to work again." {look:away}{pause} "Technically."',
    },
  },

  'auto-ch08-l03': {
    introAppendByTier: {
      T3: '"Whoever wrote our house skills was *meticulous*. Four-part format, warm-but-technical, the sign-off. You\'re not inventing a voice this week. You\'re learning to forge one."',
    },
  },

  'auto-ch08-test': {
    introAppendByTier: {
      T3: '"Alex asked me to pass this along: \'And before you ask around the floor for me — I\'m remote. Very remote. Focus on the skill.\'"',
    },
  },

  'auto-ch09-l02': {
    introAppendByTier: {
      T3: '"Observation before automation. You can\'t codify what you haven\'t watched yourself do. Someone here believes that *hard*. This whole floor is basically her observation run."',
    },
  },

  'auto-ch09-test': {
    introAppendByTier: {
      T3: '"PS from Alex: \'whoever taught you to observe-then-codify — that methodology has a body count of one company. Use it better than she did.\'"',
    },
    // The T4 "you're the seventh" reveal was promoted to a scripted scene —
    // STORY_SCENES.seventh (data/story_scenes.js), triggered from play.js
    // pendingSceneFor at this NPC. Saves that already saw the old dialogue
    // form carry the postpass:auto-ch09-test:T4 flag and skip the scene.
  },

  'auto-ch10-l01': {
    introByTier: {
      // Engelhardt tells the truth on her own schedule. After ch10-test
      // passes, talking to this NPC runs STORY_SCENES.twist2 instead.
      T4: {
        text: '"Sit. I\'m Engelhardt. I run AI Operations, which at this company is a redundant phrase. You\'ve earned the short version, so: the founder of this company automated her own job, then everyone else\'s, then disappeared into the result. She is looking for one person to hand it to. Not a genius. Not a hero. She needs someone who knows when to use Opus and when to use Haiku. That\'s the entire job description. This chapter is the job interview. Shall we?"',
        heroReply: '"That\'s the calmest terrifying thing anyone has ever said to me. Let\'s begin."',
      },
    },
    doneIntroByTier: {
      T7: '"You knew when to spend Opus and when Haiku would do. That was the whole interview, and you passed it cheaply — exactly as instructed. The founder only ever wanted the one who\'d be boring on purpose. Congratulations, VP." {nod} "Now be boring for a very long time."',
    },
  },

  'auto-ch10-l04': {
    introAppendByTier: {
      T4: '"Heroics are a failure of planning. The previous six were heroic. Be cheap, be right, be boring. Boring is what trust is made of."',
    },
  },

  'auto-ch10-test': {
    introAppendByTier: {
      T4: '"Engelhardt\'s note on the email, in pen: \'Score honestly. I have read six of these audits before yours, and I remember every one.\'"',
    },
  },

  // ——— Act IV generated chapter mentors (COPY-04) ———

  'auto-ch13-l01': {
    introByTier: {
      // Marcus-persona mentor — Floor 4, MCP. Verbatim §3 ch13.
      T5: '"MCP is how Claude touches the world. Files, tickets, databases. Now — building trivia: every connector in this building terminates at one box. One. Marcus dusts it weekly. You\'ll meet it in week sixteen."',
    },
  },

  'auto-ch13-l04': {
    introByTier: {
      T5: {
        text: '"Cycle 02 got this far. Tomás. Good engineer — wired an MCP straight into prod on day two of the floor, no allowlist, no ask-rules. Rena still does the breathing exercise when his name comes up. *Allowlists*, kid."',
        heroThought: 'Cycle 02 was a person. They keep turning out to be people.',
      },
    },
  },

  'auto-ch14-l01': {
    introByTier: {
      // Sam Okoye, the thesis chapter. Verbatim §3 ch14.
      T5: {
        text: '"See the board? TODO, ACTIVE, DONE. Forty people used to live on this board. Then the founder discovered she could be all forty if she just *wrote everything down well enough.* She was right. That\'s the tragedy. Most failures come from being wrong. Hers came from being right."',
        heroThought: 'Forty people. She wrote every one of them down.',
      },
    },
    doneIntroByTier: {
      T7: '"Forty people lived on that board once; one woman wrote them all down and vanished into the result. You\'re the first who learned to delegate without disappearing into it. The hidden dependency isn\'t hidden anymore — it\'s you, and you keep showing up." {nod} "That\'s the whole thesis. Well done, VP."',
    },
  },

  'auto-ch14-l03': {
    introByTier: {
      T5: '"Parallel dispatch only works when the tasks are truly independent. Hidden dependencies will burn you. This company WAS a hidden dependency — forty parallel teams, all secretly blocked on one woman\'s review. So yes: if you spawn subagents that secretly depend on each other, I will know. I\'ve seen it at scale."',
    },
  },

  'auto-ch15-l01': {
    introByTier: {
      // Rena Vasquez. Verbatim §3 ch15.
      T5: '"Vasquez. No relation to the Business Brain Vasquez — the casting budget ran out of surnames, yes, hilarious, moving on. Three settings files, strict precedence. Learn the precedence. Everything that has ever gone wrong in this building was a precedence problem: what she allowed, what she should have asked about, what she never denied herself."',
    },
    doneIntroByTier: {
      T7: '"Your precedence held. Allow, ask, deny — you wrote yours like it was the last one, and it was. Six candidates couldn\'t, and this building remembers every one of them. You were the seventh. You\'re the last." {pause} "The allowlist was worth it. It usually isn\'t. This time it was."',
    },
  },

  'auto-ch15-l02': {
    introByTier: {
      T5: {
        text: '"Allow, ask, deny. People think it\'s about restricting the agent. It\'s not. It\'s a liturgy. You\'re writing down, in advance, exactly how far your trust goes — so that trust survives contact with 2am. She wrote six of these for six candidates. Yours is the seventh. Make it the last."',
        heroReply: '"Then I\'ll write mine like it\'s the last one."',
      },
    },
  },

  'auto-ch15-test': {
    postPassOnceByTier: {
      // THE T6 card line. Keyed T6 deliberately: ch15-test passing flips
      // the derived tier to 6 instantly, so T6 is live at the post-pass
      // talk (same timing the old auto-ch09-test T4 reveal used before it
      // became the STORY_SCENES.seventh scene).
      T6: {
        text: '"Your settings parse. Your deny rules would have stopped Cycle 04 cold. So — formal notification, I\'m required to phrase it exactly like this:" {lookdown} "\'Your permission tier has been updated by the building owner. The building owner thanks you for your patience.\'" {back}{pause} "She\'s upstairs. She\'s been upstairs the whole time. One chapter left. Don\'t make me regret the allowlist."',
        speakerName: 'Rena Vasquez',
        speakerRole: 'Platform Engineer, InfoSec',
        speakerPortrait: '👩‍🔧',
        heroReply: '"I know. I think I\'ve known for a while."',
      },
    },
  },

  'auto-ch16-l01': {
    introByTier: {
      // Marcus-persona mentor, capstone chapter. Verbatim §3 ch16.
      T6: '"Why run Claude Code on a NAS? Because laptops sleep and people leave, and some work has to outlive both. She understood that before any of us. It\'s the only thing she over-understood."',
    },
  },

  'auto-ch16-l05': {
    introByTier: {
      T6: {
        text: '"Last lesson I\'ve got. When you write the CLAUDE.md for a machine nobody watches, write it like a letter to a stranger who\'ll find it in three years. Because that is *exactly* what it is. Trust me on this one. I found hers."',
        heroReply: '"I read hers too. Let\'s write one nobody has to find."',
      },
    },
    doneIntroByTier: {
      T7: '"We wrote one nobody has to find — and somebody will, in three years, and it\'ll still be true. That\'s the job now." {pause} "Go on, VP. The NAS\'ll keep the lights on while you sleep. First time that\'s been true for anyone here."',
    },
  },

  // ——— Reception IT bench (Marcus) — post-finale only ———
  marcus: {
    doneIntroByTier: {
      T7: '"That box in the corner I dust every week? It outlived everyone who said it wouldn\'t. So will the letter you wrote it in week sixteen." {nod} "VP of AI — and you still know the server by name. That\'s the part that actually matters, kid."',
    },
    // Said instead when the player has not done the optional chapter 16.
    withoutServer: {
      doneIntroByTier: {
        T7: '"That box in the corner I dust every week? It outlived everyone who said it wouldn\'t." {nod} "VP of AI — and you still came back down to say hi. That\'s the part that actually matters, kid."',
      },
    },
  },

};

// ——— One greeting per generated teacher (scenario §6.5) ———
// `greeting` becomes the NPC's base intro (generateChapterNPCs in play.js), so
// introByTier still replaces it, introAppendByTier still follows it, and a
// finished lesson still gets the short "good to see you again" instead.
// Each one belongs to its lesson's own example. No names in them: who teaches a
// lesson depends on the generator. A lesson whose teacher has an introByTier
// line keeps that line; the greeting is what a player hears who has not reached
// that tier (it can lag behind when a story scene was missed).
const TEACHER_GREETINGS = {
  // Chapter 2, Effective Prompting
  'auto-ch05-l02': 'Row 14 of the price list looks like a mistake. It isn\'t, but nothing in the file tells you that, and nothing tells Claude either.',
  'auto-ch05-l03': 'First drafts don\'t scare me. Say something rough, look at what comes back, then say it better. It\'s also how I order lunch.',
  'auto-ch05-l04': 'Tell me what to do, to which file, and where to stop, and we\'ll get along fine. Claude is the same about it.',
  'auto-ch05-test': 'I look at one thing: can you ask for something and actually get it? Take the Quiz or the hands-on test, you choose.',
  // Chapter 3, Working with Files
  'auto-ch06-l01': 'An old phone number is hiding in three of our files. Please don\'t fix anything yet. First, we only look.',
  'auto-ch06-l02': 'One line out, one line in, finished. If you came for big dramatic changes I\'ll disappoint you, but your files will be fine.',
  'auto-ch06-l03': 'Our product has a new name, and forty files still use the old one. We can change all forty today. Calmly, and in the right order.',
  'auto-ch06-l05': 'I can\'t check "make it good". I can check "under 120 words". Bring me words I can check and we\'ll be friends.',
  'auto-ch06-test': 'The right file changed, and nothing else touched. That\'s all I\'m looking for, in the Quiz or in the hands-on test.',
  // Chapter 4, Plan Mode
  'auto-ch12-l01': 'Sixty loose files need sorting, and nobody moves a single one until I\'ve seen the list. Sit down, this is my favourite kind of afternoon.',
  'auto-ch12-l02': 'Look at the bottom line of the screen. I always do, before I touch anything. It tells you how much Claude may do without asking.',
  'auto-ch12-l04': 'This plan to raise our prices is neat, numbered and very convincing. It also forgets a whole group of clients. Come and find them.',
  'auto-ch12-l05': 'Breathe. You can stop Claude halfway, and you can take back the edits it made. I\'ll show you which key.',
  'auto-ch12-test': 'I\'m not interested in fast. Show me that you can stop and think before Claude starts, in the Quiz or in the hands-on test.',
  // Chapter 5, Slash Commands & Workflow
  'auto-ch11-l01': 'The list of commands is long. You need about six of them every week. The rest you can look up, and nobody will think less of you.',
  'auto-ch11-l02': 'Claude can write the first page about your folder by itself, in a minute. It may also include a holiday letter nobody has used for three years. So we read it together.',
  'auto-ch11-l03': 'Before you build anything, look in the cupboard. Somebody has probably built it already. It\'s the most useful lazy habit I know.',
  'auto-ch11-l04': 'By the afternoon there are three finished jobs lying around, all in the way of the fourth. I can\'t work like that, and neither can Claude.',
  'auto-ch11-l05': 'You made something useful, and now three colleagues want it. You could explain it three times. I\'d rather put it in a box with a label on it.',
  'auto-ch11-l06': 'Claude says "price updated". I say, show me. A whole row is missing from that list, and nobody mentioned it.',
  'auto-ch11-test': 'Knowing a command is nice. Knowing when you\'d use it is better, and that\'s my department. Quiz or hands-on test, both are fine with me.',
  // Chapter 6, CLAUDE.md & Context Management
  'auto-ch03-l01': 'Claude starts every new session without a clue who we are. Don\'t take it personally. We leave a note on the desk, and I\'ll show you how to write it.',
  'auto-ch03-l02': 'Picture a desk. Now put every paper from a whole working day on it, and find me the one that matters. That\'s our subject.',
  'auto-ch03-l03': 'A line that doesn\'t earn its place goes. I\'m strict about that, which is why this introduction is so short.',
  'auto-ch03-l04': 'A customer should get the same tone from you as from Jordan. One shared page can do that, if we all agree on what\'s in it.',
  'auto-ch03-test': 'A short page, clear rules, nothing left over. Show me that you know what to leave out, in the Quiz or in the hands-on test.',
  // Chapter 8, The Memory Framework
  'auto-ch04-l01': 'Everything has a place. Learn the five places once, and you stop writing the same thing down three times.',
  'auto-ch04-l02': 'If the same rule lives in two files, one of them will be wrong some day. I\'d like to talk to you about that. Quite seriously.',
  'auto-ch04-test': 'Here\'s a fact. Where does it belong? That\'s the whole game, and you can play it as a Quiz or as a hands-on test.',
  // Chapter 9, Token Efficiency & Sessions
  'auto-ch07-l01': 'Each time you press Enter, Claude goes over the whole desk again, every sheet of it. Once you\'ve seen that, you\'ll want to tidy up.',
  'auto-ch07-l02': 'You\'ve told Claude three times that it has the wrong months. Don\'t tell it a fourth time. Clear the desk, and start with what you know now.',
  'auto-ch07-l03': 'Halfway through a big job you don\'t throw everything away. You keep a good summary, and you decide what goes in it.',
  'auto-ch07-l04': 'Nobody finishes the yearly report in one sitting. Write half a page before you go home, and tomorrow you\'ll know exactly where you were.',
  'auto-ch07-test': 'I look at what you keep on the desk and what you clear away. Take the Quiz, or the hands-on test that Marcus wrote.',
  // Chapter 10, Skills: Foundations
  'auto-ch08-l01': 'Every Friday Priya types the same half page, and some Fridays she forgets the tone. Let\'s write it down once and be done with it.',
  'auto-ch08-l02': 'A cookbook on the shelf is no trouble at all. Ten cookbooks open on the desk, and you\'ll put fish in the cake.',
  'auto-ch08-l03': 'You need a folder, a text file, and a few clear sentences. That\'s all a first skill is, so there\'s no reason to be nervous.',
  'auto-ch08-l04': 'Asking Claude to remember something is a wish. I teach the other kind, the kind that happens every single time, like a door that shuts by itself.',
  'auto-ch08-test': 'A good recipe works for someone who has never met the cook. That\'s what I check, with a Quiz or a hands-on test.',
  // Chapter 11, Skills: Methodology
  'auto-ch09-l01': 'Do the job by hand first. Three times. After that I\'ll believe you know how it goes, and so will you.',
  'auto-ch09-l02': 'What exactly did you correct yesterday? You see, it\'s gone already. Five minutes of notes would have kept it.',
  'auto-ch09-l03': 'You have notes from three real runs, so the hard part is over. We only write down what worked. No inventing, please.',
  'auto-ch09-l04': 'Five colleagues use your skill, and one of them just found a hole in it. Wonderful. Fix it, and write down why.',
  'auto-ch09-test': 'I can tell a recipe that was tried from one that was only imagined. Show me that you can too, in the Quiz or in the hands-on test that Alex wrote.',
  // Chapter 12, Choosing Your Model
  'auto-ch10-l01': 'Engelhardt, AI Operations. Most people never touch the dial, and use the big engine to fix a typo. I am going to teach you to choose. Sit.',
  'auto-ch10-l02': 'Two dials and a turbo button. Please don\'t press the turbo button before I\'ve told you what it costs.',
  'auto-ch10-l03': 'Last month\'s bill is on the wall, and half of it was avoidable. I\'m not angry. I only want you to see which half.',
  'auto-ch10-l04': 'Fixing a comma with the biggest engine is like taking the lorry to buy milk. There\'s a small card that puts a stop to that.',
  'auto-ch10-test': 'The job, the engine, and a reason. If the reason is good, we\'ll understand each other. Take the Quiz, or the hands-on test from Dr. Engelhardt\'s email.',
  // Chapter 13, MCP Servers & Integrations
  'auto-ch13-l01': 'Claude can read every file in your folder and still have no idea what\'s in your calendar. Today we give it a plug.',
  'auto-ch13-l02': 'Our first connection can\'t break anything. It\'s a shelf of help pages, for reading only. I like a first step to be boring.',
  'auto-ch13-l03': 'Which tickets have waited more than five days? Once things are connected, you just ask that. In those words. Isn\'t that lovely?',
  'auto-ch13-l04': 'We have an equipment list in a program from 2014, and nothing in the world plugs into it. So let\'s have a plug made.',
  'auto-ch13-test': 'Connect it, check it, and know what it may touch. Those are my three. Quiz or hands-on test, as you prefer.',
  // Chapter 14, Subagents & Delegation
  'auto-ch14-l01': 'Sam Okoye. See this board? Every card is a helper with one job. I don\'t type any more. I dispatch.',
  'auto-ch14-l02': 'A helper without a job description helps with everything, badly. Let\'s write one that checks replies and leaves the rest alone.',
  'auto-ch14-l03': 'Before you send out three helpers at once, ask yourself one thing. Does any of them need what another one finds? If so, they queue.',
  'auto-ch14-l04': 'Three windows, three projects, and one of them is waiting for your OK to delete forty files. It helps to know which one.',
  'auto-ch14-l05': 'Most helpers only report to you. Mine argue with each other first. It\'s an experiment, it isn\'t cheap, and now and then it\'s exactly right.',
  'auto-ch14-l06': 'Claude is rewriting a page, and a customer needs one price on that same page changed now. Two pens, one sheet of paper. I know a way out.',
  'auto-ch14-test': 'Anyone can hand out work. I look at what you hand out, and what you ask to get back. Quiz or hands-on test, your call.',
  // Chapter 15, Settings, Permissions & Hooks
  'auto-ch15-l01': 'Vasquez. In here we ask one question: what may Claude do, on which computer, and who said so? The answer is in three files.',
  'auto-ch15-l02': 'Yes, ask me, no. Every rule in this room is one of those three. When they disagree, no wins.',
  'auto-ch15-l03': 'I like a rule that says no by itself, at the very moment Claude reaches for the contracts folder. Come and see how it\'s made.',
  'auto-ch15-l04': 'Answers too long? Nothing useful at the bottom of the screen? Work that should run without a chat? Good. I have all three.',
  'auto-ch15-test': 'A rule has to hold when you\'re not in the room. That\'s how I read yours, whether you take the Quiz or the hands-on test.',
  // Chapter 16, Remote & Headless Claude Code
  'auto-ch16-l01': 'You close the laptop, and Claude stops too. So let me introduce you to a computer that never goes home.',
  'auto-ch16-l02': 'This computer has no screen, and you never have to go and visit it. We talk to it from here, through a line nobody else can read.',
  'auto-ch16-l03': 'You\'ve installed Claude before. Now we do it on a machine that stands somewhere else. Read every message, skip nothing, and it goes quickly.',
  'auto-ch16-l04': 'You\'re on the train, Claude is working, and here comes the tunnel. Normally that\'s the end of it. Not today.',
  'auto-ch16-l05': 'Claude has just moved into a building it has never seen. Let\'s leave it a note: where things are, and that there is no screen.',
  'auto-ch16-l06': 'Friday, six in the morning, and the report writes itself. At nine a person reads it before anyone else does. On that second part I don\'t bargain.',
  'auto-ch16-l07': 'Some people set up a whole server because they wanted to look at one thing from the sofa. Let me save you the trouble.',
  'auto-ch16-l08': 'Again and again, until it\'s done, or at eight o\'clock sharp? Those are three different wishes, and there\'s a command for each.',
  'auto-ch16-test': 'Work that nobody watches has to be set up better than work you\'re sitting next to. Quiz or hands-on test, and take your time over it.',
};
for (const [id, greeting] of Object.entries(TEACHER_GREETINGS)) {
  window.STORY_LINES[id] = { ...window.STORY_LINES[id], greeting };
}
// The three mentors with a character of their own say goodbye in it, too
// (same [praise, lead-in] form as STORY_HANDOFFS below).
window.STORY_LINES['auto-ch10-l01'].handoff = ['Correct. No heroics. I approve.', 'Next, '];
window.STORY_LINES['auto-ch14-l01'].handoff = ['Good. That card goes to DONE.', 'Next card: '];
window.STORY_LINES['auto-ch15-l01'].handoff = ['Correct. I checked.', 'Now '];

// What a generated teacher says when you are done with them (scenario §6.5):
// [praise, lead-in]. handoffLine() in play.js finishes the sentence with the
// next person ("go and see Hugo Volkov for ..."). Taken in play order, so a
// teacher always says the same one and neighbours say different ones.
window.STORY_HANDOFFS = {
  lesson: [
    ['Nicely done, you\'ve got it.', 'Next, '],
    ['Good. That\'s one thing you won\'t have to look up any more.', 'From here, '],
    ['That\'s all of it. No small print.', 'Now '],
    ['You listened, I can tell.', 'When you\'re ready, '],
    ['Right, I\'m happy with that.', 'Don\'t stop while you\'re warm: '],
    ['Lovely. Try it on a file of your own some time this week.', 'But first, '],
    ['And that was it. You can uncross your arms.', 'Whenever you like, '],
    ['That makes one tick on my list and one on yours.', 'Your next stop: '],
    ['Keep that one. You\'ll need it sooner than you think.', 'After me, '],
    ['Good work. I have nothing to add, and I looked.', 'So '],
    ['There, that wasn\'t so bad.', 'Take a breath, then '],
  ],
  test: [
    ['That\'s a pass. Well earned.', 'Next, '],
    ['Passed. I\'ll put that in writing.', 'From here, '],
    ['You passed, and I don\'t give those away.', 'Now '],
    ['Passed. You may look a little pleased with yourself.', 'After that, '],
    ['That\'s the chapter done, signed and stamped.', 'When you\'re ready, '],
  ],
};

// Stage cues (see the top of this file). parse() splits a written line into the
// text people read and hear, and the cues with their place in it. cued() gives
// the written line back for a text that contains one, for the 3D view.
window.StoryCues = {
  written: {},   // clean text -> the line as written, with its cues
  parse(raw) {
    const cues = [];
    let text = '', last = 0;
    const s = String(raw == null ? '' : raw);
    const add = (part) => { text += /(^|\s)$/.test(text) ? part.replace(/^\s+/, '') : part; };
    for (const m of s.matchAll(/\{(pause|watch|turn|look|lookdown|back|nod|shake|tap|wave|spin|point|offer)(?::([\w-]+))?(?::(\d+))?\}/g)) {
      add(s.slice(last, m.index));
      cues.push({ at: text.length, name: m[1], a: m[2], b: m[3] });
      last = m.index + m[0].length;
    }
    add(s.slice(last));
    return cues.length ? { text: text.trimEnd(), cues } : { text: s, cues };
  },
  cued(text) {
    let s = String(text == null ? '' : text);
    // A line may stand inside a longer one (intro + extra). Short ones ("Bingo.") must match whole.
    for (const [clean, line] of Object.entries(this.written)) {
      if (s === clean || (clean.length > 40 && s.includes(clean))) s = s.replace(clean, () => line);
    }
    return s;
  },
};

// Spoken lines are written with "quotes" around the speech. In a speech bubble
// the marks are noise, and read oddly next to unquoted text, so they are dropped
// once, here, for every view. Kept in lines that only quote a word or two.
(function () {
  const speechOnly = (s) => /^\s*"/.test(s) || !s.replace(/"[^"]*"/g, '').trim();
  const walk = (o) => {
    for (const k of Object.keys(o)) {
      let v = o[k];
      if (v && typeof v === 'object') { walk(v); continue; }
      if (typeof v !== 'string') continue;
      if (v.includes('"') && speechOnly(window.StoryCues.parse(v).text)) v = v.replace(/"/g, '');
      const { text, cues } = window.StoryCues.parse(v);
      if (cues.length && text) window.StoryCues.written[text] = v;
      o[k] = text;
    }
  };
  walk(window.STORY_LINES);
  window.stripSpeechQuotes = walk;   // story_scenes.js and story_ambient.js load next and use it too
})();
