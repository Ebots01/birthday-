// ============ EDIT THIS FILE ============
export const CONFIG = {
  name: "Priya",            // the birthday girl
  rahulName: "Rahul",       // the dancing friend
  message: "Wishing you a year full of cake, joy and good friends!",
};

// ---- media is picked up AUTOMATICALLY from these folders (just drop files in) ----
//  songs/          -> music system playlist (add 10-15 mp3/wav files)
//  photos/         -> hanging printed photos (up to 16 jpg/png)
//  faces/          -> Rahul's face (put rahul.jpg)
//  dance-music/    -> pole.* / strip.* / bhojpuri.*  (names must contain these words)
//  special/        -> happy-birthday.*  (plays when the cake is cut)
const list = g => Object.entries(g)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([path, url]) => ({ path, url, title: path.split('/').pop().replace(/\.[^.]+$/, '').replace(/^\d+[\s._-]*/, '').replace(/[_]+/g, ' ') }));
export const SONGS = list(import.meta.glob('/songs/*.{mp3,wav,ogg,m4a,aac,flac}', { eager: true, query: '?url', import: 'default' }));
export const PHOTOS = list(import.meta.glob('/photos/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' })).slice(0, 16);
const faces = list(import.meta.glob('/faces/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' }));
export const FACE = (faces.find(f => /rahul/i.test(f.path)) || faces[0] || {}).url || null;
const dances = list(import.meta.glob('/dance-music/*.{mp3,wav,ogg,m4a,aac,flac}', { eager: true, query: '?url', import: 'default' }));
const pick = re => (dances.find(d => re.test(d.path)) || {}).url || null;
export const DANCE = { pole: pick(/pole/i), jacket: pick(/strip|jacket/i), bhoj: pick(/bhoj/i) };
export const BIRTHDAY_SONG = (list(import.meta.glob('/special/*.{mp3,wav,ogg,m4a,aac,flac}', { eager: true, query: '?url', import: 'default' }))[0] || {}).url || null;

// Optional: paste your own free TURN server here if friends on mobile data cannot connect.
// (free accounts: metered.ca/stun-turn or cloudflare calls). Example: { urls: 'turn:host:443', username: 'u', credential: 'p' }
export const ICE_EXTRA = [];
