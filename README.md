# GOO CREW

A party game for the clinical neurophysiology department. One big screen shows a scrolling EEG recording (double banana montage), and everyone plays from their own phone.

**Keep the recording alive until the seizure is over.**

- **Bad electrodes:** over time electrodes lose contact and their channels fill with artefacts. Stand in the goo puddle by the tube, press the button to grab goo, walk close to a noisy channel and press again. Too far away and the goo is wasted.
- **Spikes:** spike-waves, sharp waves, polyspikes and friends roll in from the right. Get out of their way. If one touches you, you're impaled and lose a life. Bigger ones are harder to dodge.
- **Hyperventilation:** the screen edges pulse, then slow waves sweep across every channel and bounce you a couple of channels up. Holding a **pinwheel** keeps you steady. You keep it until a spike gets you.
- **EEG cap:** glue 5 electrodes and you earn a cap, which takes the next spike hit for you.
- **Seizure:** the last 30 seconds. It starts in one chain, spreads, and electrodes come off much faster.
- Everyone wins if recording quality is above zero when the seizure ends. Everyone loses if quality hits zero or all players become ghosts.

## How to play

1. Open the game page on a laptop connected to a TV or projector: `https://spikeslowave.github.io/goo_alert/`
2. Players scan the QR code with their phones (or open `…/goo_alert/play.html` and type the 4-letter room code), enter a name, and pick a colour.
3. The host presses **Space** (or clicks START).

Up to 12 players. A round lasts 3 minutes.

**Host keys:** Space = start / new round · M = mute · double-click = fullscreen · K = add a keyboard test player (WASD to move, Enter for action).

## Network

Phones and the big screen exchange small messages through a free public MQTT relay over secure WebSockets (HiveMQ, EMQX, shiftr.io or Mosquitto, tried in that order), so there is no server to run and no direct phone-to-laptop link is needed. The big screen uses the first relay it can reach and puts it in the QR link. Every device just needs normal internet access.

Messages go through a public relay, so the game is not private. Don't send anything sensitive through it (the game only sends names, colours and joystick moves).

## Tuning

All the game balance numbers (round length, speeds, how fast electrodes come off, quality drain, HV timing…) are in the `CFG` block at the top of the script in `index.html`.

## Files

- `index.html`: the big screen
- `play.html`: the phone controller
- `common.js`: the character drawing and colours shared by both
