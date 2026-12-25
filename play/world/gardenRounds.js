// gardenRounds.js: the 17 jobs of the Prompt Garden, one per chapter, in
// CURRICULUM order. Pure data; garden.js runs it, gardenStage.js acts it out.
//
// The idea: Sprout, a small garden robot, does exactly what it is told. The
// player builds one instruction from stepping stones (one stone per row), rings
// the bell and watches it carried out word for word.
//
// A round:
//   ch      chapter id: the round opens when that chapter is passed (the first
//           one is always open)
//   name    short title for the job list
//   job     what the chalkboard says
//   set     stage directions run at once when the round is laid out
//   rows    [{ tag, ask, right, wrong: [[text, script, why], ...] }]
//           tag = the name of this part of the instruction, 12 letters at most;
//           ask = what this row decides; texts are fragments that read as one
//           sentence in row order. Keep the texts of a row about equally long,
//           so the right one can't be guessed by its length.
//   right   script when every stone is right
//   lesson  what this has to do with Claude Code. Facts must match the lessons.
//   plant   the thing the round adds to the garden for good (gardenKit REWARDS)
//
// Scripts are 'verb:arg:arg | verb | ...'. The verbs are documented on top of
// gardenStage.js. Everything after `say:` is what Sprout answers.
// No sentence here is spoken aloud: Sprout beeps.

const F = () => window.FACTS || {};

export const ROUNDS = [
  {
    ch: 'ch01', name: 'The dry roses', plant: 'the first rose bush',
    job: 'The roses by the bench are dry. The tulips were watered this morning.',
    set: 'dry:roses',
    rows: [
      { tag: 'Task', ask: 'What should Sprout do?', right: 'Water the roses by the bench,', wrong: [
        ['Water all of the flowers,', 'go:roses|flood:roses|go:bench|flood:bench|go:tulips|flood:tulips|go:player|splash|say:Everything is watered. Also you.',
          '"All of the flowers" covered the tulips, and Sprout did not stop there. Name the one thing you mean.'],
        ['Take care of the garden,', 'go:middle|eyes:wide|look:roses|wait:.8|look:tulips|wait:.8|look:herbs|wait:.8|say:I am taking care. Nothing has moved.',
          '"Take care" is a wish, not a job. Sprout watched the garden very carefully, and the roses stayed dry.'],
      ] },
      { tag: 'Leave alone', ask: 'What should Sprout leave alone?', right: 'leave the tulips as they are,', wrong: [
        ['be as quick as you can,', 'go:roses:fast|splashat:roses|go:bench:fast|splashat:bench|go:tulips:fast|splashat:tulips|say:Four seconds! Some of it hit.',
          'You asked for speed, so you got speed. Nobody told Sprout that the tulips had enough water.'],
        ['use as much water as you like,', 'go:roses|flood:roses|flood:roses|put:roses:fish|say:I like a lot of water.',
          'Sprout likes a lot of water. The roses now have a fish.'],
      ] },
      { tag: 'Report', ask: 'How do you know it is finished?', right: 'and tell me when you are done.', wrong: [
        ['and then you can stop.', 'go:roses|water:roses|good:roses|go:corner|eyes:closed|wait:2.4',
          'The roses are fine, but Sprout stopped without a word. Is it finished, or stuck? Ask for a report and you know.'],
        ['and come straight back.', 'go:roses|water:roses|good:roses|go:player|eyes:wide|wait:2.6',
          'It came straight back. It has nothing to say, because you did not ask for anything. Ask for a report.'],
      ] },
    ],
    right: 'go:roses|water:roses|good:roses|go:player|nod|say:Done. The roses have water. I did not touch the tulips.',
    lesson: 'Claude Code does real work in your files, and it acts on the words you type. Say what to do, what to leave alone, and what you want to hear back.',
  },
  {
    ch: 'ch05', name: 'The bent bean plant', plant: 'a bean tent with a wren in it',
    job: 'The beans need tying to their poles. One is bent on purpose: a wren has its nest there.',
    set: 'swap:herbs:beans|put:herbs:bird',
    rows: [
      { tag: 'Task', ask: 'What is the job?', right: 'Tie the beans to their poles,', wrong: [
        ['Make the bean bed look nicer,', 'go:herbs|fuss:herbs:pink|put:herbs:flags|say:Nicer.',
          '"Nicer" can mean anything. To Sprout it means little flags. The beans still lie on the ground.'],
        ['Do the beans, bench and shed,', 'go:herbs|fuss:herbs:dirt|go:bench|fuss:bench:dirt|go:shed|fuss:shed:dirt|say:I have started all three. Which one is urgent?',
          'Three jobs in one sentence gave you three jobs half done. Give one task at a time.'],
      ] },
      { tag: 'Exception', ask: 'What does Sprout need to know?', right: 'but not the one with the nest,', wrong: [
        ['and make them all the same,', 'go:herbs|fuss:herbs:dirt|take:bird|wear:bird|say:All the same now. I have a bird.',
          'All the same means the bent one too. The wren has moved. Sprout could not know about a nest you did not mention.'],
        ['and use your own judgement,', 'go:herbs|eyes:wide|fuss:herbs:dirt|take:bird|wear:bird|say:My judgement was: straighten it.',
          'Sprout judged with what it knew, and it did not know about the nest. Give the reason, and the judgement gets better.'],
      ] },
      { tag: 'Method', ask: 'How should it be done?', right: 'with soft string, two loops each.', wrong: [
        ['with anything you can find.', 'go:player|fuss:player:white|wait:.3|go:herbs|fuss:herbs:white|say:I found these on your shoes.',
          'Your shoelaces are holding up the beans. Anything means anything. Say which string.'],
        ['as tightly as you possibly can.', 'go:herbs|spin|spin|fuss:herbs:white|squash:herbs|say:Four hundred loops. They will never move again.',
          'Neither will they grow. A small detail, such as "two loops", saves a lot of undoing.'],
      ] },
    ],
    right: 'go:herbs|fuss:herbs:white|good:herbs|nod|say:Nine beans tied. The tenth has a tenant.',
    lesson: 'A good prompt says what to change, what to leave alone, and why. The reason is the part that saves the nest.',
  },
  {
    ch: 'ch06', name: 'The wrong label', plant: 'a herb bed with proper labels',
    job: 'The sign on the herb bed says MINT, but the plant is thyme. The shed door has a list with the same mistake.',
    set: 'label:herbs:MINT|label:shed:MINT',
    rows: [
      { tag: 'First step', ask: 'Where does Sprout begin?', right: 'First look where MINT is written,', wrong: [
        ['Start painting straight away,', 'go:tulips|fuss:tulips:white|label:tulips:THYME|say:Painted. Which bed was it?',
          'Sprout painted the first sign it met. Let it read before it writes.'],
        ['Throw all the old labels out,', 'go:herbs|unlabel:herbs|go:shed|unlabel:shed|put:shed:signs|say:All gone. What was growing here?',
          'Now nobody knows what grows where. Look first: the old text is information.'],
      ] },
      { tag: 'The change', ask: 'What exactly changes?', right: 'change MINT to THYME, no other word,', wrong: [
        ['change every sign so it says THYME,', 'go:herbs|label:herbs:THYME|go:tulips|label:tulips:THYME|go:bench|label:bench:THYME|go:player|say:You are also THYME.',
          'Every sign means every sign. A change this wide should name what it must not touch.'],
        ['make the signs a bit more accurate,', 'go:herbs|label:herbs:WOOD|go:shed|label:shed:DOOR|say:The sign is wood. The door is a door.',
          'It is accurate. It is not what you wanted. Say the old word and the new word.'],
      ] },
      { tag: 'Check', ask: 'What happens at the end?', right: 'and show me each sign you changed.', wrong: [
        ['and tell me that it all looks great.', 'go:herbs|label:herbs:THYME|look:player|say:It all looks great.|look:shed|eyes:dots',
          'You asked for a compliment and got one. The shed door still says MINT. Ask to see the changes instead.'],
        ['and put the brush back in the shed.', 'go:herbs|label:herbs:THYME|go:shed|say:Brush is back. I am standing next to the word MINT.',
          'The brush is tidy and the shed door still says MINT. Nobody checked what was left over.'],
      ] },
    ],
    right: 'look:herbs|wait:.4|look:shed|wait:.4|go:herbs|label:herbs:THYME|go:shed|label:shed:THYME|go:player|say:Two signs changed: herb bed and shed door. No MINT left.',
    lesson: 'Working with files goes the same way: read first, change only what you mean, search for leftovers, then read the changes before you accept them.',
  },
  {
    ch: 'ch12', name: 'A bed for the lavender', plant: 'a lavender border',
    job: 'The lavender needs a new bed. Somewhere under the lawn lie the tulip bulbs, and they must not be cut.',
    set: 'put:shed:lavender',
    rows: [
      { tag: 'First step', ask: 'How does it start?', right: 'Show me your plan before you dig,', wrong: [
        ['Start digging and we will see,', 'go:tulips|dig:tulips|say:I see bulbs. Half bulbs.',
          'We saw. Changing a plan costs one sentence. Changing a hole costs a bed of tulips.'],
        ['Think it over for as long as it takes,', 'go:middle|look:up|spin|wait:.6|spin|card:Four hours later|say:I have thought about lavender. It is purple.',
          'Thinking is not a plan you can read. Ask to see the plan.'],
      ] },
      { tag: 'Limits', ask: 'What must the plan respect?', right: 'stay away from the tulip bulbs,', wrong: [
        ['choose the spot you like the best,', 'go:middle|dig:middle|go:player|say:I like the middle. It is in the way of everything.',
          'It is a lovely spot, in the middle of the path. A rule you know and do not say is a rule Sprout breaks.'],
        ['make the bed as large as possible,', 'go:middle|dig:middle|dig:tulips|dig:roses|say:It is possible to make it this large.',
          'As large as possible includes the tulips and the roses. Say where the bed must not go.'],
      ] },
      { tag: 'Go-ahead', ask: 'Who gives the go-ahead?', right: 'and wait until I say yes.', wrong: [
        ['and carry on without me.', 'hold:paper|say:Here is the plan.|wait:.3|hold|go:tulips:fast|dig:tulips|say:That was the plan.',
          'You saw the plan for half a second. A plan only helps if you read it before the digging starts.'],
        ['and make a plan for the plan.', 'hold:paper|put:middle:papers|wait:.4|put:tulips:papers|wait:.4|put:roses:papers|say:Plan nine is my favourite.',
          'There is a plan for everything now, and no lavender. One plan, one yes, then the work.'],
      ] },
    ],
    right: 'hold:paper|go:player|say:Plan: a bed by the shed, two metres from the bulbs. Yes?|nod|hold|go:shed|dig:shed|put:shed:lavender|say:Planted. The tulips did not notice.',
    lesson: 'That is Plan Mode. Claude looks around and writes a plan, but changes nothing until you approve it. Use it when a mistake would be expensive.',
  },
  {
    ch: 'ch11', name: 'After the weeding', plant: 'tomato pots by the shed',
    job: 'Sprout has pulled weeds all morning and still thinks of nothing but weeds. The next job: pick the ripe tomatoes.',
    set: 'swap:herbs:tomatoes|wear:weeds',
    rows: [
      { tag: 'Last job', ask: 'What about the last job?', right: 'Clear the weeding from your mind,', wrong: [
        ['Keep the whole morning in mind,', 'go:herbs|fuss:herbs:green|empty:herbs|put:corner:weeds|say:Forty red weeds, pulled.',
          'With the morning still in its head, Sprout weeded the tomatoes. A new job deserves a fresh start.'],
        ['Do two jobs at the same time,', 'go:herbs|fuss:herbs:green|go:tulips|fuss:tulips:green|go:herbs|say:I picked a tulip and weeded a tomato.',
          'The two jobs got mixed up. Finish one, clear the table, then start the next.'],
      ] },
      { tag: 'New job', ask: 'What is the new job?', right: 'pick the red tomatoes in this bed,', wrong: [
        ['go on from where you left off,', 'go:tulips|fuss:tulips:green|empty:tulips|say:I left off at: pull everything.',
          'After a fresh start there is nothing to go on from. Name the place and the goal again.'],
        ['pick whatever looks good to you,', 'go:player|look:player|wait:.5|hold:mug|say:I picked your coffee mug.',
          'It does look good. Say what to pick and where it grows.'],
      ] },
      { tag: 'Check', ask: 'How do you check?', right: 'and show me what has changed.', wrong: [
        ['and tell me when it is finished.', 'go:herbs|fuss:herbs:red|go:player|hold:crate|say:Finished. Most of it is tomato.',
          'Most of it? "Finished" is a word, not a check. Ask to see what changed.'],
        ['and leave the garden spotless.', 'go:herbs|fuss:herbs:red|empty:herbs|go:corner|say:Spotless. The tomatoes were spots.',
          'You asked for spotless. The tomatoes went out with the weeds. Look at the changes before you say thank you.'],
      ] },
    ],
    right: 'wear|spin|eyes:happy|go:herbs|fuss:herbs:red|hold:crate|go:player|say:Twelve red ones picked. Three green ones still on the plant.',
    lesson: 'These are your slash commands. /clear gives a new job a fresh start, and /diff shows exactly what changed.',
  },
  {
    ch: 'ch03', name: 'The fern that is always thirsty', plant: 'a big fern in a stone urn',
    job: 'The fern needs one cup of water every day. But Sprout starts each morning without remembering the day before.',
    set: 'swap:tulips:fern|dry:tulips',
    rows: [
      { tag: 'Where', ask: 'Where does the rule go?', right: 'Write this on the noticeboard:', wrong: [
        ['Remember this for ever:', 'nod|say:For ever!|card:The next morning|eyes:wide|say:Good morning. I am Sprout. Have we met?',
          'What you only say is gone the next morning. What is written on the board is read every day.'],
        ['Tell this to the fern:', 'go:tulips|say:Fern! One cup a day!|card:The next morning|look:tulips|say:The fern knows. What was I going to do?',
          'The fern remembers it perfectly. Write the rule where Sprout looks every morning.'],
      ] },
      { tag: 'The rule', ask: 'What does the rule say?', right: '"One cup for the fern, every day."', wrong: [
        ['"Be good to the fern, you know how."', 'notice:Be good to the fern|card:The next morning|go:tulips|put:tulips:teapot|say:I did not know how. I made it tea.',
          'A rule is for someone who was not there. Write the one cup down.'],
        ['"All we ever said about any fern: ..."', 'notice:FERNS, part 1 of 212|card:The next morning|look:notice|wait:1|card:The next evening|say:Page 90. Still no water.',
          'The rule is in there somewhere, on page 140. Keep the board short, or the important line drowns.'],
      ] },
      { tag: 'For whom', ask: 'Who gets to see it?', right: 'Leave it up for the whole team.', wrong: [
        ['Take it down before you go home.', 'notice:One cup for the fern|wait:.5|notice|card:The next morning|look:notice|say:A very clean board. No jobs today.',
          'The rule was right, but it was gone in the morning. It has to stay on the board.'],
        ['Keep a copy, but only for me.', 'notice|help:tulips,tulips:flood|say:The helpers did not see your copy.',
          'Your helpers each gave it a cup, and one more to be sure. A rule for the team belongs where the team can read it.'],
      ] },
    ],
    right: 'notice:One cup for the fern, every day|card:The next morning|look:notice|say:It is on the board: one cup for the fern.|go:tulips|water:tulips|good:tulips|say:One cup. Same tomorrow.',
    lesson: 'That board is CLAUDE.md. Claude reads it at the start of every session, so what you write there does not have to be said again. Short rules work best.',
  },
  {
    ch: 'ch02', name: 'The usual bouquet', plant: 'an arch of white roses',
    job: 'A visitor asks for "the usual". In this garden that means three white roses. Sprout has never heard of it.',
    set: 'put:corner:book',
    rows: [
      { tag: 'Source', ask: 'Where does the answer come from?', right: 'Look it up in our garden book,', wrong: [
        ['Take a guess, you are clever,', 'go:herbs|hold:cabbage|go:player|say:One usual cabbage.',
          'It was a confident guess. Sprout cannot know what a word means in your garden until it is written down.'],
        ['Do it the way every garden does,', 'go:roses|hold:redroses|go:player|say:A dozen red roses. Everyone does red.',
          'That is the usual everywhere else. Here it is three white ones, and only your own book says so.'],
      ] },
      { tag: 'Page', ask: 'Which page?', right: 'on the page "What our words mean",', wrong: [
        ['on the page "What we stopped selling",', 'go:corner|go:player|hold:onions|say:The onion crown. Very rare now.',
          'It came from the page of things you gave up. One subject per page, with a clear title, prevents this.'],
        ['starting on page 1, all four hundred,', 'go:corner|look:book|card:Some time later|look:book|say:Page 212 is about gravel. Where is the visitor?',
          'The visitor went home. Small pages with clear titles are quicker than one enormous book.'],
      ] },
      { tag: 'Next time', ask: 'What about next time?', right: 'and tell me if the page is wrong.', wrong: [
        ['and keep whatever you learn a secret.', 'go:corner|hold:whiteroses|go:player|say:Three white. The page says four. I will not mention it.',
          'The bouquet is right and the book is still wrong. The next helper will bring four. Keep the book up to date.'],
        ['and change the recipe a little.', 'go:corner|hold:whiteroses|put:player:cabbage|say:Three white roses and a surprise.',
          'Now it is no longer the usual. The book is there so that everybody does the same.'],
      ] },
    ],
    right: 'go:corner|look:book|wait:.6|go:tulips|fuss:tulips:white|hold:whiteroses|go:player|say:The usual: three white roses. The page is correct.',
    lesson: 'That book is your Business Brain: a folder with your words, your prices, your customers. Claude cannot guess them, but it can read them.',
  },
  {
    ch: 'ch04', name: 'Three things to remember', plant: 'a stone birdbath',
    job: 'Three facts, three places. Never dig by the pipe. The path is wet until Friday. And there is a way to prune roses.',
    set: 'label:middle:PIPE',
    rows: [
      { tag: 'Pipe rule', ask: '"Never dig by the pipe."', right: 'Pipe rule: on the noticeboard.', wrong: [
        ['Pipe rule: on a leaf over there.', 'notice|spin|say:The leaf flew away.|go:middle|dig:middle|jet:middle|say:I found the pipe.',
          'A rule that counts for everyone, for ever, needs a place everyone reads. That is the board.'],
        ['Pipe rule: in my own pocket.', 'notice|help:middle,middle:dig|jet:middle|say:The helpers never saw your pocket.',
          'You knew the rule. The helpers did not. Team rules belong on the board that everyone reads.'],
      ] },
      { tag: 'Wet path', ask: '"The path is wet until Friday."', right: 'Wet path: in your own notebook.', wrong: [
        ['Wet path: carved in the big stone.', 'put:middle:stone|card:The next summer|look:middle|say:I may not cross. It is wet until Friday.',
          'It has been dry for a year. A fact that runs out on Friday should not be carved in stone.'],
        ['Wet path: we will surely notice.', 'go:middle:fast|spin|spin|puddle:middle|say:I noticed.',
          'It noticed at full speed. Facts that matter for a few days can go in the notebook.'],
      ] },
      { tag: 'Pruning', ask: '"How to prune roses, step by step."', right: 'Pruning: on a card in the shed.', wrong: [
        ['Pruning: read out every morning.', 'say:Step 1 of 40. Take the shears...|card:Noon|say:Step 38. Now, what was the job today?',
          'Forty steps every morning, even when nobody prunes. Keep long instructions on a card, and take it out when it is needed.'],
        ['Pruning: no need, it is easy.', 'go:roses|stick:roses|say:Pruned.',
          'Those were the roses. A way of working that is written nowhere gets invented again each time.'],
      ] },
    ],
    right: 'notice:Never dig by the pipe|hold:paper|wait:.5|hold|go:shed|hold:card|wait:.5|hold|go:roses|prune:roses|good:roses|say:Board, notebook, card. Everything has a place.',
    lesson: 'CLAUDE.md holds the rules for everyone. Auto-memory is the notebook Claude keeps itself, good for facts that expire. A skill is the card you take out when the job comes up.',
  },
  {
    ch: 'ch07', name: 'The full basket', plant: 'three red geranium pots',
    job: 'Sprout can carry only so much. The basket is full from this morning. The job: bring the three red pots to the bench.',
    set: 'put:herbs:redpots|wear:basket',
    rows: [
      { tag: 'Old load', ask: 'What about the full basket?', right: 'Keep the list, drop the rest,', wrong: [
        ['Just put it all on top,', 'go:herbs|wear:tower|fuss:middle:paper|say:Something fell out. It was the job.',
          'When too much goes in, something falls out, and it may be your instruction. Make room first.'],
        ['Get a basket of double size,', 'wear:bigbasket|go:herbs|eyes:wide|look:up|say:The pots are in here. So is everything else.',
          'More room is not the same as order. In a very full basket the important things are hard to find.'],
      ] },
      { tag: 'New load', ask: 'What goes in?', right: 'take only the three red pots,', wrong: [
        ['take what could be useful,', 'go:shed|wear:tower|go:roses|go:tulips|say:A rake, a boot, a brick. No room for pots.',
          'All of it could be useful one day. None of it was the job. Carry only what this job needs.'],
        ['take a look at all of it first,', 'look:roses|wait:.4|look:tulips|wait:.4|look:shed|wait:.4|look:bench|card:Much later|say:I have looked at everything. The basket is full of looking.',
          'Everything Sprout reads takes room too. Point it at the right bed.'],
      ] },
      { tag: 'The end', ask: 'When does it end?', right: 'and stop at the bench.', wrong: [
        ['and then see what else.', 'go:bench|put:bench:redpots|go:tulips|fuss:tulips:green|empty:tulips|say:I saw something else. It was tulips.',
          'An open end is an invitation. Say where the job stops.'],
        ['and start over from zero.', 'go:bench|put:bench:redpots|wait:.4|take:redpots|go:herbs|put:herbs:redpots|say:Back to zero.',
          'You are back where you began, with less energy. Clear when a job is over, not in the middle.'],
      ] },
    ],
    right: 'wear|hold:list|wait:.4|go:herbs|take:redpots|hold:pot|go:bench|put:bench:redpots|hold|good:bench|say:Three red pots, one bench, empty basket.',
    lesson: 'The basket is the context window. /compact keeps the decisions and drops the rest. /clear empties it. The less you load, the better and cheaper the work.',
  },
  {
    ch: 'ch08', name: 'The Friday hedge', plant: 'a hedge clipped like a duck',
    job: 'Each Friday you explain how to cut the round bush, and each Friday it gets a new shape.',
    set: 'put:tulips:ballbush|empty:tulips',
    rows: [
      { tag: 'Where', ask: 'Where do the steps go?', right: 'Put the steps on a card in the shed,', wrong: [
        ['Listen well, one more time, please,', 'nod|go:tulips|fuss:tulips:green|take:ballbush|put:tulips:duckbush|say:You said "round". Ducks are round.',
          'Told from memory, the job comes out a little different each week. Write it once and use the card.'],
        ['Put the steps on the noticeboard,', 'notice:HEDGE: steps 1 to 30|card:Monday|look:notice|wait:.6|say:Thirty steps about a hedge. The job today is tulips.',
          'It works, but now Sprout reads thirty hedge steps before every other job. A card is only read when it is needed.'],
      ] },
      { tag: 'Title', ask: 'When should the card be used?', right: 'marked "for the round bush",', wrong: [
        ['marked "various useful things",', 'go:shed|eyes:dots|look:shed|say:Forty cards. All of them say "useful".',
          'Sprout chooses a card by its title. "Various useful things" tells it nothing.'],
        ['marked "for every single job",', 'go:roses|stick:roses|go:bench|fuss:bench:dirt|say:Bench trimmed.',
          'The card came out for every job. The title decides when it is used, so make it exact.'],
      ] },
      { tag: 'Steps', ask: 'What is on the card?', right: 'with string, cut and sweep, in order.', wrong: [
        ['with the steps in any order at all.', 'go:tulips|fuss:tulips:dirt|say:Swept.|fuss:tulips:green|say:Cut. Now it needs sweeping.',
          'First swept, then cut. On a card for someone else, the order is half the job.'],
        ['with a nice drawing on the front.', 'go:tulips|fuss:tulips:green|take:ballbush|put:tulips:duckbush|say:I followed the drawing.',
          'The drawing was a duck. Sprout follows what is on the card, so put the steps there.'],
      ] },
    ],
    right: 'go:shed|hold:card|go:tulips|fuss:tulips:green|good:tulips|hold|say:Round. Card back in the shed until next Friday.',
    lesson: 'That card is a skill: a SKILL.md with steps you write once. Claude sees its description, and opens the whole card only when the job fits.',
  },
  {
    ch: 'ch09', name: 'A card for the seedlings', plant: 'a table of seedlings',
    job: 'You want a card for potting seedlings. Nobody has ever done this job with Sprout before.',
    set: 'empty:tulips|put:tulips:pots',
    rows: [
      { tag: 'First step', ask: 'What comes first?', right: 'Let us pot three of them together,', wrong: [
        ['Write the perfect card right away,', 'hold:card|go:tulips|take:pots|put:tulips:upsidepots|say:Step 4 says: turn over. I turned them over.',
          'Step 4 meant the seed bag. A card written before the work is full of guesses.'],
        ['Read a thick book on pots at once,', 'look:up|card:Three days later|go:player|say:In 1840 pots were taxed. The seedlings are not in pots.',
          'Reading is not doing. Do the job once, together, and the steps show themselves.'],
      ] },
      { tag: 'Notes', ask: 'What do you write down?', right: 'note each time that I correct you,', wrong: [
        ['note only the parts that go well,', 'go:tulips|fuss:tulips:dirt|say:Note: the soil was lovely.|take:pots|put:tulips:upsidepots|say:It went well. Twice.',
          'The same mistake came back, because nobody wrote it down. The corrections are the useful part.'],
        ['note what the weather is doing,', 'look:up|hold:paper|wait:.6|say:Cloud. Cloud. Bird. Which end is the root?',
          'Fine notes, wrong subject. Write down the questions Sprout asks and the corrections you give.'],
      ] },
      { tag: 'Test', ask: 'And when the card is ready?', right: 'then test the card on a new one.', wrong: [
        ['then frame the card, it is done.', 'hold:card|go:shed|say:It looks beautiful on the wall.|go:tulips|take:pots|put:tulips:upsidepots',
          'It is a beautiful card with one mistake in it. Try it on a fresh case before you trust it.'],
        ['then never change the card again.', 'card:A month later|hold:card|go:corner|fuss:corner:dirt|say:The card says the pots are here. They moved.',
          'The pots moved and the card did not. When something changes, update the card.'],
      ] },
    ],
    right: 'go:player|nod|go:tulips|fuss:tulips:dirt|hold:card|wait:.4|say:Correction noted: green end up.|fuss:tulips:green|swap:tulips:seedlings|good:tulips|hold|say:The new one worked. The card is good.',
    lesson: 'Build a skill the same way: do the job with Claude first, note every correction, write the SKILL.md from those notes, and test it on a new case.',
  },
  {
    ch: 'ch10', name: 'One small daisy', plant: 'a patch of daisies',
    job: 'One daisy has to move half a metre. In the shed: a hand trowel, and a digger the size of a bus.',
    set: 'empty:tulips|put:tulips:daisy',
    rows: [
      { tag: 'Tool', ask: 'Which tool?', right: 'Take the small hand trowel,', wrong: [
        ['Take the biggest digger,', 'go:shed|ride:digger|go:tulips|dig:tulips|dig:middle|take:daisy|say:The daisy is in here somewhere.',
          'It works for a tree stump. For a daisy it is a crater, and a bill.'],
        ['Take the tool you had last,', 'look:shed|ride:digger|go:tulips|dig:tulips|take:daisy|say:Last time was a tree.',
          'The last tool was the digger. If you never choose, you pay for whatever happens to be switched on.'],
      ] },
      { tag: 'Effort', ask: 'How much effort?', right: 'move it next to the roses,', wrong: [
        ['think about it until sunset,', 'go:tulips|look:tulips|spin|card:Sunset|say:It is a daisy. I am now certain.',
          'Deep thought costs time and money. A small, clear job does not need it.'],
        ['do it at the highest speed,', 'go:tulips:fast|take:daisy|go:roses:fast|go:bench:fast|put:bench:daisy|put:player:receipt|say:Express service. The bill is by your feet.',
          'It was fast. It was also the most expensive daisy in town. Pay for speed only when speed matters.'],
      ] },
      { tag: 'Big tool', ask: 'And the big tool?', right: 'keep the digger for the stump.', wrong: [
        ['sell the digger, it is too big.', 'ride|card:Nine years later|go:corner|fuss:corner:dirt|say:The stump moved! One millimetre.',
          'Some jobs really are big. Keep the strong tool, and use it for the hard work.'],
        ['use the digger for the weeds.', 'ride:digger|go:roses|dig:roses|empty:roses|say:No more weeds. No more roses.',
          'Weeds are small work as well. The size of the job picks the tool.'],
      ] },
    ],
    right: 'go:shed|hold:trowel|go:tulips|fuss:tulips:dirt|take:daisy|go:roses|put:roses:daisy|hold|good:roses|say:Moved. Cost: almost nothing.',
    get lesson() {
      const f = F();
      return `Models are tools of different sizes. ${f.haiku?.name || 'Haiku'} moves daisies for very little money. Keep ${f.opus?.name || 'Opus'} for the stump. You choose with /model.`;
    },
  },
  {
    ch: 'ch13', name: 'The weather behind the hedge', plant: 'a brass weather station',
    job: 'Will it rain today? The weather station knows, but it stands behind the hedge and Sprout cannot see it.',
    set: 'put:corner:station',
    rows: [
      { tag: 'Source', ask: 'How does Sprout find out?', right: 'Run a cable to the station,', wrong: [
        ['Look very hard at the sky,', 'look:up|eyes:wide|wait:1.6|say:It is up.',
          'All Sprout can see is the garden. What lies outside must be connected first.'],
        ['Imagine what it would say,', 'eyes:closed|wait:1|say:It says: 40 degrees, with light frogs.',
          'That was invented, and said with full confidence. For real facts, connect the real source.'],
      ] },
      { tag: 'Socket', ask: 'Where does the cable go?', right: 'into the socket for weather,', wrong: [
        ['into the spout of the teapot,', 'put:shed:teapot|go:shed|fuss:shed:white|say:Today: tea, with a chance of milk.',
          'Good cable, wrong socket. If the setting is in the wrong place, Sprout never sees the station.'],
        ['into every socket you can find,', 'go:corner|go:shed|go:bench|shake|say:Weather, radio, a doorbell and someone called Uwe. All at once.',
          'Every connection talks. Connect the ones this job needs, and leave the rest.'],
      ] },
      { tag: 'Question', ask: 'And then?', right: 'and ask it: rain today?', wrong: [
        ['and order it to rain.', 'go:corner|look:corner|say:The station can only tell. It cannot rain.',
          'A connection does what the other side offers, and no more. This one gives reports.'],
        ['and copy out all its numbers.', 'go:corner|put:middle:papers|put:tulips:papers|put:roses:papers|say:Forty years of numbers. Was there a question?',
          'There was. Ask it in plain words, and let Sprout fetch the one thing you need.'],
      ] },
    ],
    right: 'go:corner|fuss:corner:yellow|look:corner|wait:.5|go:player|say:Rain at four. The station told me.|go:herbs|look:up|eyes:happy',
    lesson: 'That cable is an MCP server. It connects Claude to a tool it cannot see by itself, such as your calendar or your tickets. After that you ask in plain words.',
  },
  {
    ch: 'ch14', name: 'Three beds before lunch', plant: 'three tall sunflowers',
    job: 'Three beds are full of weeds and lunch is soon. The beds have nothing to do with each other.',
    set: 'put:roses:weeds|put:tulips:weeds|put:herbs:weeds',
    rows: [
      { tag: 'Helpers', ask: 'Who does the work?', right: 'Send one helper to each bed,', wrong: [
        ['Do all three beds on your own,', 'go:roses|fuss:roses:green|go:tulips|fuss:tulips:green|card:Supper time|go:herbs|fuss:herbs:green|say:Is it lunch yet?',
          'One after the other takes three times as long. Jobs that do not need each other can run side by side.'],
        ['Send all three to the rose bed,', 'help:roses,roses,roses:spin|say:They are weeding each other.',
          'Three helpers on one bed are in each other\'s way. Split the work so that nobody shares a spot.'],
      ] },
      { tag: 'Briefing', ask: 'What are the helpers told?', right: 'say: weeds only, leave the roots,', wrong: [
        ['say: you all know what I mean,', 'help:roses,tulips,herbs:look|say:They say: hello, we are new. What do you mean?',
          'A helper starts fresh. It did not hear your talk with Sprout, so tell it everything it needs.'],
        ['say: use every tool in the shed,', 'help:roses,tulips,herbs:dig|say:They used every tool.',
          'If you do not limit the tools, a helper has them all. A weeder needs no spade.'],
      ] },
      { tag: 'Report', ask: 'What comes back?', right: 'and bring me one line each.', wrong: [
        ['and bring me all the weeds.', 'help:roses,tulips,herbs:fuss|put:player:weeds|put:player:weeds:2|put:player:weeds:3|say:You asked to see them.',
          'Now you stand in the weeds yourself. A helper saves you room only if it brings back a short answer.'],
        ['and report to one another.', 'help:tulips,tulips,tulips:look|card:After lunch|say:They are still reporting.',
          'They told each other everything, and you nothing. Ask for one short report to you.'],
      ] },
    ],
    right: 'help:roses,tulips,herbs:fuss|take:weeds|good:roses|good:tulips|good:herbs|say:Roses: clear. Tulips: clear. Herbs: clear. Lunch.',
    lesson: 'Those helpers are subagents. Each works on its own and reports back in short, so your main conversation stays clean. Brief each one as if it were new, because it is.',
  },
  {
    ch: 'ch15', name: 'The open gate', plant: 'a brass-hinged garden gate',
    job: 'Sprout may prune. It must never dig, because of the pipe. And the gate has to be shut after every job.',
    set: 'label:middle:PIPE|put:corner:gate',
    rows: [
      { tag: 'Allowed', ask: 'What may Sprout do?', right: 'Prune: yes. Dig: never.', wrong: [
        ['Do whatever you want.', 'go:middle|dig:middle|jet:middle|say:I wanted to know what was under the sign.',
          'Without a "never", the pipe was just a question of time.'],
        ['Ask me about each thing.', 'go:player|say:May I turn left?|wait:.3|say:May I stop turning left?|wait:.3|say:May I ask something?',
          'It is very safe, and nothing gets done. Say yes in advance to the harmless things.'],
      ] },
      { tag: 'Outside', ask: 'And going outside?', right: 'Leaving the garden: ask first.', wrong: [
        ['Leaving the garden: go ahead.', 'go:corner|vanish|card:Two days later|appear|go:player|hold:postcard|say:The sea is large. I brought a card.',
          'It had permission. For steps you want to see yourself, use "ask".'],
        ['Leaving the garden: rather not.', 'go:corner|look:corner|say:I would rather not.|vanish|wait:1|appear|hold:postcard|say:But I did.',
          '"Rather not" is a wish. A real rule says allow, ask or never.'],
      ] },
      { tag: 'Gate', ask: 'Who shuts the gate?', right: 'The gate shuts by itself.', wrong: [
        ['Try to think of the gate.', 'go:roses|prune:roses|go:player|say:Pruned! Was there something else?|duck:herbs',
          'Sprout remembers it nearly always. A duck needs only the one time. What must happen every time should not depend on memory.'],
        ['I will shut it for you.', 'go:roses|prune:roses|look:player|wait:.6|duck:herbs|say:You were going to do something.',
          'You forgot. It happens to everyone. Let the gate close itself.'],
      ] },
    ],
    right: 'go:roses|prune:roses|good:roses|fuss:corner:yellow|say:Pruned. The gate closed behind me. The duck is outside and cross.',
    lesson: 'Allow, ask and deny are permission rules. The gate that shuts itself is a hook: it runs every time, whether or not Claude thinks of it.',
  },
  {
    ch: 'ch16', name: 'Six in the morning', plant: 'a sundial',
    job: 'The beds need water at six every morning. At six you are still asleep at home.',
    set: 'dry:roses|dry:tulips|dry:herbs',
    rows: [
      { tag: 'Place', ask: 'Where does Sprout live?', right: 'Stay in the shed, it is always open,', wrong: [
        ['Stay in my bag, I go home at five,', 'go:player|vanish|card:Six in the morning|droop:roses|droop:tulips|droop:herbs',
          'Sprout is in a closed bag, ten streets away. For night work it needs a place that stays switched on.'],
        ['Stay by the door and wait for me,', 'go:player|card:Six in the morning|eyes:wide|look:player|card:Nine in the morning|say:You are here! What was the job?',
          'It waited very well. Give it a place to live and a time to start, and it does not need you there.'],
      ] },
      { tag: 'Time', ask: 'When does it start?', right: 'water the beds at six each morning,', wrong: [
        ['water the beds when you feel like it,', 'card:Three at night|wear:lantern|go:roses|flood:roses|card:Four at night|flood:roses|say:I felt like it. Twice.',
          'A feeling is not a clock. Give it a schedule.'],
        ['ask me for a yes at six each morning,', 'card:Six in the morning|go:player|say:Hello? May I water? Hello?|card:Seven in the morning|say:Hello?',
          'Nobody was awake to say yes. A night job needs its permission in advance, for just that job.'],
      ] },
      { tag: 'Report', ask: 'What do you find at nine?', right: 'and leave me a note to check.', wrong: [
        ['and order more water if you like.', 'card:Six in the morning|water:roses|card:Nine in the morning|puddle:middle|puddle:roses|puddle:tulips|say:Forty thousand litres. It was on offer.',
          'It spent your money while you slept. Let it prepare, and keep the last word on big steps.'],
        ['and do not trouble me with it.', 'card:Six in the morning|go:roses|fuss:roses:dirt|card:A week later|droop:roses|droop:tulips|say:The tap was off. You said not to trouble you.',
          'It was dry for a week, and nobody knew. Work you cannot see needs to leave a trace.'],
      ] },
    ],
    right: 'go:shed|card:Six in the morning|go:roses|water:roses|go:tulips|water:tulips|go:herbs|water:herbs|good:roses|good:tulips|good:herbs|put:player:note|card:Nine in the morning|say:Good morning. The note is by your feet.',
    lesson: 'A machine that is always on, a schedule, and a note for you to check. That is how Claude Code works while you sleep, and you still decide.',
  },
  {
    ch: 'ch17', name: 'The morning bouquet', plant: 'a cherry tree in blossom',
    job: 'Build something that runs by itself: each morning, a visitor gets a bouquet from what is in flower that day.',
    set: 'put:corner:book',
    rows: [
      { tag: 'Look', ask: 'What does it look at?', right: 'See what is in flower today,', wrong: [
        ['Recall what flowers in spring,', 'eyes:closed|wait:.6|say:Sunflowers!|go:player|hold:pot|say:There were no sunflowers.',
          'It did not look, so it made something up. A product has to fetch the real facts first.'],
        ['Say something nice on flowers,', 'go:player|say:Flowers are the smiles of the ground.|wait:.6|say:That was all.',
          'It is a nice sentence, but nobody gets a bouquet. Start from the garden as it is today.'],
      ] },
      { tag: 'Decide', ask: 'What does it decide?', right: 'choose three that go together,', wrong: [
        ['choose all, so none feels sad,', 'go:roses|empty:roses|go:tulips|empty:tulips|go:herbs|empty:herbs|hold:tower|say:Nobody is sad. Nothing is left.',
          'Tomorrow there is no bouquet. A clear choice is part of the design.'],
        ['choose by vote of the helpers,', 'help:tulips,tulips,tulips:look|card:At noon|say:Two votes for tulip, one for lunch.',
          'Three helpers for one small choice. Keep a product as simple as the job allows.'],
      ] },
      { tag: 'Show', ask: 'Who sees it first?', right: 'write the card, show it to me,', wrong: [
        ['write the card and send it out,', 'put:middle:papers|say:Dear Valued Cabbage. Sent to 300 people.',
          'One small mistake, three hundred times. Let it write, and read it yourself before it goes out.'],
        ['write the card and store it away,', 'hold:card|go:shed|hold|say:Filed under C, for card.',
          'It made something and nobody saw it. The result has to reach a person.'],
      ] },
      { tag: 'Deliver', ask: 'And then?', right: 'and give it over when I say yes.', wrong: [
        ['and give it over before I look.', 'hold:onions|go:player:fast|say:Delivered. It was a little bit onion.',
          'Your yes is the guardrail. Keep it in front of anything that reaches a visitor.'],
        ['and give it over when you are sure.', 'hold:bouquet|look:up|card:Winter|say:I am nearly sure.',
          'Sure is hard to measure. A person says yes, and then it goes out.'],
      ] },
    ],
    right: 'go:roses|look:roses|go:tulips|look:tulips|fuss:tulips:pink|hold:bouquet|go:player|say:Rose, tulip, thyme. Card: "Picked at six, for you." Yes?|nod|eyes:happy|say:Delivered. Same time tomorrow.',
    lesson: 'Look, decide, show, act. That is a finished product, built from everything you have learned. You gave the instruction, and it holds without you in the garden.',
  },
];
