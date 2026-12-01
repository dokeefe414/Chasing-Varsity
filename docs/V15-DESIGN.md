# v1.5 — Room to race

This release improves five parts of the existing game: pack racing, late-circuit competition, the finish, training variety, and the feedback/playtest loop. It keeps the browser-only, single-player format and existing save key. No account or installation is required.

## 1. Pack movement and readability

AI passing decisions use a snapshot of the field before movement. A runner looks for an adjacent lane when a runner ahead is within 32 course metres and they are blocked, surging, faster, or have substantially more energy. A candidate lane needs at least 9 m of clearance around the runner and more forward room than the current lane. Accepted crossings reserve space in stable runner-ID order. Each change costs 1.2 energy; tired runners cannot change lanes for free. A 1.6–1.9 second settling interval prevents constant weaving.

Physical movement still resolves front to back with an 8 m following gap after the opening spread. Equally positioned runners now use the same stable tie order, so identical stats cannot leave two runners permanently occupying the same lane position. Different fork branches can pass independently. Guided practice and fixed-stat race moments retain their established movement rules.

Pack running gives each starter a target 16 m apart around the team's median distance, ordered by speed. Runners close a gap when more than 12 m behind their target and ease off when more than 16 m ahead. After 65% distance, the team stops waiting and builds toward the finish. Energy protection still takes priority. A mixed-strength squad can still sacrifice time by staying together; the plan is a choice, not a universal bonus.

The race camera uses one projection for every runner. It never moves an opponent forward merely to make them visible. Nearby runners have compact rank badges; teammates have green badges and the captain retains the larger gold `★ YOU` marker and ground ring. Same-lane sprites require 54 canvas pixels of space. Crowded/off-camera sprites are omitted; every runner remains in the simulation, field map and scoring. Position badges replace overlapping names; the nearby-runner cue and results retain names.

## 2. Elite and Legends competition

The existing course/tier stat schedules remain, capped at 100. The old 2%/4% circuit speed multiplier is removed during late-circuit simulation. Difficulty comes from decisions:

- Opponents estimate the time and energy needed to push over the remaining distance using current terrain, weather and route. Elite protects a 27–31 energy reserve; Legends protects 19–23, pressing earlier. Decisions settle for 1.2 seconds rather than switching every frame.
- Both opposing and friendly AI runners can use one five-second finishing kick in the final stretch, with the same 20-energy requirement, normal kick energy drain and no overlapping surge. Opponents warn for 0.9 seconds; the move cancels if energy or surge eligibility changes. There is no catch-up acceleration or access to future captain inputs.
- In Elite/Legends, Aggressive teammates keep pushing when their energy budget covers the remaining distance. Patient teammates can make that decision after halfway; Pack runners release after 65%. Existing recovery rules still apply.

The captain remains fully controlled by the player. Strong stats alone do not guarantee a team win: the plan, individual effort, routes, passing and finishing kick affect the result. The briefing explains late-circuit tactics.

## 3. The final straight

Over the final 260 m, the camera changes continuously from 3.6 to 4.45 pixels per course metre and shifts its anchor from x=220 to x=185. The finish line uses that same projection. A course-side crowd, finishing banner and nearby-duel gap give the final stretch a focal point. Reduced-motion preferences remove crowd bobbing; existing runner animation preferences remain respected.

With Sound on, a short synthesized crowd swell and finish chime play once. Sound remains opt-in. The camera and sound do not affect simulation time. After the captain crosses, the game leaves 1.8 simulation seconds at normal speed before accelerating the remaining field.

The result starts with team placing and captain placing, then the closest finisher and signed margins around the captain, shown to three decimals. A margin of 0.300 seconds or less receives the close-finish heading. Exact ties retain stable race order and are described as ties. Times come from interpolated physical line crossings, never sprite position or replay frame order. These remain arcade times, not real-world race predictions.

## 4. Training that develops with the runner

Each of the six games has Familiar, Mixed rhythm and Race ready patterns. Choose a pattern in **Train → New patterns & optional skill goals**, then start Practice or the existing Challenge/Expert mode.

| Set | Unlock | Changes |
| --- | --- | --- |
| Familiar | Always | Original workout and controls |
| Mixed rhythm | 60% mastery in that game (bronze) | Alternating stride lengths, rolling effort, paired log sections, uneven ladder beats and new checkpoint targets |
| Race ready | 80% in that game's Mixed set | Burst/rest timing, double-wave effort, irregular log spacing and more frequent target reversals |

Sets are explicit choices; the game never silently makes a retry harder. Standard/Challenge and Standard/Expert difficulty remain separate from pattern selection. The 24 combinations of new pattern × game × difficulty are checked through the real activity controllers. Best scores are tracked separately for each pattern and difficulty. The progression board also retains each pattern's best across difficulties for unlocking the next set.

Optional goals require 75% quality plus a combo: 3 seconds for effort control, four consecutive checkpoints, or six hits for the other games. Each new set pays 25 coins once per game, shared across its difficulties: 12 claims, at most 300 extra coins. Existing training/stat/combo rewards still apply. Retry preserves pattern, difficulty and goal; duplicate finish calls cannot pay again. Completing an unselected goal does not silently claim its reward.

## 5. Feedback and field guide

**More → Field guide** explains captain markers, passing/drafting, energy, team scoring, tactics and progression. **More → Leave playtest feedback**, or the result's feedback button, opens a local form with fun, clarity and difficulty ratings, a category and a 600-character note. All three ratings are required; difficulty labels explain that 3 means about right.

Reports include the game version and a short activity/course context. The newest ten reports are retained. Feedback export produces `chasing-varsity-feedback-v1.5.json`, with no automatic upload, player name or full save attached. Players can deliberately include details in their note and manually share the exported file. Saved feedback can be cleared from the form. It is also included in a normal save backup because it is local game data.

The game cannot recruit test participants. The [player protocol](PLAYER-PLAYTEST.md) defines an independent playtest round and the [verification report](V15-PLAYTEST.md) distinguishes automated/browser evidence from remaining human and physical-device work.

## Compatibility and implementation

- `finishline-engine.js` owns the pure new rules; `finishline.js` and `finishline.css` own their presentation and input. Engine and UI load after their respective trail layers.
- Racecraft exposes a pack hook for snapshot lane decisions and AI kick eligibility. Varsity drills expose a pattern hook for checkpoint sequences and log spacing. Existing public controls, scoring, weather and route mechanics are reused.
- Saves add bounded `finishline` data: per-game selections, goals, pattern bests, claimed rewards and feedback. Imports validate types, ranges and recognized keys.
- Ghosts and split records generated with the new race rules use `-v15` keys. Older records, including `-v14`, remain importable but are not compared against changed physics. Ghost import capacity increases to 270 records. Training records add `-p1` and `-p2` suffixes for the new patterns.
- No runtime dependencies or network services were added. `npm run dev` has a local-only `/__qa/mobile` viewport fixture. Hosted output contains game assets only; the fixture is not published.
- [Automated cases](../tests/finishline.test.js) cover reservations, energy costs, exact-overlap resolution, formation release, kicks and cancellation, camera projection, close finishes, unlocks, reward idempotence, save transfer, feedback and all new workout combinations.
