# v1.5 verification and limits

Release: **Room to race**, game version **1.5.0**. Automated and browser checks completed November 30, 2026. No independent human participants or physical phones were observed. [Design and rules](V15-DESIGN.md) · [Human protocol](PLAYER-PLAYTEST.md).

## Reproduce the checks

No dependencies need installing. From the repository, run:

```sh
npm test
npm run balance
npm run late-check
npm run opening-check
npm run training-check
npm run scenarios
npm run dev
```

Open `http://localhost:3000` for the game or `/__qa/mobile` for the local portrait/landscape frames. The viewport fixture is excluded from production game assets. Controller tests use the real activity rules with a minimal DOM. Report scripts use deterministic input policies; they do not represent human players.

## Automated results

**201 tests passed, zero failed or skipped.** The 41 new v1.5 cases cover snapshot passing reservations and energy costs, equal-position separation, pack release, friendly/opponent kick eligibility and cancellation, true-position camera projection, close/tied finish evidence, unlocks, reward idempotence, save transfer and bounded feedback. The set includes all **24** combinations of two new patterns × six games × two difficulties through the actual training controllers. Each new combination can reach at least 80% under the tested control policy.

| Check | Observed result |
| --- | --- |
| Full campaigns | Both quality settings completed all 18 meets in first team place |
| Late-circuit comparison | 27 completed races: three plans × three courses × three squad ratings |
| Opening progression | Nine workouts, five races, 406 simulated seconds; all three camp upgrades and six mastery medals |
| Core training report | All three games in Standard and Challenge reached 100% with controller inputs |
| Fixed-stat race moments | Idle lost all three; tactical controls won all three |

The opening controller used an existing scripted policy. Its five opening race results placed the captain 16th; team results and earned mastery still advanced camp goals. Scripted progression time is not an estimate of a beginner's first session.

## Campaign progression

The campaign trains the weakest captain stat after a loss, selects a course-fit lineup, recruits Jules then Leo while fewer than six teammates are owned, and then buys affordable team workouts. It uses the Aggressive plan, energy-aware captain pacing, clear-lane passing, route estimates and a late kick. Training coins are included; race coin rewards are not. Training quality is supplied as a score, rather than played through a minigame in this report.

| Training quality | Varsity title | Elite title | Legends title | Captain rating at Legends title | Squad average |
| --- | ---: | ---: | ---: | ---: | ---: |
| 55% | 20 sessions | 24 sessions | 28 sessions | 86.0 | 100 |
| 85% | 16 sessions | 20 sessions | 22 sessions | 84.7 | 100 |

Sessions are cumulative. The controller's purchase priority changed in v1.5: the previous policy repeatedly spent available coins on team workouts before recruiting. Counts across releases therefore combine physics changes and controller changes; they are not a controlled difficulty comparison. These results establish a finite path through all circuits under the stated policy, not a promise of completion time or independent proof of fun.

## Plans have consequences at high stats

`late-check` holds the captain policy, lineup, weather and stats constant while comparing Patient, Pack and Aggressive on Legends Pine Hollow, Districts and Nationals at ratings 88, 94 and 100. Lower team scores win. The [full 27-race output](V15-STRATEGIES.json) is included for inspection. Examples from the report:

| Squad rating | Course | Patient | Pack | Aggressive |
| --- | --- | --- | --- | --- |
| 94 | Nationals | 4th · 77 points | 4th · 68 points | 1st · 40 points |
| 100 | Nationals | 1st · 15 points | 2nd · 43 points | 1st · 18 points |
| 100 | Districts | 4th · 78 points | 4th · 82 points | 1st · 28 points |
| 100 | Pine Hollow | 4th · 107 points | 4th · 99 points | 2nd · 43 points |

Maximum stats alone do not force a win with this captain controller. Aggressive is strong in these cases; Pack trades time for group cohesion, and Patient can perform well on a longer course. This comparison does not establish that all plans are equally strong, that the controller is optimal, or that a loss is unwinnable. Independent pacing/frustration observations should guide further tuning.

## Browser coverage

Actual page controls were exercised in desktop Chromium and CSS frames of **390 × 844** and **844 × 390**. The frames have normal desktop scrollbars, leaving 375 and 829 CSS pixels of content width respectively; inspected training, feedback, racing and result states had no horizontal overflow.

- Camp/More navigation, the Field guide entry point, new-pattern disclosure, selected Mixed pattern, locked Race ready state and optional goal controls were inspected. Training finish/retry preserved the selected setup.
- A 26-runner Woodland team race was completed with effort changes, lane movement, surge and a finishing kick. The captain stayed marked in the field. The result showed first individually and fourth as a team, with the nearest finisher 4.173 seconds behind.
- A second 26-runner Pine Hollow race was completed in the landscape frame after pause/resume, a lane change and an effort change. It returned first team place (15 points) and first individually at 25.426 seconds, with Jamie 3.243 seconds behind. The updated result header showed both placements before the detailed analysis.
- The Pine Hollow result was then inspected at portrait width: heading, signed margins and feedback action remained readable, with scrolling available for the rest of the result.
- Feedback was opened from both More and race results. Required ratings, short activity context, local saving and export were exercised. Two local records were explicitly labeled automated QA samples, not player opinions. Export produced a download event; this was not a human feedback submission or an upload to a server.
- Finish crowd/banner, compact runner bibs, captain marker, lane availability/cooldowns and responsive race controls were visually inspected.

The browser used a retained QA save, not an independently observed new player's session. A perfect-scoring early team win by a trained squad does not establish beginner balance. Actual close finishes, tied crossing order, reduced-motion rules and duplicate reward prevention are covered by automated cases rather than represented as observed human outcomes.

## Remaining human/device work

Unaided discoverability, enjoyment, long-session fatigue, physical touch accuracy, device rotation, real hardware performance and audible sound quality remain unverified. The implemented feedback form, field guide and [focused five-task protocol](PLAYER-PLAYTEST.md#v15-focused-round) support that next round. No analytics or automatic feedback transmission was added. Keep synthetic QA records separate from human ratings and do not use simulated wins as a substitute for player observations.
