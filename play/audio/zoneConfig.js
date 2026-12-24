// zoneConfig.js — per-zone audio settings (music URL, ambience bed).
// Step sounds follow the floor itself: footSurfaceAt() in world/surfaces.js.
// Indexed by zone idx (0 = Reception, 1 = Library, …).
//
// Adding music: drop a file at the indicated path. If the file isn't
// present, AudioManager.startMusic logs once and falls back to silence.
//
// `bed` picks the procedural roomtone (see ambience.js):
//   'office'  — lowpassed brown noise + slow HVAC LFO (default)
//   'library' — sparser/darker noise + occasional soft high shimmer
//   'atrium'  — office bed with a higher lowpass (more air)

const ZONE_AUDIO = [
  // 0 — Reception
  { musicUrl: 'play/assets/audio/music/reception.mp3', name: 'Reception', bed: 'atrium' },
  // 1 — Library
  { musicUrl: 'play/assets/audio/music/library.mp3',   name: 'Library', bed: 'library' },
  // 2 — Atrium (CLAUDE.md)
  { musicUrl: 'play/assets/audio/music/atrium.mp3',    name: 'Atrium', bed: 'atrium' },
  // 3 — Memory Vault (sparse + dark, like the library)
  { musicUrl: 'play/assets/audio/music/memory-vault.mp3', name: 'Memory Vault', bed: 'library' },
  // 4 — Communications Hub
  { musicUrl: 'play/assets/audio/music/communications.mp3', name: 'Communications' },
  // 5 — File Workshop
  { musicUrl: 'play/assets/audio/music/workshop.mp3',  name: 'Workshop' },
  // 6 — Token Lounge
  { musicUrl: 'play/assets/audio/music/lounge.mp3',    name: 'Lounge' },
  // 7 — Skill Forge
  { musicUrl: 'play/assets/audio/music/forge.mp3',     name: 'Forge' },
  // 8 — Methodology Lab
  { musicUrl: 'play/assets/audio/music/lab.mp3',       name: 'Lab' },
  // 9 — Refinement Loop
  { musicUrl: 'play/assets/audio/music/refinement.mp3', name: 'Refinement' },
  // 10 — Slash Command Center
  { musicUrl: 'play/assets/audio/music/command.mp3',   name: 'Command' },
  // 11 — Plan War Room
  { musicUrl: 'play/assets/audio/music/warroom.mp3',   name: 'War Room' },
  // 12 — Integration Bay
  { musicUrl: 'play/assets/audio/music/integration.mp3', name: 'Integration' },
  // 13 — Mission Control
  { musicUrl: 'play/assets/audio/music/mission.mp3',   name: 'Mission Control' },
  // 14 — Architect Studio
  { musicUrl: 'play/assets/audio/music/studio.mp3',    name: 'Studio' },
  // 15 — NAS Server Room (capstone)
  { musicUrl: 'play/assets/audio/music/server-room.mp3', name: 'Server Room' },
];

const FALLBACK = { musicUrl: null, name: 'Unknown', bed: 'office' };

export function audioConfigForZone(idx) {
  if (idx < 0 || idx >= ZONE_AUDIO.length) return FALLBACK;
  return ZONE_AUDIO[idx];
}

export function musicForZone(idx) {
  return audioConfigForZone(idx).musicUrl;
}

// Which of the nine themes (themes.js) a place plays, in turns. Places come from
// musicPlaceNow() in play.js: 'lobby', 'lobbyAfter' (once the story has ended),
// 'floor1' (the study rooms round the lobby) to 'floor4', 'garden', 'secret'
// (Floor M) and 'finale' (the ending while it runs).
const ALONE = Object.fromEntries(['lobby', 'floor1', 'floor2', 'floor3', 'floor4', 'garden', 'secret', 'finale'].map((id) => [id, [id]]));
const TENSE = Object.fromEntries(['lobby', 'floor1', 'floor2', 'floor3', 'floor4'].map((id) => [id, [id, id, 'tension']]));
const AFTER = ['finale', 'lobby'];
// While the story is tense (tiers 4-6, until either ending) every third turn is
// the tension theme, except in the garden, which stays a place to rest.
export function musicRotation(place, tense) {
  if (place === 'lobbyAfter') return AFTER;
  return (tense && TENSE[place]) || ALONE[place] || ALONE.lobby;
}

// Ambience bed name for a zone. Zones without an explicit bed (5+, the
// generic office floors — incl. the server room, whose rack hum layers
// on top via updateServerHum) fall back to the default office roomtone.
export function ambienceBedForZone(idx) {
  return audioConfigForZone(idx).bed || 'office';
}

export const MENU_MUSIC_URL        = 'play/assets/audio/music/menu.mp3';
