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
import { stopAmbience } from './ambience.js';
import { isVoiceEnabled, setVoiceEnabled, isCloudVoiceEnabled, setCloudVoiceEnabled } from './voice.js';
import { openControls } from '../ui/controls.js';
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
  const btn = el('button', { class: `aud-mute ${isOn ? '' : 'on'}`, type: 'button' });
  const paint = (on) => { btn.classList.toggle('on', !on); btn.textContent = on ? 'ON' : 'OFF'; };
  paint(isOn);
  btn.addEventListener('click', () => {
    const next = btn.textContent === 'OFF';
    paint(next);
    onToggle(next);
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
  const wrap = el('div', { class: 'aud-choice' });
  const paint = (val) => {
    for (const b of wrap.children) b.classList.toggle('on', b.dataset.value === val);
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
  const panel = el('div', { id: PANEL_ID, class: 'play-audio-panel hidden' });
  parent.appendChild(panel);

  function rebuild() {
    panel.innerHTML = '';
    const p = audio.getPrefs();
    const keys = el('button', { class: 'aud-controls-btn', type: 'button' }, ['Controls: see or change the keys']);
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
        cap(channel), c.volume, c.mute,
        v => audio.setChannelVolume(channel, v),
        m => audio.setChannelMute(channel, m),
      ));
    }

    // Music mode: calm (short phrases with long silences) is the default.
    panel.appendChild(choiceRow(
      'Music mode',
      [['calm', 'Calm'], ['full', 'Full'], ['off', 'Off']],
      audio.getMusicMode(),
      (mode) => audio.setMusicMode(mode),
    ));
    panel.appendChild(el('div', { class: 'aud-note' }, [
      'Calm: about 30 s of music, then 90 s of quiet. Full: continuous.',
    ]));

    // Character voices (Web Speech API TTS) on/off — gated separately from
    // the 'voice' channel volume above (muting Voice also silences TTS).
    panel.appendChild(toggleRow(
      'Character voices',
      isVoiceEnabled(),
      (on) => setVoiceEnabled(on),
    ));

    // Neural (cloud) voices vs the on-device fallback. ON = human-sounding
    // Azure voices (needs the server key; small per-line cost, cached).
    panel.appendChild(toggleRow(
      'Natural voice (cloud)',
      isCloudVoiceEnabled(),
      (on) => setCloudVoiceEnabled(on),
    ));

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
      ? 'Auto turned quality down — this machine was dropping frames. Pick High to override.'
      : (isLowGraphics()
        ? 'Low: no bloom, shadows or reflections, and a 1× buffer. Best on laptops with shared graphics.'
        : 'High: full lighting, bloom and shadows. Switch to Low if the office feels sluggish.');
    panel.appendChild(el('div', { class: 'aud-note' }, [
      gfxNote, ' ', el('em', {}, ['Takes full effect next time you enter the office.']),
    ]));

    const about = el('button', { class: 'aud-controls-btn aud-about-btn', type: 'button' }, ['About and what you need']);
    about.addEventListener('click', () => { panel.classList.add('hidden'); window.App?.showAbout?.(); });
    if (window.App?.showAbout) panel.appendChild(about);
    panel.appendChild(el('div', { class: 'aud-credits' }, [
      'Unofficial training game. Not affiliated with or endorsed by Anthropic. “Claude” and “Claude Code” are Anthropic\'s names and products.',
    ]));

    // Instrument samples attribution (CC BY / CC BY-SA 3.0 require a visible credit).
    panel.appendChild(el('div', { class: 'aud-credits' }, [
      'Music samples: cello from FluidR3_GM (Frank Wen, CC BY 3.0); piano from Musyng Kite (CC BY-SA 3.0); both via ',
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

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
