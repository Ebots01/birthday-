# 🎂 Birthday House — phone-first 3D birthday game

First-person 3D house, made for phones (works on laptop too).

## Run
1. Install Node.js LTS (nodejs.org)
2. In this folder:  `npm install`  then  `npm run dev`
3. Laptop: open http://localhost:5173 — Phone (same Wi-Fi): open the "Network" address shown in the terminal.
Put online (free): `npm run build` → upload the `dist/` folder to Netlify Drop.

## Put your own things in these folders (auto-detected, no code needed)
| Folder | What to add |
|---|---|
| `songs/` | **10–15 songs** (mp3/wav) → music-system playlist |
| `photos/` | your photos (jpg/png, up to 16) → printed photos hanging from the ceiling |
| `faces/` | `rahul.jpg` → Rahul's face on the dancing character |
| `dance-music/` | `pole.*`, `strip.*` (or `jacket.*`), `bhojpuri.*` → music for the 3 dance shows |
| `special/` | `happy-birthday.*` → plays while everyone sings at the cake |

Names/message: `src/config.js`. Sample files are included — replace them.

## Story / pages
1. **Page 1** — "Are you the birthday girl?" Yes → in. No → "Are you sure?" → "One more time…" → "Don't lie!" → in.
2. **Page 2** — you stand outside in first person (skirt + shoes visible when you look down). Walk to the door → 🚪 Open → host welcomes you → popup "Can we cut the cake?" (Yes now / After some time = asked again every 1 minute).
   - Walk around the big house. Music system (back-right corner) → 🎶 popup with the song list.
   - Dance floor (back-left): popup "Rahul's special dance": 1 Pole show · 2 Jacket-toss dance · 3 Bhojpuri dance. 💸 throws money, ⏹ stops the show.
   - Cake: friends gather in front, 🔪 cut, clapping + Happy Birthday song, confetti, then back to normal mode.
   - 🛋 sit on the sofa and watch the dance floor; 🧍 stand up.
   - Tap a hanging photo to enlarge it.

## Multiplayer (invite friends on WhatsApp)
Friends need a **public https link**, so put the game online first (free, 2 minutes):
1. Run `npm run build` (or just use the ready-made `dist/` folder in this zip).
2. Go to **app.netlify.com/drop** and drag the `dist` folder in → you get an address like `https://my-party.netlify.app`.
3. Open that address yourself (not localhost), answer the first questions → popup **"Invite friends?"** → 📲 Invite on WhatsApp.
   - Type friends' WhatsApp numbers with country code (e.g. 919876543210) → **Send** opens WhatsApp with the link, or use **Choose contacts in WhatsApp**.
   - (If you test on localhost, paste the Netlify address in the box so the link is correct.)
4. Friend opens the link → types a name → **spawns inside the house in realtime**, name tag over the head, mic voice chat with everyone.
Buttons: 👥 invite more · 🎤 mute/unmute · 👋 say hi/hello to someone (or everyone) · top-left shows how many are in the party.
Notes: mic needs https + permission; best with up to ~6 people (peer-to-peer). Music, dance shows and cake are local to each player; names, movement, voice and hi-messages are shared live.
The birthday girl must keep the game open for friends to join. Switching to WhatsApp to send the link is fine — the party room reconnects by itself
(🟢 = room online, 🟠 = reconnecting, top-left). If the phone reloads the page, "Welcome back" brings her straight back in and re-opens the same room link.
If friends on mobile data still can't connect, add a free TURN server in `src/config.js` (`ICE_EXTRA`).

## Look
Warm candle-lit "old lodge" style: planked wood floor, stone fireplace with fire, damask wallpaper, plaster scrolls, Persian rugs,
wrapped gifts, real shadows, glow on the bulbs, film grain + vignette.
The ✨ button switches graphics High / Medium / Light (it also lowers itself automatically if the phone is slow).

## Buttons (right side, always visible in the house)
🎶 music list · 🕺 Rahul's dance shows · 🎂 cut the cake · 🛋 sit/stand · ⏹ stop dance · ✨ graphics

## Structure
```
index.html, src/style.css       page + mobile UI
src/main.js                     game flow, first-person controls, popups
src/config.js                   your names + auto media lists
src/core/                       input, audio(+beat/sfx/singing), confetti, money
src/world/                      room, exterior, furniture, decor (photos, bulbs, banner, balloons, gifts)
src/characters/                 person (girls, Rahul, host), first-person body
src/interactables/              cake, musicSystem, danceFloor
songs/ photos/ faces/ dance-music/ special/   your media
```
