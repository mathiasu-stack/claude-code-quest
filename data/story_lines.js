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
//   afterNo            — these fields instead, once the player has said no to
//                        Maya (scene finaleNo) and until they say yes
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
        text: '"Your badge is ready, too. It has been in this drawer for a while. {pause}Tea? The kettle just boiled."',
        heroThought: 'For a while? I only just said yes.',
      },
    },
    // After the first lesson: a catch-up for each part of the story, never a re-pitch.
    doneIntroByTier: {
      T0: '"First lesson done. The kettle is on, if you need a minute. People forget to sit down on the first day."',
      T1: '"Still finding your way? This floor is the confusing one, it gets easier. Here, take a pen. {offer}No, keep it."',
      T2: '"Floor two now! Take a jumper, they keep it cold up there. And say hello to Ines when you pass. She comes in from school at half past three, and she asks about you."',
      T3: '"You have been talking to Ines. Good. {nod}Biscuit? These are the nice ones."',
      T4: '"You look tired. Sit down for five minutes, nobody will write it down. I made that rule myself."',
      T5: '"So you know their names now. {lookdown}{pause:900}{back}I wrote to all six. The letters are in this drawer. I still haven\'t posted one."',
      T6: '"Rena signed your form. She does not do that for everybody. {pause}Eat something before you go on. I mean it."',
      T7: {
        text: '"There was an empty line under your name. Now there isn\'t. {nod}{pause}And the letters are in the post, all six. I walked to the box myself."',
        heroReply: '"All six. Good."',
      },
    },
    afterNo: { doneIntroByTier: { T0: '"The letters are in the post, all six. {pause}And the line on your badge is still empty. I like it, actually. Tea?"' } },
  },

  kenji: {
    introByTier: {
      T0: {
        text: '"Yo. Kenji. Nice badge. The ink is old." Anyway, the interface. You poked at it already, now I show you what every part does.',
        heroThought: 'Old ink. I only started today.',
      },
    },
    doneIntroByTier: {
      T0: '"Yo. You know the parts now. {tap}The rest is looking."',
      T2: '"Yo. You type less than you did. Looks better."',
      T3: '"Yo. You stand like somebody who knows a secret. {pause}Don\'t tell me."',
      T5: '"Yo. Same badge. Different walk."',
      T7: {
        text: '"Yo. You came back down. {nod}New badge. The ink is still wet."',
        heroReply: '"You were the first one to look at it."',
      },
    },
    afterNo: { doneIntroByTier: { T0: '"Yo. Same badge. {pause}It fits."' } },
  },

  sarah: {
    doneIntroByTier: {
      T1: '"You passed. I checked twice. {pause}That is good news. I\'m only saying it badly."',
      T2: '"You may get things wrong here and try again. I said it, and I meant it. Use it."',
      T3: '"Ines told you about the people at the cooler. {lookdown}{pause}{back}I should have done that."',
      T4: '"You know now, and you came in anyway. {pause}The door is open. It was open for all of them, and I never said it."',
      T5: '"You have read the names. Every one of them got that phone call, and they all said yes. {pause}So did you."',
      T6: '"One more chapter. Nobody has decided anything about you. I wanted you to know that before you go on."',
      T7: {
        text: '"I told you again this morning, didn\'t I? I\'ll stop one day. {pause}I\'m glad you picked up the phone."',
        heroReply: '"So am I."',
      },
    },
    afterNo: { doneIntroByTier: { T0: '"You said no. Seven people got that phone call, and you are the first one who got to choose. {nod}I\'m glad."' } },
  },

  ines: {
    // Her scenes (inesAnticipates, twist1, reunion) come first; these are for the talks in between.
    // T2 plants the clap count. Twist 1 follows after chapter 8.
    introByTier: {
      T0: {
        text: '"I come at half past three, after school. Before that the lobby is boring. I asked."{lookdown}',
        heroThought: 'She is coloring a floor plan. It\'s the floor I am on, and every room has a person\'s name in it.',
      },
      T1: '"I can hold my breath for 41 seconds. The elevator only takes 38. {pause}I counted."',
      T2: {
        text: '"Did you see your clapping party when you got promoted? I\'ve seen a lot of those. They always clap eight times. {pause}Count next time."',
        sting: true,
        heroThought: 'Eight claps. I didn\'t count. Next time I will.',
      },
      T3: '"You came back. I write that down, who comes back."',
      T5: '"We have long division now. It takes forever. {pause}My dad\'s meeting takes longer."',
      T6: '"You keep going up, and you keep coming back down. {spin}The other ones didn\'t do that so many times. I counted."',
      T7: {
        text: '"Mom is here when I come in now. And we\'re getting a fish tank. With real fish, I checked."',
        heroReply: '"How many fish?"',
      },
    },
    afterNo: { introByTier: { T0: '"You didn\'t take the job, and you still came back. I wrote that down. {pause}Mom is here when I come in now."' } },
  },

  aisha: {
    // T2: her one clue, "whoever had it before you".
    doneIntroByTier: {
      T0: '"You\'ve got the basics down! The rest is the same thing, only bigger. Try it and see."',
      T2: {
        text: '"Oh, if some of the shortcuts on that desk do odd things, leave them, they\'re good. Whoever had it before you set them up. {pause}Try one and see!"',
        sting: true,
        heroThought: 'Before me. Nobody ever says who.',
      },
      T3: '"You use the odd shortcuts now! Everybody does, after a while. {pause}I\'d love to know whose they were."',
      T5: '"I gave all of them their first session. Same chair, same first question. {pause}I was told not to ask where they went. So I didn\'t ask."',
      T7: '"Those odd shortcuts on your desk? They\'re yours now. {nod}Change one, and see who notices!"',
    },
    afterNo: { doneIntroByTier: { T0: '"Those odd shortcuts are yours now, job or no job! {nod}Try a new one and see."' } },
  },

  diana: {
    doneIntroByTier: {
      T0: '"I have written down the date of your lesson. It expires. You will hear from me."',
      T2: '"Form 12 asks who had your desk before you. {pause}Somebody left it empty. I have reported that."',
      T3: '"I asked for a list of the staff. They told me there is one. {pause}That was on the third of March."',
      T5: '"Six files, each with a last day in it, and nobody answered a single one. That is not how you close a file. I have said so in writing."',
      T7: '"Every file has an answer in it now. I put them away this morning. {nod}Dated and signed."',
    },
    afterNo: { doneIntroByTier: { T0: '"Every file has an answer in it now. Yours says: declined, with thanks. {nod}Dated and signed."' } },
  },

  // Maya only exists as an NPC from the finale onward; this is her
  // §5.5 epilogue re-talk line at reception.
  maya: {
    introByTier: {
      T7: {
        text: '"My inbox is empty. I don\'t know what to do with my hands."',
        heroReply: '"Sit down. Ines will show you how the chairs work."',
      },
    },
  },

  // The new arrival at the doors, after the closing scene (epilogueArrival).
  newhire: {
    introByTier: {
      T0: {
        text: '"Dana Okonkwo told me to ask for you. She said I would get straight answers on the first day."',
        heroReply: '"You will. Sit down, and ask me anything."',
      },
    },
  },

  // ——— Knowledge Library (chapter 7 beats, Act II) ———

  elena: {
    // The one slip of the tongue in the game: she calls the player by a predecessor's name.
    introByTier: {
      T2: {
        text: '"Welcome to the Business Brain, Dana. {pause:1200}Kid. Welcome to the Business Brain, kid. Elena. Doctor, technically." Forget clever prompts. What counts is one place where the company writes down what it knows, and Claude reads it. That\'s a Business Brain.',
        sting: true,
        heroThought: 'Dana. She didn\'t even blink.',
      },
    },
    nextHintByTier: {
      T2: '"Did I call you something? I do that. The names go, the chapter stays."',
      T3: '',
    },
    doneIntroByTier: {
      T2: '"Back again, kid? Splendid. A library with one reader is still a library. With none it is a cupboard."',
      T3: '"So the child has told you about the people who walk. In here nobody is acting, kid. I could not learn six lines if you paid me twice."',
      T5: '"Dana corrected me twice in one lesson, kid. She was right both times. I have kept the page."',
      T7: '"Dana has written to me! Two pages, and beautifully spelled. {pause}I do know your name, by the way. I say kid because I enjoy it."',
    },
    afterNo: { doneIntroByTier: { T0: '"Dana has written to me! Two pages, and beautifully spelled. {pause}And you said no, I hear, kid. Splendid. So few people get to the end of that word."' } },
  },

  raj: {
    introAppendByTier: {
      T2: {
        text: '"Everything has its place in here. The shelves were already labelled when I came. Very neat work. I never found out whose."',
        heroThought: 'Nobody here ever knows whose.',
      },
    },
  },

  noor: {
    // T3-gated: only after TWIST 1 has been seen.
    postPassOnceByTier: {
      T3: {
        text: '"Thank you for coming back. The people with the six lines never come in here. I think they are glad to be quiet somewhere, and so am I."',
        heroReply: '"Then I\'ll be quiet too."',
      },
    },
  },

  // ——— Generated chapter mentors ———

  'auto-ch05-l01': {
    introByTier: {
      T1: {
        text: '"Today is about being specific. Your next task asks for a voice that is \'warm but technical\'. That\'s a good brief. So exact that I think somebody had one person in mind."',
        heroThought: 'Who writes a brief like that?',
      },
    },
  },

  'auto-ch05-test': {
    introAppendByTier: {
      T1: {
        text: '"The task comes from Jordan, in Support. She works from home. I have never met her, but she answers everything within the hour."',
        heroThought: 'Has anybody met her?',
      },
    },
  },

  'auto-ch06-l04': {
    introByTier: {
      T1: '"Always read what has changed. There\'s a help page in your next ticket that has been wrong for years. People opened it, saved it and closed it again, and nobody read it."',
    },
  },

  'auto-ch12-l03': {
    introByTier: {
      T1: '"The more a job can break, the more you plan it. {pause}Your plans go upstairs, by the way. I don\'t know who reads them. Somebody does."',
    },
  },

  // ——— Act II generated chapter mentors (COPY-02) ———

  'auto-ch11-l01': {
    introAppendByTier: {
      T2: '"And run /cost once a day. The office itself runs on one single seat, for a whole building. I asked why. They told me to teach the command."',
    },
  },

  'auto-ch11-l04': {
    introAppendByTier: {
      T2: '"You\'re the only name on my list, by the way. There has never been a second one on it."',
    },
  },

  'auto-ch03-l02': {
    introAppendByTier: {
      T2: '"Write things down while you still remember them. I once worked with somebody who kept it all in her head. On the day she left, it left with her."',
    },
  },

  'auto-ch03-l04': {
    introAppendByTier: {
      T2: '"Twenty to thirty lines is plenty. The oldest rules in this company hang in a frame in the lobby. There are three of them."',
    },
  },

  'auto-ch04-l01': {
    introAppendByTier: {
      T2: '"There are five places to remember things. I asked if people were a sixth. They told me that people are not a place."',
    },
  },

  'auto-ch04-test': {
    postPassOnceByTier: {
      // Sends the player to TWIST 1. Keyed T2 on purpose: the tier only becomes
      // 3 when that scene has been seen.
      T2: {
        text: '"That was floor two! Ines, the girl in the lobby, asked me when you would be done. She wrote the time down."',
        heroReply: '"Then I won\'t keep her waiting."',
      },
    },
  },

  // ——— Act III generated chapter mentors (COPY-03) ———

  'auto-ch07-l02': {
    introAppendByTier: {
      T3: '"You can hear it when a session gets too long. It starts to agree with everything you say. I have sat in meetings like that."',
    },
  },

  'auto-ch07-test': {
    introAppendByTier: {
      T3: '"His note says: \'I have watched one login for three years. Long sessions, all night, never cleared. Do it better.\'"',
    },
  },

  'auto-ch08-l01': {
    introAppendByTier: {
      T3: '"Write down everything you can do, and one day nobody has to phone you any more. {look:away}{pause}I\'m not sure that everybody likes that."',
    },
  },

  'auto-ch08-l03': {
    introAppendByTier: {
      T3: '"Read our house skills before you write your own. They all sound like the same person. Careful, friendly, a bit tired."',
    },
  },

  'auto-ch08-test': {
    introAppendByTier: {
      T3: '"There\'s a note from Alex: \'I\'m remote, so don\'t look for me on this floor.\' He answers in two seconds, day and night. I\'ve never seen him."',
    },
  },

  'auto-ch09-l02': {
    introAppendByTier: {
      T3: '"Watch yourself work before you write it down. Whoever planned this floor did that with everything. Even the coffee machine has a page."',
    },
  },

  'auto-ch09-test': {
    introAppendByTier: {
      T3: '"And a PS from Alex: \'The person who invented this method used it on a whole company. Use it on one job.\'"',
    },
  },

  'auto-ch10-l01': {
    // About the lesson only. What the founder is looking for is said in TWIST 2, which
    // plays at this NPC after ch10-test.
    introByTier: {
      T4: {
        text: '"Sit. Dr. Engelhardt, AI Operations. Three models, three prices. Most people never touch the dial, and they pay for the largest one to correct a comma. You will choose. One job, one model, one reason."',
        heroReply: '"Three models. Go on."',
      },
    },
    doneIntroByTier: {
      T4: '"Choose the model. Write down the reason. The reason is the part I read."',
      T5: '"Floor 4 is open. {pause}I have six files on this desk. I am crossing out the word client in all six, by hand."',
      T7: '"Six files closed, one file open. {pause}The open one is yours. No remarks so far."',
    },
    afterNo: { doneIntroByTier: { T0: '"Seven audits. Six mistakes and one refusal. {pause}A refusal is not a mistake. I have written that down."' } },
  },

  'auto-ch10-l04': {
    introAppendByTier: {
      T4: '"Take the small engine unless you have a reason. Dr. Engelhardt will ask you for the reason. She doesn\'t ask twice."',
    },
  },

  'auto-ch10-test': {
    introAppendByTier: {
      T4: '"Dr. Engelhardt wrote on the form, in pen: \'Be honest. I have read these audits before, and I remember every one.\'"',
    },
  },

  // ——— Act IV generated chapter mentors (COPY-04) ———

  'auto-ch13-l01': {
    introByTier: {
      T5: '"MCP is how Claude reaches things outside your folder: files, tickets, databases. Every cable for that runs along this ceiling. {pause}Ask Marcus where they end. I only teach the plug."',
    },
  },

  'auto-ch13-l04': {
    introByTier: {
      T5: {
        text: '"We build a plug today, and we write down what it may touch. Somebody on this floor once skipped the second part. The plug worked very well. That was the problem."',
        heroThought: 'Somebody. That has to be one of the six.',
      },
    },
  },

  'auto-ch14-l01': {
    introByTier: {
      T5: {
        text: '"Sam Okoye. Three columns: to do, active, done. Forty people used to move cards on this board. {pause}Now there is one card in the middle, and I move it. Today you learn how to hand a card over."',
        heroThought: 'Forty people, and one card.',
      },
    },
    doneIntroByTier: {
      T5: '"Handing a card over is easy. Leaving it alone is the work. {pause}Most people take it back after a minute. I counted."',
      T7: '"I counted this morning. Eleven cards in to do, four active, two done. {nod}And they are not all hers any more."',
    },
    afterNo: { doneIntroByTier: { T0: '"Your card is in the last column. It doesn\'t say hired, it says done. {nod}That\'s the column that counts."' } },
  },

  'auto-ch14-l03': {
    introByTier: {
      T5: '"Send out three helpers at once only if none of them waits for another. Forty people worked here once, and all forty were waiting for the same woman to say yes. It looked busy. It was a queue."',
    },
  },

  'auto-ch15-l01': {
    introByTier: {
      T5: '"Voss. Three settings files, one order. Learn the order. Then tell me what Claude may do, what it must ask, and what it may never do. In the file. Not in your own words."',
    },
    doneIntroByTier: {
      T6: '"Allow, ask, deny. You know which is which when nobody is in the room. {pause}That is all I ask of anyone."',
      T7: '"There is one new rule in the building. You may tell her no. {pause}It is under allow. Use it."',
    },
    afterNo: { doneIntroByTier: { T0: '"She asked. You denied it. {pause}The rule held. I have no remarks."' } },
  },

  'auto-ch15-l02': {
    introByTier: {
      T5: {
        text: '"Allow, ask, deny. You write it down now, while you\'re calm, because one day you\'ll be in a hurry. Somebody on this floor was in a hurry once. Once was enough."',
        heroReply: '"Then I\'ll write it while I\'m calm."',
      },
    },
  },

  'auto-ch16-l01': {
    introByTier: {
      T6: '"Laptops sleep, and people go home. Some work has to be done anyway. So today I introduce you to a computer that stays on."',
    },
  },

  'auto-ch16-l05': {
    introByTier: {
      T6: {
        text: '"Write the note for a machine that nobody watches as if a stranger will find it. I came across one of those in this building. Whoever wrote it had thought of everything, except that somebody might read it."',
        heroThought: 'I think I know whose note that was.',
      },
    },
    doneIntroByTier: {
      T7: '"I pinned a note up here, for whoever looks after that machine next. I asked a stranger to follow it. {nod}He got to the end."',
    },
  },

  // ——— Marcus, in the IT room. He talks about the machine, never about himself. ———
  marcus: {
    doneIntroByTier: {
      T0: '"It runs. If it stops running, turn it off, turn it on, and then come and see me."',
      T1: '"The machine on your desk here has a login called kedash-prime. It isn\'t yours, you brought your own. It works. Don\'t rename it."',
      T2: '"Remember kedash-prime? It signs in at night. {pause}That isn\'t you, you use your own. I checked the log."',
      T3: '"The kid told you. {nod}Good. The lobby printer prints that sheet with the six lines. I changed the ink on Monday."',
      T4: '"The rack was at twenty-one degrees last night. Before you came it was at twenty-four. {pause}I only measure it."',
      T5: '"Tomás borrowed a cable from me once. His server worked on the first try. It had no list of what it may touch. {pause}Yours gets a list."',
      T6: '"There\'s room for a second login on the rack upstairs. I set it up on Tuesday. {pause}It has no name on it yet."',
      T7: '"There are two people on that box now. {nod}It runs the same as before. It sounds better."',
    },
    afterNo: { doneIntroByTier: { T0: '"There\'s one user on the box. She logs out in the evening now. {nod}It runs cooler."' } },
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
  'auto-ch08-l01': 'Every Friday Nadia types the same half page, and some Fridays she forgets the tone. Let\'s write it down once and be done with it.',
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
  'auto-ch15-l01': 'Voss. In here we ask one question: what may Claude do, on which computer, and who said so? The answer is in three files.',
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
// teacher always says the same one, and none comes back on the same floor: keep
// at least as many as a floor has lessons (20 on floor 4) and tests (4).
window.STORY_HANDOFFS = {
  lesson: [
    ['Nicely done, you\'ve got it.', 'Next, '],
    ['Good. That\'s one thing you won\'t have to look up any more.', 'From here, '],
    ['That\'s all of it. No small print.', 'Now '],
    ['You listened, I can tell.', 'When you\'re ready, '],
    ['Right, I\'m happy with that.', 'Don\'t stop while you\'re warm: '],
    ['Lovely. Try it on a file of your own some time this week.', 'But first, '],
    ['And that was it. You can uncross your arms.', 'Whenever you like, '],
    ['That was my one lesson. I only have the one.', 'Your next stop: '],
    ['Keep that one. You\'ll need it sooner than you think.', 'After me, '],
    ['Good work. I have nothing to add.', 'So '],
    ['There, that wasn\'t so bad.', 'Take a breath, then '],
    ['You had that faster than I did, back when I learned it.', 'Now '],
    ['Good. Tell one person about it today, and it will stay with you.', 'For now, '],
    ['That\'s how it works, and that\'s all there is to it.', 'Next, '],
    ['I could see it click just now.', 'While it\'s fresh, '],
    ['Well, you clearly don\'t need me any more.', 'From here, '],
    ['You asked the right questions, even the ones you didn\'t say out loud.', 'When you\'re ready, '],
    ['That\'s it from me, and I even finished on time.', 'Your next stop: '],
    ['Fine work. I\'d let you near my own files.', 'After this, '],
    ['One more thing you can do on your own now.', 'So '],
  ],
  test: [
    ['That\'s a pass. Well earned.', 'Next, '],
    ['Passed. I\'ll put that in writing.', 'From here, '],
    ['You passed, and I don\'t give those away.', 'Now '],
    ['Passed. You may look a little pleased with yourself.', 'After that, '],
    ['That\'s the chapter done, signed and stamped.', 'When you\'re ready, '],
    ['You passed. I looked twice, and it was still right.', 'From here, '],
    ['Passed, and nobody helped you with it. I was watching.', 'Next, '],
    ['That\'s a yes from me.', 'Now '],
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
