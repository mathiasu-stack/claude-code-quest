// Quiz text (questions, options, explanations) is written with `backticks`
// for commands, like Markdown. Render those as <code>, for every chapter's
// knowledge checks and theoretical tests (ch01 playtest, 2026-12-21: options
// showed raw backticks). Text outside backticks is left as authored HTML.
function kcInline(s) {
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return String(s ?? '').replace(/`([^`]+)`/g, (m, code) => '<code>' + esc(code) + '</code>');
}
window.kcInline = kcInline;

// Lesson videos are links, not embeds (owner decision 2026-11-25): each
// entry is { title, channel, url, start? }, checked to exist when it was added.
// `start` (seconds, optional) deep-links into a section of a longer video:
// the url stays a plain watch?v= link and the time is appended here.
// Lessons without a relevant, current video show nothing.
function renderVideoLinks(videos) {
  const list = (videos || []).filter(v => v && typeof v === 'object' && /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(v.url || ''));
  if (!list.length) return '';
  const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const start = (v) => (Number.isInteger(v.start) && v.start > 0 ? v.start : 0);
  const mmss = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  return `
    <div class="video-links">
      <div class="video-links-label">Watch</div>
      ${list.map(v => `
        <a class="video-link" href="${esc(v.url + (start(v) ? '&t=' + start(v) + 's' : ''))}" target="_blank" rel="noopener noreferrer">
          <span class="video-link-title">${esc(v.title)}${start(v) ? ` <span class="video-link-start">(from ${mmss(start(v))})</span>` : ''}</span>
          <span class="video-link-channel">${esc(v.channel)} · YouTube</span>
        </a>`).join('')}
      <div class="video-links-note">Third-party videos can lag the product. Where a video and this lesson disagree, the lesson was checked more recently.</div>
    </div>`;
}

// The first place a new player meets "+50 PP": say once what it is.
const PP_HINT = 'PP are Performance Points. You earn them for lessons, practice and tests, and they raise your level.';

function renderLesson(chapterId, lessonId, targetEl = null) {
  const ch = CURRICULUM.find(c => c.id === chapterId);
  if (!ch) return;
  const lesson = ch.lessons.find(l => l.id === lessonId);
  if (!lesson) return;

  const progress = window.App.progress;
  const alreadyDone = Progress.isLessonComplete(progress, lessonId);
  // The knowledge check gates "Mark as Complete": only a CORRECT answer
  // resolves it. After a wrong one the lesson shows where the answer is, the
  // options rest for 10 s, and from the second miss on the question changes.
  const checkResolved = !lesson.check || Progress.isKnowledgeCheckPassed(progress, lessonId);
  const lessonIdx = ch.lessons.findIndex(l => l.id === lessonId);
  const fromPlay = !!window.App._currentParams?.fromPlay;
  // Allow the lesson to render into a custom container (e.g. the in-world
  // lesson overlay). Falls back to the dashboard's #main-content for
  // backwards-compatibility with the legacy 2D route.
  const main = targetEl || document.getElementById('main-content');

  main.innerHTML = `
    <div class="lesson-view">
      <button class="back-btn" id="back-to-chapter">← ${fromPlay ? 'Back to the office' : ch.title}</button>

      <div class="lesson-header">
        <div class="lesson-meta-top">
          <span class="chapter-tag">${Icons.chapter(ch.id)} ${ch.title}</span>
          <span class="lesson-position">Lesson ${lessonIdx + 1} of ${ch.lessons.length}</span>
          <span class="xp-badge">+${lesson.xpReward} PP</span>
        </div>
        <h1 class="lesson-title">${lesson.title}</h1>
        ${progress.completedLessons.length ? '' : `<p class="pp-hint">${PP_HINT}</p>`}
      </div>

      ${renderVideoLinks(lesson.videos)}

      <div class="lesson-content">
        ${lesson.content}
      </div>

      ${window.Practice?.placeholderHtml(lesson.id) || ''}

      ${buildKnowledgeCheck(lesson, progress, alreadyDone)}

      ${lesson.lastVerified ? `
      <div class="verify-stamp">
        <span class="verify-icon">✓</span>
        Checked with Claude Code ${lesson.verifiedAgainstVersion} on ${formatVerifyDate(lesson.lastVerified)}. A newer version is fine.
      </div>` : ''}

      <div class="lesson-footer">
        ${alreadyDone
          ? `<div class="already-done">✓ You've completed this lesson</div>
             <button class="btn-primary continue-cta" id="back-to-play">${Icons.svg('door')} ${fromPlay ? 'Return to the office' : 'Back to the 3D world'}</button>
             ${fromPlay ? '' : buildContinueCta(ch, lessonId)}`
          : `${window.Practice?.nudgeHtml(lesson.id) || ''}
             <button class="btn-primary complete-btn ${checkResolved ? '' : 'is-locked'}" id="mark-complete" ${checkResolved ? '' : 'disabled'}>
               ${checkResolved ? `Mark as complete and earn ${lesson.xpReward} PP →` : 'Answer the knowledge check above to continue'}
             </button>`
        }
        ${fromPlay ? '' : buildLessonNav(ch, lessonId)}
      </div>
    </div>
  `;

  document.getElementById('back-to-chapter').addEventListener('click', () => {
    if (window.LessonOverlay?.isOpen?.()) {
      window.LessonOverlay.close();
    } else if (fromPlay) {
      window.App.navigate('play');
    } else {
      window.App.navigate('chapter', { chapterId });
    }
  });
  const backToPlay = document.getElementById('back-to-play');
  if (backToPlay) backToPlay.addEventListener('click', () => {
    if (window.LessonOverlay?.isOpen?.()) window.LessonOverlay.close();
    else window.App.navigate('play');
  });

  if (!alreadyDone) {
    const completeBtn = document.getElementById('mark-complete');
    completeBtn.addEventListener('click', () => {
      if (completeBtn.disabled) return;
      completeLesson(ch, lesson);
    });
  }

  buildNavListeners(ch, lessonId);
  bindContinueCta();
  bindKnowledgeCheck(ch, lesson);
  if (lesson.id === 'ch01-l02') window.TestView?.mountWarmUp(main.querySelector('.lesson-content'), 'after');   // the first real run
  injectCopyButtons(main);
  window.Practice?.mount(main, lesson);   // the "Try it" terminal (ui/practice.js)
}

// ── Copy-to-clipboard for code blocks ────────────────────────────────────
// Adds a "Copy" button to every <pre> in the container (skipping simulated
// terminal mockups and pres that already have one). One delegated click
// listener per container so re-renders don't stack handlers.
function execCommandCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '-9999px';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, ta.value.length); // iOS
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => execCommandCopy(text));
  }
  return Promise.resolve(execCommandCopy(text));
}

function injectCopyButtons(container) {
  if (!container) return;
  container.querySelectorAll('pre').forEach(pre => {
    if (pre.closest('.term-shot')) return;
    if (pre.querySelector('.copy-code-btn')) return;
    pre._ccqCopyText = (pre.querySelector('code') || pre).innerText;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-code-btn';
    btn.textContent = 'Copy';
    pre.appendChild(btn);
  });

  if (container._ccqCopyBound) return;
  container._ccqCopyBound = true;
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy-code-btn');
    if (!btn) return;
    const pre = btn.closest('pre');
    const text = pre ? pre._ccqCopyText : '';
    copyTextToClipboard(text || '').then(ok => {
      btn.textContent = ok ? 'Copied ✓' : 'Copy failed. Select it and press Ctrl+C';
      if (ok) btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = 'Copy';
        btn.classList.remove('copied');
      }, 1600);
    });
  });
}

function completeLesson(ch, lesson) {
  let progress = window.App.progress;
  const levelBefore = Scoring.getLevel(progress.totalXP).label;

  progress = Progress.markLessonComplete(progress, lesson.id, lesson.xpReward);

  const streakBefore = progress.currentStreak || 0;
  progress = Progress.recordActivity(progress);
  const streakAfter = progress.currentStreak || 0;

  const allDone = ch.lessons.every(l => Progress.isLessonComplete(progress, l.id));
  if (allDone) {
    progress = Progress.recordTestResult(progress, ch.practicalTest.id + '_unlock_signal', { passed: false, score: 0 }, 0);
  }

  if (window.Achievements) {
    progress = Achievements.checkAfterLesson(progress, ch, lesson);
    progress = Achievements.checkAfterActivity(progress, streakBefore, streakAfter);
  }

  Progress.save(progress);
  window.App.progress = progress;

  window.App.refreshSidebar();
  showXpToast(lesson.xpReward);
  // Audio: PP ping always; level-up fanfare if the tier label changed.
  try { window.PlayAudio?.ppPing?.(); } catch {}
  const levelAfter = Scoring.getLevel(progress.totalXP).label;
  if (levelAfter !== levelBefore) {
    try { window.PlayAudio?.levelUp?.(); } catch {}
  }

  const btn = document.getElementById('mark-complete');
  if (btn) {
    const fromPlay = !!window.App._currentParams?.fromPlay;
    const nextHint = window.PlayHints?.getNextHintForLesson?.(lesson.id);
    // In the 3D world the NPC says this themselves once the window closes.
    if (nextHint) {
      try { sessionStorage.setItem('ccq_next_stop', JSON.stringify({ lessonId: lesson.id })); } catch {}
    }
    const wrapper = document.createElement('div');
    // Always include a "Return to 3D World" button. When the lesson was
    // entered via play mode, also auto-redirect after 1.4s. When entered
    // from the dashboard, the button stays so the user can choose.
    wrapper.innerHTML = `
      <div class="already-done">✓ Lesson complete!${fromPlay ? ' Heading back to the office…' : ''}</div>
      ${nextHint && !fromPlay ? `<div class="next-hint-banner">${Icons.svg('pin')} <strong>Next stop:</strong> ${nextHint}</div>` : ''}
      <button class="btn-primary continue-cta" id="back-to-play">${Icons.svg('door')} ${fromPlay ? 'Return to the office now' : 'Back to the 3D world'}</button>
      ${fromPlay ? '' : buildContinueCta(ch, lesson.id)}
    `;
    btn.replaceWith(...Array.from(wrapper.childNodes));
    const backBtn = document.getElementById('back-to-play');
    backBtn.addEventListener('click', () => {
      if (window.LessonOverlay?.isOpen?.()) window.LessonOverlay.close();
      else window.App.navigate('play');
    });
    if (fromPlay) {
      setTimeout(() => {
        if (!backBtn.isConnected) return;   // already left this lesson
        if (window.LessonOverlay?.isOpen?.()) {
          window.LessonOverlay.close();
        } else if (window.App._currentView === 'lesson') {
          window.App.navigate('play');
        }
      }, 1400);
    } else {
      bindContinueCta();
    }
  }
}

// Fisher-Yates shuffle on a copy of the array — used to randomize the
// knowledge-check option order on every render so the player can't pass
// by clicking position B every time (every authored KC in the
// curriculum currently has correctIndex: 1, which made that the meta).
function _shuffleIndexes(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Live record of the displayed→original-index mapping per lesson id, so
// the click handler can compare against the ORIGINAL correctIndex from
// the curriculum data without needing to re-shuffle.
const _kcDisplayOrder = new Map();

// The question to ask now: the lesson's own one, and after two wrong answers the
// others about this lesson from the chapter's quiz (one answer only), in turn.
function currentCheck(lesson, progress) {
  const record = progress.knowledgeChecks?.[lesson.id];
  const misses = record && !record.correct ? record.attempts : 0;
  if (misses < 2) return lesson.check;
  const ch = CURRICULUM.find(c => c.lessons.includes(lesson));
  const others = (ch?.theoreticalTest?.questionPool || [])
    .filter(q => q.type !== 'multi' && q.correctIndexes?.length === 1 && String(q.explanation).startsWith(`Lesson "${lesson.title}"`))
    .map(q => ({ question: q.prompt, options: q.options, correctIndex: q.correctIndexes[0], explanation: q.explanation }));
  return [...others, lesson.check][(misses - 2) % (others.length + 1)];
}

// The part of the lesson that answers a question: the block that shares the most
// telling words with the right answer and its explanation. Rare words count more.
function findPassage(content, c) {
  if (!content) return null;
  const words = (s) => new Set((String(s).replace(/<[^>]+>/g, ' ').toLowerCase().match(/[\p{L}\d/_.-]{3,}/gu) || [])
    .map(w => w.replace(/^[.\-_]+|[.\-_]+$/g, '').replace(/(ing|ed|es|s)$/, '')).filter(w => w.length > 2));
  const blocks = [...content.querySelectorAll('p, li, tr, pre, blockquote, dd, .callout')]
    .filter(el => !el.querySelector('p, li, tr, pre') && el.textContent.trim().length > 20)
    .map(el => ({ el, words: words(el.textContent) }));
  if (!blocks.length) return null;
  const weight = (w) => Math.log((blocks.length + 1) / (1 + blocks.filter(b => b.words.has(w)).length));
  const wanted = new Map();
  for (const [text, k] of [[c.question, 0.5], [c.explanation, 1], [c.options[c.correctIndex], 1.5]]) {
    for (const w of words(text)) wanted.set(w, Math.max(wanted.get(w) || 0, k * weight(w)));
  }
  let best = null;
  for (const b of blocks) {
    let score = 0;
    for (const w of b.words) score += wanted.get(w) || 0;
    score /= Math.pow(b.words.size + 6, 0.35);   // a long block matches more by chance
    if (!best || score > best.score) best = { el: b.el, score };
  }
  return best.el;
}

function showPassage(content, c) {
  clearPassage();
  const el = findPassage(content, c);
  if (!el) return false;
  el.classList.add('kc-passage');
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'btn-secondary kc-back';
  back.textContent = 'Back to the question ↓';
  back.addEventListener('click', () => document.getElementById('kc-block')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  // Not inside a list or a table: after the whole thing.
  (el.closest('table, ul, ol, dl') || el).after(back);
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  return true;
}
function clearPassage() {
  document.querySelectorAll('.kc-passage').forEach(el => el.classList.remove('kc-passage'));
  document.querySelectorAll('.kc-back').forEach(el => el.remove());
}

// The rest after a wrong answer: a countdown, then the options (or a new question).
function restCheck(ch, lesson, asked) {
  const block = document.getElementById('kc-block');
  if (!block) return;
  const buttons = [...block.querySelectorAll('.kc-option')];
  buttons.forEach(b => { b.disabled = true; });
  const note = document.createElement('div');
  note.className = 'kc-rest';
  block.querySelector('#kc-feedback').appendChild(note);
  const other = currentCheck(lesson, window.App.progress) !== asked;
  let timer = null, waited = false;
  const tick = () => {
    if (!block.isConnected) { clearInterval(timer); return; }
    const left = Progress.knowledgeCheckWaitMs(window.App.progress, lesson.id);
    if (left > 0) {
      // The seconds are for the eyes; a screen reader hears the wait once.
      if (!waited) window.App.announce(`${other ? 'A new question comes' : 'You can answer again'} in ${Math.ceil(left / 1000)} seconds.`);
      waited = true;
      note.textContent = `${other ? 'A new question' : 'You can answer again'} in ${Math.ceil(left / 1000)} s.`;
      return;
    }
    clearInterval(timer);
    if (other) {
      // The player asks for it, so the note about the miss stays readable.
      note.innerHTML = '<button type="button" class="btn-secondary kc-next">Answer a new question</button>';
      note.firstElementChild.addEventListener('click', () => {
        block.outerHTML = buildKnowledgeCheck(lesson, window.App.progress, false);
        bindKnowledgeCheck(ch, lesson);
        document.querySelector('#kc-block .kc-option')?.focus({ preventScroll: true });
      });
      if (waited) window.App.announce('The new question is ready.');
    } else {
      note.remove();
      buttons.forEach(b => { b.disabled = false; });
      if (waited) window.App.announce('You can answer again.');
    }
  };
  tick();
  if (waited) timer = setInterval(tick, 250);
}

function buildKnowledgeCheck(lesson, progress, lessonAlreadyDone) {
  if (!lesson.check) return '';
  const c = lessonAlreadyDone ? lesson.check : currentCheck(lesson, progress);
  const record = progress.knowledgeChecks?.[lesson.id];
  const passed = !!record?.correct;
  const attempted = !!record;
  // Only a correct answer (or an already-completed lesson) locks the check.
  // A wrong attempt leaves it interactive so the player can retry.
  const locked = lessonAlreadyDone || passed;

  // Display order = randomized index permutation; e.g. order=[2,0,3,1]
  // means option A in the UI is the original option 2 from the data.
  // Stored so bindKnowledgeCheck can look up the original index on click.
  const order = _shuffleIndexes(c.options.length);
  _kcDisplayOrder.set(lesson.id, order);

  return `
    <div class="knowledge-check ${locked ? 'kc-locked' : ''}" id="kc-block">
      <div class="kc-header">
        <span class="kc-icon" aria-hidden="true">${Icons.svg('target')}</span>
        <span class="kc-label">Knowledge Check</span>
        ${passed ? '<span class="kc-badge correct">✓ Correct</span>' : (attempted ? '<span class="kc-badge resolved">Try again</span>' : '')}
      </div>
      <div class="kc-question">${kcInline(c.question)}</div>
      <div class="kc-options">
        ${order.map((origIdx, displayIdx) => {
          const opt = c.options[origIdx];
          const isAnswer = origIdx === c.correctIndex;
          let cls = '';
          if (locked && isAnswer) cls = 'kc-correct';
          return `
            <button class="kc-option ${cls}" data-idx="${origIdx}" ${locked ? 'disabled' : ''}>
              <span class="kc-option-letter">${String.fromCharCode(65 + displayIdx)}</span>
              <span class="kc-option-text">${kcInline(opt)}</span>
              ${locked && isAnswer ? '<span class="kc-tick">✓</span>' : ''}
            </button>
          `;
        }).join('')}
      </div>
      <div class="kc-feedback" id="kc-feedback">${locked
        ? `<div class="kc-result ${passed ? 'correct' : 'wrong'}">${kcInline(c.explanation)}</div>`
        : (attempted ? '<div class="kc-result wrong">Not quite last time. Pick the right answer to unlock the button below and finish the lesson.</div>' : '')}</div>
    </div>
  `;
}

function bindKnowledgeCheck(ch, lesson) {
  if (!lesson.check) return;
  const block = document.getElementById('kc-block');
  if (!block || block.classList.contains('kc-locked')) return;

  const buttons = block.querySelectorAll('.kc-option');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      handleCheckAnswer(ch, lesson, idx);
    });
  });
  // The lesson was closed and opened again while the options rested.
  if (Progress.knowledgeCheckWaitMs(window.App.progress, lesson.id) > 0) restCheck(ch, lesson, currentCheck(lesson, window.App.progress));
}

function handleCheckAnswer(ch, lesson, chosenIdx) {
  let progress = window.App.progress;
  if (Progress.isKnowledgeCheckPassed(progress, lesson.id) || Progress.knowledgeCheckWaitMs(progress, lesson.id) > 0) return;
  const c = currentCheck(lesson, progress);
  const correct = chosenIdx === c.correctIndex;
  const wasFirstAttempt = !progress.knowledgeChecks?.[lesson.id];
  const alreadyPassed = Progress.isKnowledgeCheckPassed(progress, lesson.id);

  // KC tone (rising for correct, falling for incorrect).
  try {
    if (correct) window.PlayAudio?.kcCorrect?.();
    else         window.PlayAudio?.kcIncorrect?.();
  } catch {}

  let bonus = 0;
  if (correct && wasFirstAttempt && !alreadyPassed) {
    bonus = 5;
    progress = Progress.addBonusXP(progress, bonus);
  }
  progress = Progress.recordKnowledgeCheck(progress, lesson.id, correct, wasFirstAttempt);
  if (window.Achievements && correct && wasFirstAttempt) {
    progress = Achievements.checkAfterKnowledgeCheck(progress);
  }
  Progress.save(progress);
  window.App.progress = progress;
  window.App.refreshSidebar();

  const block = document.getElementById('kc-block');
  if (correct) {
    // Lock the check and reveal the answer.
    block.classList.add('kc-locked');
    block.querySelectorAll('.kc-option').forEach(btn => {
      btn.disabled = true;
      const i = Number(btn.dataset.idx);
      if (i === c.correctIndex) btn.classList.add('kc-correct');
    });
  } else {
    // Wrong answer: mark the miss, without giving the right one or the reason away.
    block.querySelectorAll('.kc-option').forEach(btn => {
      btn.classList.remove('kc-wrong');
      if (Number(btn.dataset.idx) === chosenIdx) btn.classList.add('kc-wrong');
    });
  }

  const header = block.querySelector('.kc-header');
  const existingBadge = header.querySelector('.kc-badge');
  if (existingBadge) existingBadge.remove();
  const badge = document.createElement('span');
  badge.className = `kc-badge ${correct ? 'correct' : 'resolved'}`;
  badge.textContent = correct ? '✓ Correct' : 'Try again';
  header.appendChild(badge);

  const fb = document.getElementById('kc-feedback');
  clearPassage();
  const shown = !correct && showPassage(block.closest('.lesson-view')?.querySelector('.lesson-content'), c);
  fb.innerHTML = correct
    ? `
    <div class="kc-result correct">
      <strong>✓ Correct!</strong> ${kcInline(c.explanation)}
      ${bonus ? `<div class="kc-bonus">+${bonus} PP bonus for getting it on the first try</div>` : ''}
    </div>
  `
    : `
    <div class="kc-result wrong">
      <strong>✗ Not quite.</strong> ${shown ? 'The part of the lesson to read again is marked in gold.' : 'Take another look at the lesson.'} The right answer unlocks the button below.
    </div>
  `;
  window.App.announce(correct ? 'Correct.' : 'Not quite. The part of the lesson to read again is marked.');
  if (!correct) restCheck(ch, lesson, c);

  if (bonus) {
    showXpToast(bonus);
    try { window.PlayAudio?.ppPing?.(); } catch {}
  }

  const completeBtn = document.getElementById('mark-complete');
  if (correct && completeBtn && !completeBtn.dataset.unlocked) {
    completeBtn.disabled = false;
    completeBtn.classList.remove('is-locked');
    completeBtn.textContent = `Mark as complete and earn ${lesson.xpReward} PP →`;
    completeBtn.dataset.unlocked = '1';
  }
}

function buildContinueCta(ch, currentLessonId) {
  const idx = ch.lessons.findIndex(l => l.id === currentLessonId);
  const next = ch.lessons[idx + 1];
  if (next) {
    return `<button class="btn-primary continue-cta" id="continue-next" data-chapter="${ch.id}" data-lesson="${next.id}">Continue: ${next.title} →</button>`;
  }
  return `<button class="btn-primary continue-cta" id="continue-test" data-chapter="${ch.id}">Take the chapter test →</button>`;
}

function bindContinueCta() {
  const nextBtn = document.getElementById('continue-next');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      window.App.navigate('lesson', { chapterId: nextBtn.dataset.chapter, lessonId: nextBtn.dataset.lesson });
    });
  }
  const testBtn = document.getElementById('continue-test');
  if (testBtn) {
    testBtn.addEventListener('click', () => {
      window.App.navigate('test', { chapterId: testBtn.dataset.chapter });
    });
  }
}

function buildLessonNav(ch, currentLessonId) {
  const idx = ch.lessons.findIndex(l => l.id === currentLessonId);
  const prev = ch.lessons[idx - 1];
  const next = ch.lessons[idx + 1];

  return `
    <div class="lesson-nav">
      ${prev ? `<button class="btn-secondary nav-prev" data-lesson="${prev.id}" data-chapter="${ch.id}">← ${prev.title}</button>` : '<span></span>'}
      ${next ? `<button class="btn-secondary nav-next" data-lesson="${next.id}" data-chapter="${ch.id}">${next.title} →</button>` : '<span></span>'}
    </div>
  `;
}

function buildNavListeners(ch, currentLessonId) {
  document.querySelectorAll('.nav-prev, .nav-next').forEach(btn => {
    btn.addEventListener('click', () => {
      window.App.navigate('lesson', { chapterId: btn.dataset.chapter, lessonId: btn.dataset.lesson });
    });
  });
}

function showXpToast(amount) {
  if (!amount) return;
  const toast = document.createElement('div');
  toast.className = 'xp-toast';
  toast.textContent = `+${amount} PP earned!`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('visible'), 50);
  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 400);
  }, 2500);
}

function formatVerifyDate(dateStr) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const [year, month, day] = dateStr.split('-').map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

window.Lesson = { findPassage, renderLesson, showXpToast, injectCopyButtons };
