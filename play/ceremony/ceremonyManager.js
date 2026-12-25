// ceremonyManager.js — orchestrates the promotion ceremony when the
// player passes a chapter test.
//
// The ceremony is a coordinated sequence of:
//   1. Lock-in (input frozen, camera pulls back, cinematic angle)
//   2. Spotlight drop (vertical light shaft, gold dust swirl)
//   3. Accessory unveil (per-tier — see accessoryUnveil.js)
//   4. Title transition (3D card-flip — see titleTransition.js)
//   5. NPC announcement (turn-toward-player + congrats line)
//   6. Ambient celebration (clapping NPCs, confetti)
//   7. Dance (existing animation)
//   8. Toast + resume
//
// The previous "dance only" trigger was at sessionStorage `ccq_dance_for`.
// The promotion-fired guard at localStorage `ccq_promotion_fired` makes
// this a once-per-chapter event so re-entering a passed lesson doesn't
// re-fire.
//
// Public API (called from play.js):
//   const cer = new CeremonyManager(api);
//   cer.maybeStartFromFlag();        // on entering play, if the flag is set
//   cer.update(dt, now);             // each frame
//   cer.isActive();                  // gameplay code can check & lock input
//   cer.dispose();

import * as THREE from 'three';
import { reducedMotion } from '../ui/motion.js';
import { unveilForTier } from './accessoryUnveil.js';
import { animateTitleTransition } from './titleTransition.js';
import { makeLightCone } from './lightCone.js';
import { Finale } from './finale.js';
import { spawnNpcReactions, clearNpcReactions } from './npcReactions.js';

const PROMOTION_KEY = 'ccq_promotion_fired';
const LAST_TITLE_KEY = 'ccq_promotion_last_title';
// Titles come from the ONE level ladder (engine/scoring.js), the same one
// the HUD badge, sidebar and dashboard show. A private list here used to
// say "Junior Hire" while the badge said "Junior Associate".
function currentLevelTitle() {
  const xp = window.App?.progress?.totalXP || 0;
  return window.Scoring ? window.Scoring.getLevelLabel(xp) : 'New Hire';
}
const CAPSTONE_TITLE = 'VP of AI';

function loadFiredSet() {
  try {
    const raw = localStorage.getItem(PROMOTION_KEY);
    return new Set(JSON.parse(raw || '[]'));
  } catch { return new Set(); }
}
function saveFiredSet(set) {
  try { localStorage.setItem(PROMOTION_KEY, JSON.stringify([...set])); } catch {}
}

export class CeremonyManager {
  constructor(api) {
    // api must expose:
    //   getPlayer()            -> THREE.Group
    //   getCamera()
    //   getNpcMeshes()
    //   getScene()
    //   setInputLocked(bool)
    //   setDanceUntil(ms)      -> overrides existing dance trigger
    //   playerPromotionTier(t) -> rebuild player with tier accessories
    //   audio                  -> { playFanfare, playCheer, playPpPing }
    this.api = api;
    this.active = false;
    this.firedSet = loadFiredSet();
    this.timeline = []; // queued steps
    this.t0 = 0;
    this.spotlight = null;
    this.npcReactionState = null;
    this.finale = null;
  }

  isActive() { return this.active; }

  // Called from play.js start(): reads sessionStorage 'ccq_promotion_for'
  // (set by test.js on a fresh pass) and either kicks off the ceremony
  // immediately or no-ops.
  maybeStartFromFlag(opts) {
    let chapterId;
    try { chapterId = sessionStorage.getItem('ccq_promotion_for'); } catch {}
    if (!chapterId) return;
    sessionStorage.removeItem('ccq_promotion_for');
    if (this.firedSet.has(chapterId)) {
      // Already celebrated — show a small re-entry stinger instead.
      return;
    }
    this.start(chapterId, opts);
  }

  // Has the player a higher title than the last one that was celebrated? The
  // first look on a save only notes the title it finds.
  titleRose() {
    const now = currentLevelTitle(), at = (t) => (window.Scoring?.LEVELS || []).findIndex((l) => l.label === t);
    let last = null;
    try { last = localStorage.getItem(LAST_TITLE_KEY); } catch {}
    if (last !== null && at(now) > at(last)) return true;
    if (last !== now) try { localStorage.setItem(LAST_TITLE_KEY, now); } catch {}
    return false;
  }

  // A new title that did not come with a passed test.
  startPromotion(opts) { this.start(null, opts); }

  start(chapterId, { newLook = false } = {}) {
    if (this.active) return;
    if (chapterId) {
      if (this.firedSet.has(chapterId)) return;
      this.firedSet.add(chapterId);
      saveFiredSet(this.firedSet);
    }

    this.active = true;
    this.t0 = performance.now();
    this.api.setInputLocked(true);

    // Compute new tier from completed chapter count (chapter id like 'ch01' → 1).
    // Chapters are played in CURRICULUM order, which is not the id order
    // (ch05 is the second chapter): use the position for tiers and milestones.
    const chIdx = chapterId ? window.Layout?.indexForChapterId?.(chapterId) ?? -1 : -1;
    const chNum = chIdx >= 0 ? chIdx + 1 : parseInt(String(chapterId || '1').replace(/\D/g, ''), 10);
    const newTier = Math.min(chNum, 9);
    const newTitle = currentLevelTitle();
    // A chapter pass that doesn't cross a level threshold is not a promotion.
    let lastTitle = null;
    try { lastTitle = localStorage.getItem(LAST_TITLE_KEY); } catch {}
    const isPromotion = lastTitle !== newTitle && newTitle !== 'New Hire';
    try { localStorage.setItem(LAST_TITLE_KEY, newTitle); } catch {}
    const isCapstone = chapterId === 'ch17';
    const isMilestone = (chNum === 5 || chNum === 10);

    const player = this.api.getPlayer();
    const scene = this.api.getScene();

    // ── Step 1: spotlight drop ─────────────────────────────────────────
    this._spawnSpotlight(scene, player.position);

    // ── Step 2: accessory unveil for this tier ────────────────────────
    const unveilHandle = unveilForTier(newTier, player, this.api.audio);

    // ── Step 3: title transition ───────────────────────────────────────
    const titleHandle = animateTitleTransition(player, newTitle, 1.2);

    // ── Step 4: NPC reactions (turn + clap nearby NPCs) ───────────────
    this.npcReactionState = spawnNpcReactions({
      scene, npcMeshes: this.api.getNpcMeshes(), playerPos: player.position,
      announceWith: this._announcerForChapter(chapterId),
      isCapstone,
      promotedTo: isPromotion ? newTitle : null,
      firstChapter: chapterId === 'ch01',
    });

    // ── Step 5: kick off the dance via existing system after a delay ─
    const danceDelayMs = 1800 + (isMilestone ? 800 : 0) + (isCapstone ? 1500 : 0);
    this.danceTimer = setTimeout(() => {
      const danceLen = isCapstone ? 7000 : (isMilestone ? 5500 : 4500);
      this.api.setDanceUntil(performance.now() + danceLen);
    }, danceDelayMs);

    // ── Audio: fanfare ─────────────────────────────────────────────────
    try {
      this.api.audio.playFanfare();
      setTimeout(() => this.api.audio.playCheer(isCapstone ? 6 : 4), 600);
    } catch {}

    // ── Toast: "Promoted to ..."  ──────────────────────────────────────
    this._showPromotionToast(newTitle, isCapstone, !isPromotion, isPromotion && newLook);

    // ── Resume after total ceremony length ────────────────────────────
    const totalLen = reducedMotion() ? 3000 : 6500 + (isMilestone ? 800 : 0) + (isCapstone ? 2500 : 0);
    this.endTimer = setTimeout(() => this._end(), totalLen);

    // Any key, click or tap goes on. Not in the first moment: the key that
    // closed the lesson may still be down.
    this.onSkip = (e) => {
      if (e.repeat || performance.now() - this.t0 < 900 || ['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      if (document.querySelector('.modal-overlay') || e.target?.closest?.('.play-audio-gear, .play-audio-panel, .play-back-btn')) return;
      e.preventDefault(); e.stopPropagation();
      this._end();
    };
    window.addEventListener('keydown', this.onSkip, true);
    window.addEventListener('pointerdown', this.onSkip, true);
  }

  // FIN-06: the VP-of-AI finale (§5.4), staged by finale.js. A separate, later event
  // from the per-chapter promotion: triggered by the Maya scene completing (FIN-05),
  // never by ccq_promotion_for. `stage` is what finale.js needs from play.js, opts:
  // script (window.STORY_FINALE: { lines, inesLine }) and onDone(), after the lobby is back.
  startFinale(stage, { script, onDone } = {}) {
    if (this.active) return;
    this.active = true;
    this.t0 = performance.now();
    // This IS the promotion to the last title: without the note a second, ordinary one followed it.
    try { localStorage.setItem(LAST_TITLE_KEY, CAPSTONE_TITLE); } catch {}
    this.finale = new Finale({
      ...stage,
      fanfare: () => { try { this.api.audio.playFanfare(); setTimeout(() => this.api.audio.playCheer(8), 600); } catch {} },
      cheer: () => { try { this.api.audio.playCheer(6); } catch {} },
    }, {
      lines: script?.lines, inesLine: script?.inesLine,
      onTitle: () => {
        const player = this.api.getPlayer();
        unveilForTier(9, player, this.api.audio);
        this._showPromotionToast(CAPSTONE_TITLE, true);
      },
      onDone: () => {
        this.finale = null;
        this.active = false;
        if (onDone) { try { onDone(); } catch (e) { console.warn('[finale] onDone failed', e); } }
      },
    });
  }
  inFinale() { return !!this.finale; }
  tickFinale(dt) { this.finale?.update(dt); }

  _end() {
    if (!this.active) return;
    clearTimeout(this.danceTimer); clearTimeout(this.endTimer);
    window.removeEventListener('keydown', this.onSkip, true);
    window.removeEventListener('pointerdown', this.onSkip, true);
    this.api.setDanceUntil(0);
    // The banner goes with it: it used to stay over the conversation that comes next.
    const banner = document.querySelector('.play-promotion-toast');
    if (banner) { banner.classList.remove('visible'); setTimeout(() => banner.remove(), 260); }
    this.active = false;
    this.api.setInputLocked(false);
    if (this.spotlight) {
      this.api.getScene().remove(this.spotlight);
      this.spotlight.userData.dispose();
      this.spotlight = null;
    }
    clearNpcReactions(this.npcReactionState);
    this.npcReactionState = null;
  }

  // No lamp with it: one more light in the scene recompiles every material, which
  // stopped the picture at the very moment it should shine.
  _spawnSpotlight(scene, position) {
    const g = makeLightCone({ radius: 1.05, strength: 0.6 });
    g.position.set(position.x, position.y, position.z);   // y: the floor the player is on
    scene.add(g);
    this.spotlight = g;
  }

  _announcerForChapter(chapterId) {
    // Map chapter id → NPC id who gave the test (the NPC who will
    // deliver the congratulations line).
    const map = {
      ch01: 'sarah', ch02: 'noor',
      ch03: 'auto-ch03-test', ch04: 'auto-ch04-test', ch05: 'auto-ch05-test',
      ch06: 'auto-ch06-test', ch07: 'auto-ch07-test', ch08: 'auto-ch08-test',
      ch09: 'auto-ch09-test', ch10: 'auto-ch10-test', ch11: 'auto-ch11-test',
      ch12: 'auto-ch12-test', ch13: 'auto-ch13-test', ch14: 'auto-ch14-test',
      ch15: 'auto-ch15-test', ch16: 'auto-ch16-test',
    };
    return map[chapterId] || null;
  }

  _showPromotionToast(title, isCapstone, chapterOnly = false, newLook = false) {
    const toast = document.createElement('div');
    toast.className = 'play-toast play-promotion-toast';
    toast.innerHTML = `
      <div class="prom-eyebrow">${window.Icons.swap(isCapstone ? '🏆 CAPSTONE' : chapterOnly ? '✅ CHAPTER CLEARED' : '🎓 PROMOTION')}</div>
      <div class="prom-title">${title}</div>
      ${newLook ? '<div class="prom-eyebrow">New title, new clothes</div>' : ''}
      ${isCapstone ? `<div class="prom-proof">A title in this story, not a certificate. ${window.Scoring?.getPassSummary?.().text || ''}</div>` : ''}
      ${this.finale ? '' : `<div class="prom-skip">${document.body.dataset.ccqInput === 'touch' ? 'Tap to go on' : 'Press any key to go on'}</div>`}
    `;
    const host = document.getElementById('play-canvas-host')?.parentElement
              || document.body;
    host.appendChild(toast);
    setTimeout(() => toast.classList.add('visible'), 60);
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 500);
    }, 5500);
  }

  update(dt, now) {
    if (!this.active) return;
    if (this.npcReactionState) {
      // npcReactions module ticks itself when given dt
      this.npcReactionState.update?.(dt, now);
    }
  }

  dispose() {
    if (this.finale) { this.finale.clean(); this.finale = null; this.active = false; return; }
    if (this.active) this._end();
  }
}

export function tierTitleFor() {
  return currentLevelTitle();
}
