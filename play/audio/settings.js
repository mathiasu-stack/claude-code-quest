// Settings panel — small floating gear button + popover with master /
// per-channel volume sliders + mute toggles, and the graphics quality tier.
//
// It stopped being audio-only when graphics quality landed here, but the
// gear is the one settings surface players already know, and a second gear
// would be worse than a slightly misnamed module.
//
// Mounts on demand via mountAudioSettings(parent). Idempotent (safe to
// call repeatedly — re-uses existing DOM if already present).

import { audio } from './AudioManager.js';
import { USE_SAMPLED_PIANO } from './proceduralMusic.js';
import { stopAmbience } from './ambience.js';
import { isVoiceEnabled, setVoiceEnabled, isRecordedVoiceEnabled, setRecordedVoiceEnabled } from './voice.js';
import { openControls, inputMode } from '../ui/controls.js';
import { recentHints } from '../ui/hints.js';
import { lookSpeed, setLookSpeed, lookInverted, setLookInverted, resetView } from '../ui/lookPrefs.js';
import { getGraphicsMode, setGraphicsMode, isLowGraphics, isAutoDowngraded } from '../lighting/quality.js';

const PANEL_ID = 'play-audio-panel';
const BUTTON_ID = 'play-audio-gear';

function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v);
  }
  for (const c of children) {
    if (c == null) continue;
    e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return e;
}

function row(labelText, value, mute, onValueInput, onMuteToggle) {
  const slider = el('input', {
    type: 'range', min: '0', max: '100', step: '1',
    value: String(Math.round(value * 100)),
    class: 'aud-range',
    'aria-label': `${labelText} volume`,
  });
  slider.addEventListener('input', () => onValueInput(slider.valueAsNumber / 100));
  const muteBtn = el('button', { class: `aud-mute ${mute ? 'on' : ''}`, type: 'button' });
  const paint = (off) => {
    muteBtn.innerHTML = window.Icons.svg(off ? 'mute' : 'sound');
    muteBtn.setAttribute('aria-label', `${off ? 'Unmute' : 'Mute'} ${labelText}`);
  };
  paint(mute);
  muteBtn.addEventListener('click', () => {
    const next = !muteBtn.classList.contains('on');
    muteBtn.classList.toggle('on', next);
    paint(next);
    onMuteToggle(next);
  });
  return el('div', { class: 'aud-row' }, [
    el('div', { class: 'aud-label' }, [labelText]),
    slider,
    muteBtn,
  ]);
}

// A simple on/off row matching the channel rows, reusing the mute-button
// styling for the toggle. Used for the spoken-line (TTS) preference.
function toggleRow(labelText, isOn, onToggle) {
  const btn = el('button', { class: `aud-mute ${isOn ? '' : 'on'}`, type: 'button', 'aria-label': labelText });
  const paint = (on) => { btn.classList.toggle('on', !on); btn.textContent = on ? 'ON' : 'OFF'; btn.setAttribute('aria-pressed', String(on)); };
  paint(isOn);
  btn.addEventListener('click', () => {
    const next = btn.textContent === 'OFF';
    paint(next);
    // The handler may refuse (false): then it stays as it was.
    if (onToggle(next) === false) paint(!next);
  });
  return el('div', { class: 'aud-row' }, [
    el('div', { class: 'aud-label' }, [labelText]),
    el('div', { class: 'aud-range' }, []), // spacer to align with slider column
    btn,
  ]);
}

// Three-way choice, styled to sit alongside the ON/OFF rows without
// pretending to be one — quality isn't a binary and shouldn't look like it.
function choiceRow(labelText, options, current, onPick) {
  const wrap = el('div', { class: 'aud-choice', role: 'group', 'aria-label': labelText });
  const paint = (val) => {
    for (const b of wrap.children) { const on = b.dataset.value === val; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
  };
  for (const [value, text] of options) {
    const b = el('button', { class: 'aud-choice-btn', type: 'button' }, [text]);
    b.dataset.value = value;
    b.addEventListener('click', () => { paint(value); onPick(value); });
    wrap.appendChild(b);
  }
  paint(current);
  return el('div', { class: 'aud-row aud-row-choice' }, [
    el('div', { class: 'aud-label' }, [labelText]),
    wrap,
  ]);
}

let _onOutside = null;
export function mountAudioSettings(parent) {
  if (!parent) parent = document.body;
  if (document.getElementById(PANEL_ID) || document.getElementById(BUTTON_ID)) return;

  const prefs = audio.getPrefs();

  // Floating gear button
  const gear = el('button', { id: BUTTON_ID, class: 'play-audio-gear', type: 'button', 'aria-label': 'Settings: controls, sound and graphics' });
  gear.innerHTML = window.Icons.svg('gear');
  parent.appendChild(gear);

  // Popover (hidden by default)
  const panel = el('div', { id: PANEL_ID, class: 'play-audio-panel hidden', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Settings', tabindex: '-1' });
  parent.appendChild(panel);

  // On a phone the panel is a sheet: the title and Close stay at the top
  // (.aud-head), the rest scrolls in sections (ui/phone.css). On a computer
  // the same parts are one column and the header is not shown.
  function rebuild() {
    panel.innerHTML = '';
    const shut = el('button', { class: 'aud-head-close', type: 'button', 'aria-label': 'Close settings' });
    shut.innerHTML = window.Icons.svg('close');
    shut.addEventListener('click', () => panel.classList.add('hidden'));
    panel.appendChild(el('div', { class: 'aud-head' }, [el('div', { class: 'aud-head-title' }, ['Settings']), shut]));
    const p = audio.getPrefs();
    const keys = el('button', { class: 'aud-controls-btn', type: 'button' }, [inputMode() === 'touch' ? 'Controls: how to walk, run and look' : 'Controls: see or change the keys']);
    keys.addEventListener('click', () => { panel.classList.add('hidden'); openControls(parent); });
    panel.appendChild(keys);
    panel.appendChild(el('div', { class: 'aud-title' }, ['Audio']));

    panel.appendChild(row(
      'Master', p.master, p.masterMute,
      v => audio.setMasterVolume(v),
      m => audio.setMasterMute(m),
    ));
    for (const channel of ['music', 'sfx', 'ui', 'voice', 'ambience']) {
      const c = p.channels[channel];
      panel.appendChild(row(
        CHANNEL_NAMES[channel], c.volume, c.mute,
        v => audio.setChannelVolume(channel, v),
        m => audio.setChannelMute(channel, m),
      ));
    }

    // Music mode: calm (a minute or so of music, then quiet) is the default.
    panel.appendChild(choiceRow(
      'Music mode',
      [['calm', 'Calm'], ['full', 'Full'], ['off', 'Off']],
      audio.getMusicMode(),
      (mode) => audio.setMusicMode(mode),
    ));
    panel.appendChild(el('div', { class: 'aud-note' }, [
      'Calm: 60 to 90 seconds of music, then 90 seconds of quiet, and each time the piece goes on where it stopped. Full: music without breaks. Off: no music.',
    ]));

    // Character voices (Web Speech API TTS) on/off — gated separately from
    // the 'voice' channel volume above (muting Voice also silences TTS).
    panel.appendChild(toggleRow(
      'Character voices',
      isVoiceEnabled(),
      (on) => setVoiceEnabled(on),
    ));

    // The recordings that ship with the game, or the browser's own voices.
    panel.appendChild(toggleRow(
      'Recorded character voices',
      isRecordedVoiceEnabled(),
      (on) => setRecordedVoiceEnabled(on),
    ));
    panel.appendChild(el('div', { class: 'aud-note' }, [
      'Recorded: a voice for each character, also without internet. Off: your browser reads the lines.',
    ]));

    // ── View ─────────────────────────────────────────────────────────────
    const viewTitle = el('div', { class: 'aud-title aud-title-sub' }, ['View']);
    panel.appendChild(viewTitle);
    const speed = el('input', { type: 'range', min: '40', max: '200', step: '10', value: String(Math.round(lookSpeed() * 100)), class: 'aud-range', 'aria-label': 'Look speed' });
    speed.addEventListener('input', () => setLookSpeed(speed.valueAsNumber / 100));
    panel.appendChild(el('div', { class: 'aud-row aud-row-wide' }, [el('div', { class: 'aud-label' }, ['Look speed']), speed]));
    panel.appendChild(toggleRow('Invert up and down', lookInverted(), (on) => setLookInverted(on)));
    const reset = el('button', { class: 'aud-controls-btn aud-reset-view', type: 'button' }, ['Reset the view']);
    reset.addEventListener('click', () => { panel.classList.add('hidden'); resetView(); });
    panel.appendChild(reset);

    // The same switch as "Reduce motion" in the menu of the 2D pages.
    panel.appendChild(toggleRow('Reduce motion', !!window.App?.reducedMotion?.(), (on) => {
      window.App?.setReducedMotion?.(on);
    }));
    panel.appendChild(el('div', { class: 'aud-note' }, [
      'Reduce motion: the camera cuts instead of gliding, and dances, confetti and moving dust are off.',
    ]));

    // ── Graphics ─────────────────────────────────────────────────────────
    // Here rather than in a panel of its own: on a constrained machine the
    // player is already reaching for the gear when things feel wrong.
    panel.appendChild(el('div', { class: 'aud-title aud-title-sub' }, ['Graphics']));
    panel.appendChild(choiceRow(
      'Quality',
      [['auto', 'Auto'], ['high', 'High'], ['low', 'Low']],
      getGraphicsMode(),
      (mode) => { setGraphicsMode(mode); rebuild(); },
    ));
    const gfxNote = isAutoDowngraded()
      ? 'Auto chose the plainer picture, because the game ran slowly on this computer. Pick High to change that.'
      : (isLowGraphics()
        ? 'Low: a plainer picture that runs faster. Best on most laptops and phones.'
        : 'High: the full picture. Pick Low if the office feels slow.');
    panel.appendChild(el('div', { class: 'aud-note' }, [
      gfxNote, ' ', el('em', {}, ['Takes full effect next time you enter the office.']),
    ]));

    // The messages that slide in over the 3D view, for whoever was too slow.
    const hints = recentHints();
    if (hints.length) {
      const list = el('details', { class: 'aud-hints' }, [el('summary', {}, ['Hints you have seen']), el('ul', {}, hints.map((h) => el('li', {}, [h])))]);
      panel.appendChild(list);
    }

    const about = el('button', { class: 'aud-controls-btn aud-about-btn', type: 'button' }, ['About and what you need']);
    about.addEventListener('click', () => { panel.classList.add('hidden'); window.App?.showAbout?.(); });
    if (window.App?.showAbout) panel.appendChild(about);
    panel.appendChild(el('div', { class: 'aud-credits' }, [
      'Unofficial training game. Not affiliated with or endorsed by Anthropic. “Claude” and “Claude Code” are Anthropic\'s names and products.',
    ]));

    // Instrument samples attribution (CC BY / CC BY-SA 3.0 require a visible credit).
    panel.appendChild(el('div', { class: 'aud-credits' }, [
      `Music samples: cello from FluidR3_GM (Frank Wen, CC BY 3.0)${USE_SAMPLED_PIANO ? '; piano from Musyng Kite (CC BY-SA 3.0); both' : ','} via `,
      el('a', { href: 'https://github.com/gleitz/midi-js-soundfonts', target: '_blank', rel: 'noopener' }, ['midi-js-soundfonts']),
      '.',
    ]));

    // Footstep SFX attribution (CC-BY 3.0 requires a visible credit).
    panel.appendChild(el('div', { class: 'aud-credits' }, [
      'Footstep SFX: “Footsteps on different surfaces” by congusbongus (',
      el('a', { href: 'https://opengameart.org/content/footsteps-on-different-surfaces', target: '_blank', rel: 'noopener' }, ['OpenGameArt']),
      ', CC-BY 3.0) — from freesound recordings by swuing, ceberation & Eelke.',
    ]));

    const close = el('button', { class: 'aud-close', type: 'button' }, ['Close']);
    close.addEventListener('click', () => panel.classList.add('hidden'));
    panel.appendChild(close);

    // Two groups, so a phone held sideways can show them side by side.
    const body = el('div', { class: 'aud-body' }), left = el('div', { class: 'aud-col' }), right = el('div', { class: 'aud-col' });
    let into = left;
    for (const c of [...panel.children].slice(1)) {
      if (c === viewTitle) into = right;
      into.appendChild(c);
    }
    body.append(left, right);
    panel.appendChild(body);
  }
  rebuild();

  gear.addEventListener('click', () => {
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
      rebuild(); // reflect any external changes
    }
  });

  // Click outside closes
  if (_onOutside) document.removeEventListener('pointerdown', _onOutside);
  document.addEventListener('pointerdown', _onOutside = (e) => {
    if (panel.classList.contains('hidden')) return;
    if (panel.contains(e.target) || gear.contains(e.target)) return;
    panel.classList.add('hidden');
  });
}

export function unmountAudioSettings() {
  document.getElementById(BUTTON_ID)?.remove();
  document.getElementById(PANEL_ID)?.remove();
  // The ambience bed's lifecycle is tied to play mode. play.js stop()
  // calls this unmount in its audio-teardown cluster (right after
  // stopMusic / updateServerHum(false)), so this is the one hook that
  // guarantees the roomtone never outlives the 3D view.
  try { stopAmbience(800); } catch {}
}

const CHANNEL_NAMES = { music: 'Music', sfx: 'Sound effects', ui: 'Button sounds', voice: 'Voices', ambience: 'Office noise' };
