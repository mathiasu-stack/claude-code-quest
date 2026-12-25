// zoneConfig.js: which room sound and which music themes belong to a place.
// Step sounds follow the floor itself: footSurfaceAt() in world/surfaces.js.
//
// Room sound by zone idx (0 = Reception, 1 = Library, ...), see ambience.js:
//   'office'   lowpassed brown noise + slow HVAC LFO (every zone not listed)
//   'library'  sparser/darker noise + occasional soft high shimmer
//   'atrium'   office bed with a higher lowpass (more air)
const ZONE_BEDS = ['atrium', 'library', 'atrium', 'library'];   // Reception, Library, Atrium, Memory Vault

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

// The server room's rack hum layers on top of its bed via updateServerHum.
export function ambienceBedForZone(idx) {
  return ZONE_BEDS[idx] || 'office';
}
