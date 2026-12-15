# Words per level per game — summary

`eligible` = distinct words the game can show at that level after every filter in the code. `shown` = words played per session. `sessions until first repeat` = median over 300 simulated players of the session in which a word already seen comes back (uniform independent refills, as `DBService.getRandomWords` does). It ignores the code bugs that repeat earlier (see the report).

| game | locale | level | eligible | shown/session | sessions until first repeat | note |
|---|---|---|---:|---:|---:|---|
| spellTower | es | beginner | 4554 | 15 | 6 | today: single-option words included |
| spellTower | es | intermediate | 19.750 | 15 | 12 | today: single-option words included |
| spellTower | es | advanced | 666.000 | 15 | 63 | today: single-option words included |
| spellTower (≥2 opciones, tras job 3) | es | beginner | 4035 | 15 | 6 | only words with ≥1 distractor |
| spellTower (≥2 opciones, tras job 3) | es | intermediate | 18.465 | 15 | 12 | only words with ≥1 distractor |
| spellTower (≥2 opciones, tras job 3) | es | advanced | 632.316 | 15 | 69 | only words with ≥1 distractor |
| wordsRain | es | beginner | 4554 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordsRain | es | intermediate | 19.750 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordsRain | es | advanced | 666.000 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordFinder | es | beginner | 533 | 10 | 4 |  |
| wordFinder | es | intermediate | 5102 | 10 | 9 |  |
| wordFinder | es | advanced | 254.257 | 10 | 61 |  |
| accentFixer | es | beginner | 1816 | 10 | 6 |  |
| accentFixer | es | intermediate | 10.285 | 10 | 13 |  |
| accentFixer | es | advanced | 557.991 | 10 | 91 |  |
| syllableSplitter | es | beginner | 1920 | 10 | 6 |  |
| syllableSplitter | es | intermediate | 10.911 | 10 | 13 |  |
| syllableSplitter | es | advanced | 533.031 | 10 | 92 |  |
| letterMatcher | es | beginner | 627 | 10 | 4 |  |
| letterMatcher | es | intermediate | 4544 | 10 | 9 |  |
| letterMatcher | es | advanced | 355.226 | 10 | 73 |  |
| dailyWord | es | beginner (always) | 4755 | 1 | 81 | level ignored; 1 word/day |
| definitionMaster | es | beginner | 2432 | 10 | 7 |  |
| definitionMaster | es | intermediate | 2692 | 10 | 7 |  |
| definitionMaster | es | advanced | 9733 | 10 | 13 |  |
| spellingBee | es | beginner | 3788 | 5 | 15 |  |
| spellingBee | es | intermediate | 4432 | 5 | 17 |  |
| spellingBee | es | advanced | 56.058 | 5 | 58 |  |
| wordBuilder | es | beginner | 12 | — | — | median words to find per game (cumulative dictionary, redraw under 5) |
| wordBuilder | es | intermediate | 31 | — | — | median words to find per game (cumulative dictionary, redraw under 5) |
| wordBuilder | es | advanced | 95 | — | — | median words to find per game (cumulative dictionary, redraw under 5) |
| spellTower | en | beginner | 4488 | 15 | 6 | today: single-option words included |
| spellTower | en | intermediate | 21.593 | 15 | 12 | today: single-option words included |
| spellTower | en | advanced | 328.977 | 15 | 49 | today: single-option words included |
| spellTower (≥2 opciones, tras job 3) | en | beginner | 1426 | 15 | 4 | only words with ≥1 distractor |
| spellTower (≥2 opciones, tras job 3) | en | intermediate | 7856 | 15 | 8 | only words with ≥1 distractor |
| spellTower (≥2 opciones, tras job 3) | en | advanced | 136.276 | 15 | 28 | only words with ≥1 distractor |
| wordsRain | en | beginner | 4488 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordsRain | en | intermediate | 21.593 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordsRain | en | advanced | 328.977 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordFinder | en | beginner | 926 | 10 | 5 |  |
| wordFinder | en | intermediate | 7686 | 10 | 12 |  |
| wordFinder | en | advanced | 149.179 | 10 | 47 |  |
| letterMatcher | en | beginner | 477 | 10 | 4 |  |
| letterMatcher | en | intermediate | 4407 | 10 | 9 |  |
| letterMatcher | en | advanced | 133.001 | 10 | 47 |  |
| dailyWord | en | beginner (always) | 4811 | 1 | 85 | level ignored; 1 word/day |
| definitionMaster | en | beginner | 3175 | 10 | 8 |  |
| definitionMaster | en | intermediate | 10.896 | 10 | 14 |  |
| definitionMaster | en | advanced | 7611 | 10 | 12 |  |
| spellingBee | en | beginner | 3783 | 5 | 16 |  |
| spellingBee | en | intermediate | 13.744 | 5 | 28 |  |
| spellingBee | en | advanced | 19.096 | 5 | 33 |  |
| wordBuilder | en | beginner | 14 | — | — | median words to find per game (cumulative dictionary, redraw under 5) |
| wordBuilder | en | intermediate | 51 | — | — | median words to find per game (cumulative dictionary, redraw under 5) |
| wordBuilder | en | advanced | 123 | — | — | median words to find per game (cumulative dictionary, redraw under 5) |

# ES

## Level lists (public/words)

| level | entries | unique | duplicates | also in beginner | also in intermediate | also in advanced | not lowercase letters only | length ≤ 2 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 4755 | 4755 | 0 | — | 0 | 0 | 0 | 64 |
| intermediate | 20.177 | 20.177 | 0 | 0 | — | 0 | 0 | 76 |
| advanced | 666.677 | 666.677 | 0 | 0 | 0 | — | 0 | 43 |


## Blocklisted words still present in the level lists

- beginner: 0
- intermediate: 0
- advanced: 0

## Difficulty profile of each level (raw list, before game filters)

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 4755 | 1–7–18 | 2475 | 100.0% | 0.0% | 16.3% | 1.2% | 5.0% |
| intermediate | 20.177 | 2–8–20 | 16.673 | 22.3% | 0.0% | 17.5% | 1.2% | 6.2% |
| advanced | 666.677 | 2–10–37 | 95.094 | 0.0% | 88.6% | 36.1% | 2.2% | 22.9% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 6 | 58 | 137 | 396 | 776 | 791 | 819 | 638 | 447 | 301 | 189 | 85 | 112 |
| intermediate | 0 | 76 | 351 | 861 | 1764 | 2477 | 3323 | 3434 | 2791 | 2147 | 1346 | 803 | 804 |
| advanced | 0 | 43 | 634 | 3861 | 12.576 | 28.567 | 51.665 | 77.144 | 96.881 | 105.350 | 97.123 | 76.951 | 115.882 |

## Games

### spellTower + wordsRain — distractor generation (`processWord` → `processWordWithAccent`)

| level | in length window (≥4) | 1 option (no distractor) | 2 options | 3 options | eligible (≥2 options) |
|---|---:|---:|---:|---:|---:|
| beginner | 4554 | 519 (11.4%) | 2437 | 1598 | 4035 |
| intermediate | 19.750 | 1285 (6.5%) | 9805 | 8660 | 18.465 |
| advanced | 666.000 | 33.684 (5.1%) | 332.091 | 300.225 | 632.316 |

### spellTower

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 4554 | 4–7–18 | 2535 | 100.0% | 0.0% | 16.5% | 1.3% | 4.9% |
| intermediate | 19.750 | 4–8–20 | 16.674 | 22.3% | 0.0% | 17.7% | 1.2% | 6.1% |
| advanced | 666.000 | 4–10–37 | 95.371 | 0.0% | 88.7% | 36.1% | 2.2% | 22.9% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 396 | 776 | 791 | 819 | 638 | 447 | 301 | 189 | 85 | 112 |
| intermediate | 0 | 861 | 1764 | 2477 | 3323 | 3434 | 2791 | 2147 | 1346 | 803 | 804 |
| advanced | 0 | 3861 | 12.576 | 28.567 | 51.665 | 77.144 | 96.881 | 105.350 | 97.123 | 76.951 | 115.882 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 354 | 106 | 606 | 326 | 364 | 159 | 96 | 134 | 184 | 49 | 2 | 162 | 262 | 99 | 0 | 103 | 522 | 47 | 228 | 284 | 223 | 41 | 161 | 2 | 0 | 2 | 3 | 35 |
| intermediate | 2141 | 583 | 2680 | 1434 | 1533 | 619 | 471 | 423 | 1077 | 168 | 20 | 581 | 1131 | 310 | 0 | 459 | 1899 | 112 | 1222 | 1224 | 819 | 117 | 587 | 20 | 1 | 23 | 29 | 67 |
| advanced | 101.102 | 18.333 | 68.626 | 85.707 | 95.912 | 15.581 | 13.943 | 11.972 | 19.610 | 5791 | 514 | 13.042 | 29.892 | 5714 | 392 | 7767 | 43.584 | 2169 | 48.624 | 28.921 | 28.996 | 2432 | 10.913 | 138 | 216 | 959 | 4798 | 352 |

### wordFinder — game window vs prefetched pool (WORD_GROUP_FETCH_CONFIG 4–9)

| level | game window | eligible by game window | eligible by prefetch window (first ≥60 words after a level change) | of those, outside the game window |
|---|---|---:|---:|---:|
| beginner | 3–4 | 533 | 3867 | 3471 (89.8%) |
| intermediate | 4–6 | 5102 | 14.650 | 9548 (65.2%) |
| advanced | 6–9 | 254.257 | 270.694 | 16.437 (6.1%) |

### wordFinder

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 533 | 3–4–4 | 1453 | 100.0% | 0.0% | 12.6% | 1.7% | 9.0% |
| intermediate | 5102 | 4–5–6 | 15.378 | 26.2% | 0.0% | 17.9% | 1.7% | 6.7% |
| advanced | 254.257 | 6–8–9 | 93.246 | 0.0% | 83.6% | 31.4% | 2.7% | 18.8% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 137 | 396 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 861 | 1764 | 2477 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 28.567 | 51.665 | 77.144 | 96.881 | 0 | 0 | 0 | 0 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 40 | 17 | 46 | 47 | 21 | 19 | 13 | 23 | 10 | 8 | 0 | 21 | 37 | 8 | 0 | 17 | 50 | 2 | 29 | 42 | 36 | 11 | 29 | 1 | 0 | 1 | 1 | 4 |
| intermediate | 470 | 248 | 615 | 246 | 203 | 203 | 183 | 136 | 73 | 84 | 13 | 228 | 372 | 121 | 0 | 136 | 420 | 29 | 291 | 357 | 299 | 47 | 221 | 17 | 0 | 20 | 18 | 52 |
| advanced | 43.802 | 9323 | 25.943 | 16.815 | 29.247 | 7638 | 6979 | 5537 | 5777 | 3151 | 288 | 7021 | 13.331 | 2741 | 196 | 4227 | 17.273 | 904 | 20.098 | 11.199 | 12.716 | 1279 | 5347 | 80 | 65 | 582 | 2499 | 199 |

### accentFixer — `buildChallenge` eligibility

| level | in window | eligible | with accent | without accent | accented share | prefetch pool (≥4) words outside window |
|---|---:|---:|---:|---:|---:|---:|
| beginner | 1963 | 1816 | 163 | 1653 | 9.0% | 56.9% |
| intermediate | 10.998 | 10.285 | 1306 | 8979 | 12.7% | 44.3% |
| advanced | 649.563 | 557.991 | 143.270 | 414.721 | 25.7% | 2.5% |

### accentFixer

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 1816 | 4–5–6 | 2108 | 100.0% | 0.0% | 9.0% | 1.5% | 5.8% |
| intermediate | 10.285 | 5–7–8 | 16.090 | 24.0% | 0.0% | 12.7% | 1.4% | 6.7% |
| advanced | 557.991 | 6–10–37 | 95.488 | 0.0% | 88.4% | 25.7% | 2.2% | 23.9% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 343 | 725 | 748 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 0 | 1578 | 2300 | 3124 | 3283 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 22.399 | 41.828 | 64.101 | 82.495 | 91.059 | 84.899 | 67.803 | 103.407 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 139 | 71 | 203 | 118 | 77 | 75 | 47 | 71 | 23 | 32 | 1 | 89 | 127 | 43 | 0 | 38 | 188 | 23 | 79 | 136 | 101 | 17 | 96 | 0 | 0 | 1 | 2 | 19 |
| intermediate | 1158 | 406 | 1299 | 617 | 672 | 355 | 302 | 265 | 323 | 110 | 7 | 363 | 640 | 171 | 0 | 252 | 960 | 86 | 615 | 650 | 510 | 60 | 389 | 7 | 0 | 9 | 18 | 41 |
| advanced | 83.927 | 15.193 | 58.203 | 71.948 | 80.508 | 12.961 | 11.598 | 9979 | 16.971 | 4594 | 376 | 10.633 | 25.075 | 4680 | 249 | 6361 | 36.966 | 1844 | 41.104 | 24.613 | 24.137 | 1939 | 9045 | 104 | 178 | 705 | 3922 | 178 |

### syllableSplitter — `isEligible`

| level | window | in window | eligible | share of prefetch pool (≥4) that passes `isEligible` with the level window |
|---|---|---:|---:|---:|
| beginner | 4–6 | 1963 | 1920 | 42.2% |
| intermediate | 5–8 | 10.998 | 10.911 | 55.2% |
| advanced | 6–12 | 533.681 | 533.031 | 80.0% |

| level | 2 syll. | 3 | 4 | 5 | 6+ |
|---|---:|---:|---:|---:|---:|
| beginner | 1483 | 433 | 4 | 0 | 0 |
| intermediate | 2903 | 6586 | 1405 | 17 | 0 |
| advanced | 13.842 | 123.937 | 232.359 | 143.837 | 19.056 |

### syllableSplitter

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 1920 | 4–5–6 | 2110 | 100.0% | 0.0% | 15.0% | 1.5% | 6.4% |
| intermediate | 10.911 | 5–7–8 | 16.106 | 23.9% | 0.0% | 18.0% | 1.4% | 6.7% |
| advanced | 533.031 | 6–10–12 | 95.194 | 0.0% | 88.1% | 33.6% | 2.3% | 21.9% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 360 | 770 | 790 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 0 | 1701 | 2470 | 3312 | 3428 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 28.457 | 51.577 | 77.059 | 96.776 | 105.217 | 97.048 | 76.897 | 0 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 148 | 71 | 209 | 123 | 86 | 76 | 51 | 75 | 25 | 33 | 1 | 97 | 136 | 45 | 0 | 40 | 196 | 25 | 80 | 147 | 107 | 17 | 102 | 0 | 0 | 1 | 2 | 27 |
| intermediate | 1229 | 417 | 1393 | 652 | 734 | 374 | 315 | 276 | 348 | 116 | 7 | 395 | 672 | 174 | 0 | 273 | 1009 | 92 | 649 | 686 | 535 | 64 | 407 | 7 | 0 | 9 | 18 | 60 |
| advanced | 87.231 | 15.823 | 54.222 | 55.860 | 76.058 | 13.363 | 12.007 | 9918 | 14.387 | 4988 | 356 | 11.145 | 24.860 | 4631 | 289 | 6735 | 35.318 | 1776 | 41.042 | 22.552 | 23.896 | 1961 | 9252 | 94 | 142 | 745 | 4173 | 207 |

### letterMatcher — `buildLetterChallenge` eligibility (es)

| level | in window | eligible | share | prefetch pool (≥4) words outside window |
|---|---:|---:|---:|---:|
| beginner | 1963 | 627 | 31.9% | 56.9% |
| intermediate | 11.859 | 4544 | 38.3% | 40.0% |
| advanced | 649.563 | 355.226 | 54.7% | 2.5% |

### letterMatcher

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 627 | 4–5–6 | 2282 | 100.0% | 0.0% | 16.3% | 0.2% | 5.7% |
| intermediate | 4544 | 4–7–8 | 16.165 | 24.2% | 0.0% | 17.1% | 0.6% | 5.0% |
| advanced | 355.226 | 6–11–37 | 97.620 | 0.0% | 90.5% | 34.7% | 1.2% | 22.2% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 78 | 257 | 292 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 193 | 568 | 928 | 1331 | 1524 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 11.109 | 22.661 | 36.775 | 49.298 | 56.681 | 55.642 | 46.175 | 76.885 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 51 | 67 | 58 | 37 | 28 | 9 | 14 | 60 | 5 | 10 | 0 | 44 | 15 | 19 | 0 | 17 | 23 | 3 | 16 | 38 | 10 | 2 | 92 | 0 | 0 | 2 | 1 | 6 |
| intermediate | 507 | 446 | 557 | 208 | 245 | 114 | 141 | 277 | 105 | 56 | 3 | 216 | 145 | 87 | 0 | 130 | 240 | 17 | 204 | 242 | 129 | 24 | 389 | 7 | 0 | 21 | 18 | 16 |
| advanced | 57.171 | 17.155 | 38.880 | 43.681 | 50.346 | 6216 | 7643 | 11.000 | 9514 | 2980 | 137 | 6102 | 12.424 | 2720 | 91 | 3987 | 18.364 | 879 | 22.715 | 15.884 | 11.028 | 955 | 10.146 | 54 | 33 | 738 | 4322 | 61 |

### Daily word (`loadDailyWordForLocale`: `getRandomWords(1)` from beginner, no length filter)

- beginner words: 4755; shorter than 4 letters (WORDS_DAILY's minLength, which the daily word never reads): 201 (4.2%) — e.g. `a`, `acá`, `aca`, `adn`, `ah`, `ahí`, `al`, `ala`, `ama`, `amo`, `ana`, `año`
- beginner words with an entry in public/definitions/es: 4122 (86.7%)

## Definitions data (public/definitions)

| metric | value |
|---|---:|
| words with an entry | 9059 |
| … not in any level list | 1 (0.0%) |
| … with no definitions | 0 |
| `level` field | (none): 8429, beginner: 315, intermediate: 5, advanced: 310 |
| definitions | 61.098 |
| … empty text | 0 |
| … HTML/entity junk | 0 |
| … under 10 letters after `formatDefinition` (main files) | 1193 (2.0%) |
| … ≥10 letters raw but <10 after `formatDefinition` (main files) | 0 (0.0%) |
| … raw text contains the word | 7599 (12.4%) |
| … formatted text (what definitionMaster shows) contains the word | 2885 (4.7%) |
| … ES entry with an English part-of-speech label | 0 (0.0%) |

Per letter (words with an entry):

| a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1034 | 195 | 1185 | 598 | 717 | 277 | 190 | 205 | 424 | 78 | 71 | 290 | 514 | 175 | 227 | 921 | 66 | 488 | 584 | 396 | 77 | 283 | 21 | 0 | 19 | 24 |

- Short-after-format samples: `acceso: "coito." → "Coito"`; `acción: "acta." → "Acta"`; `aceptable: "aprobado." → "Aprobado"`; `acerca: "cerca 2." → "Cerca 2"`; `ácido: "LSD." → "LSD"`; `ácidos: "LSD." → "LSD"`; `activa: "voz activa." → "Voz activa"`; `activo: "voz activa." → "Voz activa"`
- Shown definition contains the word: `abanico: "Cosa en forma de abanico desplegado"`; `abanico: "En algunas armaduras antiguas, parte lateral del codal o de la rodillera, en for"`; `abanico: "Señal ferroviaria en forma de abanico para indicar al maquinista dónde se bifurc"`; `abrir: "Hacer. Abrir un agujero, un ojal, una ranura, un camino, un canal"`; `abstracto: "Dicho de una obra de arte o de un artista: Que sigue el arte abstracto"`; `abundan: "Dotar en abundancia"`

### definitionMaster — words per letter the game can play (`minDefs` 1/2/3, a usable clue, after the lemma collapse; max 10 per letter session)

| level | total eligible | letters with < 5 words (fewer than 5 options) | letters with < 10 words (short quiz) | sessions per letter before repeat (eligible/10) min–median |
|---|---:|---|---|---|
| beginner | 2432 | — | — | 1.3–8.7 |
| intermediate | 2692 | — | y z | 0.5–8.9 |
| advanced | 9733 | — | w | 0.5–26.2 |

- Words whose first formatted definition repeats another word's in the same letter file (first-sense duplicates in the data, before collapse/dedupe): 3476 — e.g. `abandonada / abandonado: "descuidado, desidioso"`; `abandona / abandonar: "dejar solo algo o a alguien alejándose de ello o d"`; `abierta / abierto: "dicho comúnmente del campo: desembarazado, llano, "`; `abre / abren: "descubrir o hacer patente lo que está cerrado u oc"`; `abre / abría: "descubrir o hacer patente lo que está cerrado u oc"`; `abre / abriendo: "descubrir o hacer patente lo que está cerrado u oc"`
- questions with two identical options: 0 (of 5332 checked, real option builder over the collapsed letter set, ≤100 per letter × level; compared by the shown text with punctuation and whitespace normalised, not by the builder's own key)
- The level picks the words by frequency band (`wordLevel`) and how many definitions they need: beginner: 100.0% are beginner-list words; intermediate: 0.0% are beginner-list words; advanced: 0.6% are beginner-list words.

### definitionMaster

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 2432 | 2–7–18 | 2320 | 100.0% | 0.0% | 17.0% | 1.3% | 4.5% |
| intermediate | 2692 | 2–8–17 | 8293 | 67.2% | 0.0% | 18.0% | 1.4% | 5.2% |
| advanced | 9733 | 2–8–17 | 46.843 | 3.3% | 23.4% | 15.4% | 2.0% | 8.2% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 32 | 65 | 204 | 403 | 385 | 373 | 333 | 250 | 155 | 113 | 52 | 67 |
| intermediate | 0 | 1 | 18 | 129 | 291 | 390 | 442 | 497 | 327 | 254 | 149 | 106 | 88 |
| advanced | 0 | 8 | 50 | 436 | 991 | 1511 | 1855 | 1727 | 1317 | 909 | 475 | 261 | 193 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 210 | 62 | 337 | 159 | 182 | 87 | 57 | 46 | 108 | 30 | 0 | 86 | 145 | 47 | 0 | 63 | 278 | 13 | 142 | 155 | 116 | 19 | 74 | 0 | 0 | 0 | 0 | 16 |
| intermediate | 315 | 65 | 380 | 167 | 206 | 95 | 66 | 48 | 124 | 24 | 0 | 79 | 162 | 50 | 0 | 60 | 252 | 10 | 167 | 175 | 121 | 14 | 89 | 0 | 0 | 5 | 7 | 11 |
| advanced | 1277 | 458 | 1467 | 518 | 713 | 332 | 326 | 230 | 254 | 104 | 16 | 250 | 596 | 119 | 14 | 114 | 921 | 50 | 542 | 412 | 570 | 36 | 239 | 5 | 0 | 30 | 94 | 46 |

### spellingBee — words ≥4 letters of the level's band with a usable clue for the level (the level's disabled letters skipped)

| level | words ≥4 | with ≥1 usable clue among the level's definitions | share |
|---|---:|---:|---:|
| beginner | 3977 | 3788 | 95.2% |
| intermediate | 4502 | 4432 | 98.4% |
| advanced | 58.357 | 56.058 | 96.1% |

### spellingBee

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 3788 | 4–7–18 | 2405 | 100.0% | 0.0% | 15.9% | 1.4% | 4.8% |
| intermediate | 4432 | 4–8–19 | 8768 | 62.3% | 0.0% | 18.9% | 1.2% | 6.1% |
| advanced | 56.058 | 4–9–37 | 65.849 | 1.2% | 53.5% | 19.0% | 2.2% | 9.9% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 317 | 614 | 635 | 681 | 548 | 378 | 261 | 168 | 81 | 105 |
| intermediate | 0 | 161 | 372 | 556 | 716 | 810 | 603 | 483 | 297 | 212 | 222 |
| advanced | 0 | 1404 | 3353 | 5639 | 7697 | 8492 | 8455 | 7215 | 5157 | 3424 | 5222 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 298 | 87 | 526 | 253 | 312 | 122 | 81 | 112 | 155 | 40 | 0 | 133 | 215 | 89 | 0 | 91 | 451 | 37 | 188 | 239 | 191 | 34 | 113 | 0 | 0 | 0 | 0 | 21 |
| intermediate | 587 | 93 | 589 | 290 | 347 | 137 | 93 | 80 | 234 | 31 | 0 | 128 | 258 | 74 | 0 | 112 | 421 | 19 | 272 | 297 | 173 | 24 | 138 | 0 | 0 | 8 | 12 | 15 |
| advanced | 8965 | 2395 | 7187 | 3421 | 4153 | 1760 | 1727 | 1417 | 2024 | 473 | 238 | 1471 | 3367 | 860 | 126 | 910 | 4766 | 323 | 2432 | 2640 | 2928 | 319 | 1115 | 73 | 0 | 210 | 585 | 173 |

### crossWordPuzzle — definitions words of the level's band (accents stripped), 6 random letters per batch, 3 batches

- words whose clue senses are missing from the crossword definitions map: 0 (beginner 0, intermediate 0, advanced 0; senses revealing the accent-stripped key are dropped on purpose and not counted)
- words: 9059; keys with non-letters: 0

| level | target words | trials | full layout | failed after 3 batches | median placed-word length | median placed-word freq rank | words ≥ 10 letters placed |
|---|---:|---:|---:|---:|---:|---:|---:|
| beginner | 4 | 150 | 150 | 0 | 7 | 2445 | 61 |
| intermediate | 6 | 150 | 150 | 0 | 7 | 8814 | 174 |
| advanced | 8 | 150 | 150 | 0 | 8 | 65.872 | 300 |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pool (all levels, accents stripped) | 6 | 44 | 146 | 535 | 1064 | 1281 | 1483 | 1435 | 1058 | 785 | 488 | 300 | 333 |
| placed, beginner (150 trials) | 0 | 0 | 35 | 5 | 117 | 63 | 181 | 54 | 84 | 9 | 32 | 1 | 19 |
| placed, intermediate (150 trials) | 0 | 0 | 10 | 26 | 111 | 88 | 224 | 99 | 168 | 38 | 89 | 15 | 32 |
| placed, advanced (150 trials) | 0 | 0 | 19 | 53 | 114 | 114 | 227 | 115 | 258 | 54 | 136 | 19 | 91 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pool (all levels, accents stripped) | 1018 | 194 | 1174 | 594 | 710 | 276 | 186 | 203 | 420 | 78 | 68 | 283 | 508 | 173 | 2 | 227 | 908 | 63 | 487 | 578 | 389 | 76 | 280 | 21 | 0 | 18 | 24 | 0 |
| placed, beginner (150 trials) | 92 | 15 | 56 | 57 | 38 | 20 | 15 | 15 | 21 | 9 | 0 | 35 | 39 | 12 | 0 | 11 | 51 | 6 | 20 | 31 | 30 | 5 | 13 | 0 | 0 | 1 | 1 | 7 |
| placed, intermediate (150 trials) | 155 | 22 | 84 | 76 | 46 | 30 | 26 | 26 | 41 | 7 | 2 | 22 | 38 | 27 | 0 | 19 | 89 | 3 | 41 | 58 | 53 | 5 | 18 | 0 | 0 | 1 | 4 | 7 |
| placed, advanced (150 trials) | 195 | 46 | 126 | 64 | 66 | 53 | 67 | 39 | 24 | 6 | 7 | 44 | 48 | 27 | 6 | 32 | 89 | 9 | 51 | 55 | 58 | 14 | 38 | 5 | 1 | 5 | 19 | 6 |

### wordBuilder — 4 random consonants + 2 random vowels; words to find: the level's cumulative dictionary (bands ≤ level), letters drawn again while fewer than 5 (at most 10 draws)

| level (1000 games) | words to find p10 / median / p90 | games still under 5 after 10 draws | draws per game, median | other valid words per game, median |
|---|---:|---:|---:|---:|
| beginner | 6 / 12 / 27 | 0 (0.0%) | 1 | 107 |
| intermediate | 14 / 31 / 71 | 0 (0.0%) | 1 | 67 |
| advanced | 37 / 95 / 344 | 0 (0.0%) | 1 | 0 |

- dictionary words never findable (letters outside the set, e.g. ü): 991

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 690.612 | 2–10–37 | 70.464 | 1.3% | 85.4% | 35.4% | 2.2% | 22.3% |
| to find, beginner (union over 1000 games) | 1179 | 2–5–10 | 1845 | 100.0% | 0.0% | 12.7% | 1.2% | 6.6% |
| to find, intermediate (union over 1000 games) | 3881 | 2–5–10 | 11.283 | 45.3% | 0.0% | 13.9% | 1.4% | 7.1% |
| to find, advanced (union over 1000 games) | 33.304 | 2–6–14 | 53.915 | 5.4% | 64.5% | 29.1% | 2.1% | 18.1% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 0 | 177 | 1122 | 5112 | 15.091 | 31.793 | 55.720 | 81.121 | 99.962 | 107.668 | 98.534 | 77.707 | 116.605 |
| to find, beginner (union over 1000 games) | 0 | 58 | 137 | 369 | 371 | 162 | 61 | 15 | 4 | 2 | 0 | 0 | 0 |
| to find, intermediate (union over 1000 games) | 0 | 134 | 486 | 1092 | 1139 | 591 | 309 | 94 | 31 | 5 | 0 | 0 | 0 |
| to find, advanced (union over 1000 games) | 0 | 177 | 1119 | 4516 | 6998 | 7426 | 6060 | 3898 | 2075 | 770 | 207 | 48 | 10 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 103.432 | 19.076 | 71.939 | 87.491 | 97.730 | 16.388 | 14.472 | 12.558 | 20.916 | 6038 | 554 | 13.730 | 31.265 | 6158 | 405 | 8405 | 46.042 | 2334 | 50.088 | 30.461 | 30.099 | 2645 | 11.692 | 171 | 219 | 995 | 4843 | 466 |
| to find, beginner (union over 1000 games) | 102 | 52 | 143 | 97 | 61 | 34 | 21 | 47 | 20 | 12 | 1 | 64 | 71 | 19 | 0 | 32 | 93 | 5 | 52 | 83 | 87 | 14 | 53 | 1 | 1 | 2 | 1 | 11 |
| to find, intermediate (union over 1000 games) | 432 | 235 | 416 | 232 | 163 | 133 | 100 | 138 | 64 | 65 | 15 | 190 | 235 | 91 | 0 | 103 | 296 | 4 | 222 | 250 | 236 | 47 | 140 | 14 | 1 | 19 | 16 | 24 |
| to find, advanced (union over 1000 games) | 7283 | 1932 | 2922 | 1244 | 2139 | 930 | 861 | 751 | 373 | 676 | 151 | 1169 | 1579 | 521 | 89 | 647 | 2008 | 33 | 2768 | 1566 | 1963 | 233 | 684 | 48 | 19 | 211 | 338 | 166 |

# EN

## Level lists (public/words)

| level | entries | unique | duplicates | also in beginner | also in intermediate | also in advanced | not lowercase letters only | length ≤ 2 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 4811 | 4811 | 0 | — | 0 | 0 | 0 | 71 |
| intermediate | 22.504 | 22.504 | 0 | 0 | — | 0 | 0 | 122 |
| advanced | 329.857 | 329.857 | 0 | 0 | 0 | — | 0 | 14 |


## Blocklisted words still present in the level lists

- beginner: 0
- intermediate: 0
- advanced: 0

## Difficulty profile of each level (raw list, before game filters)

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 4811 | 1–6–15 | 2518 | 100.0% | 0.0% | 0.0% | 0.0% |
| intermediate | 22.504 | 2–7–18 | 16.965 | 21.2% | 0.0% | 0.0% | 0.0% |
| advanced | 329.857 | 2–9–31 | 88.036 | 0.0% | 78.8% | 0.0% | 0.0% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 2 | 69 | 252 | 674 | 828 | 828 | 764 | 556 | 369 | 233 | 124 | 67 | 45 |
| intermediate | 0 | 122 | 789 | 1681 | 2598 | 3407 | 3632 | 3275 | 2711 | 1923 | 1142 | 653 | 571 |
| advanced | 0 | 14 | 866 | 5122 | 14.724 | 23.637 | 34.856 | 43.847 | 46.839 | 44.632 | 37.005 | 28.420 | 49.895 |

## Games

### spellTower + wordsRain — distractor generation (`processWord` → `processWordWithAccent`)

| level | in length window (≥4) | 1 option (no distractor) | 2 options | 3 options | eligible (≥2 options) |
|---|---:|---:|---:|---:|---:|
| beginner | 4488 | 3062 (68.2%) | 1190 | 236 | 1426 |
| intermediate | 21.593 | 13.737 (63.6%) | 6309 | 1547 | 7856 |
| advanced | 328.977 | 192.701 (58.6%) | 107.848 | 28.428 | 136.276 |

### spellTower

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 4488 | 4–6–15 | 2568 | 100.0% | 0.0% | 0.0% | 0.0% |
| intermediate | 21.593 | 4–7–18 | 16.992 | 21.1% | 0.0% | 0.0% | 0.0% |
| advanced | 328.977 | 4–9–31 | 88.633 | 0.0% | 79.0% | 0.0% | 0.0% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 674 | 828 | 828 | 764 | 556 | 369 | 233 | 124 | 67 | 45 |
| intermediate | 0 | 1681 | 2598 | 3407 | 3632 | 3275 | 2711 | 1923 | 1142 | 653 | 571 |
| advanced | 0 | 5122 | 14.724 | 23.637 | 34.856 | 43.847 | 46.839 | 44.632 | 37.005 | 28.420 | 49.895 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 316 | 216 | 460 | 252 | 223 | 223 | 126 | 145 | 163 | 54 | 42 | 172 | 226 | 75 | 105 | 347 | 16 | 289 | 504 | 247 | 54 | 59 | 157 | 0 | 14 | 3 | 0 |
| intermediate | 1416 | 1333 | 2219 | 1303 | 887 | 902 | 684 | 810 | 842 | 229 | 207 | 713 | 1260 | 451 | 464 | 1615 | 81 | 1268 | 2444 | 1029 | 413 | 359 | 551 | 7 | 71 | 35 | 0 |
| advanced | 20.790 | 15.834 | 28.070 | 16.921 | 12.467 | 10.199 | 10.204 | 12.709 | 11.713 | 2445 | 3627 | 9099 | 18.615 | 9113 | 10.774 | 32.531 | 1744 | 15.194 | 35.993 | 17.924 | 19.003 | 5125 | 5952 | 486 | 1071 | 1374 | 0 |

### wordFinder — game window vs prefetched pool (WORD_GROUP_FETCH_CONFIG 4–9)

| level | game window | eligible by game window | eligible by prefetch window (first ≥60 words after a level change) | of those, outside the game window |
|---|---|---:|---:|---:|
| beginner | 3–4 | 926 | 4019 | 3345 (83.2%) |
| intermediate | 4–6 | 7686 | 17.304 | 9618 (55.6%) |
| advanced | 6–9 | 149.179 | 169.025 | 19.846 (11.7%) |

### wordFinder

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 926 | 3–4–4 | 1713 | 100.0% | 0.0% | 0.0% | 0.0% |
| intermediate | 7686 | 4–5–6 | 16.268 | 23.5% | 0.0% | 0.0% | 0.0% |
| advanced | 149.179 | 6–8–9 | 85.772 | 0.0% | 74.5% | 0.0% | 0.0% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 252 | 674 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 1681 | 2598 | 3407 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 23.637 | 34.856 | 43.847 | 46.839 | 0 | 0 | 0 | 0 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 46 | 66 | 51 | 50 | 26 | 56 | 40 | 47 | 15 | 25 | 19 | 56 | 52 | 23 | 19 | 52 | 1 | 49 | 84 | 67 | 11 | 8 | 51 | 0 | 10 | 2 | 0 |
| intermediate | 422 | 598 | 628 | 415 | 214 | 372 | 307 | 362 | 114 | 134 | 124 | 369 | 481 | 189 | 135 | 480 | 37 | 423 | 904 | 432 | 88 | 149 | 230 | 5 | 49 | 25 | 0 |
| advanced | 9058 | 9264 | 12.549 | 7358 | 5344 | 5724 | 5574 | 5310 | 3541 | 1544 | 2158 | 4965 | 8315 | 3241 | 4643 | 11.957 | 832 | 7437 | 17.185 | 8753 | 6578 | 2541 | 3718 | 201 | 614 | 775 | 0 |

### letterMatcher — `buildLetterChallenge` eligibility (en)

| level | in window | eligible | share | prefetch pool (≥4) words outside window |
|---|---:|---:|---:|---:|
| beginner | 2330 | 477 | 20.5% | 48.1% |
| intermediate | 14.593 | 4407 | 30.2% | 32.4% |
| advanced | 309.131 | 133.001 | 43.0% | 6.0% |

### letterMatcher

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 477 | 4–6–6 | 2445 | 100.0% | 0.0% | 0.0% | 0.0% |
| intermediate | 4407 | 4–7–8 | 16.643 | 21.5% | 0.0% | 0.0% | 0.0% |
| advanced | 133.001 | 6–10–31 | 89.103 | 0.0% | 81.4% | 0.0% | 0.0% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 74 | 164 | 239 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 127 | 550 | 958 | 1420 | 1352 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 6198 | 12.008 | 16.958 | 19.425 | 19.776 | 17.465 | 14.025 | 27.146 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 34 | 43 | 29 | 26 | 24 | 25 | 14 | 19 | 8 | 8 | 10 | 27 | 19 | 9 | 7 | 22 | 8 | 21 | 61 | 31 | 6 | 8 | 17 | 0 | 1 | 0 | 0 |
| intermediate | 257 | 372 | 364 | 217 | 145 | 229 | 190 | 177 | 70 | 72 | 60 | 169 | 213 | 95 | 87 | 296 | 54 | 234 | 594 | 226 | 51 | 69 | 138 | 1 | 18 | 9 | 0 |
| advanced | 7509 | 6617 | 10.827 | 6546 | 4528 | 4280 | 4120 | 4630 | 5422 | 945 | 1145 | 3161 | 6459 | 3635 | 4440 | 13.758 | 1595 | 6357 | 15.399 | 6510 | 9636 | 1708 | 2717 | 174 | 335 | 548 | 0 |

### Daily word (`loadDailyWordForLocale`: `getRandomWords(1)` from beginner, no length filter)

- beginner words: 4811; shorter than 4 letters (WORDS_DAILY's minLength, which the daily word never reads): 323 (6.7%) — e.g. `a`, `abc`, `act`, `ad`, `add`, `ads`, `age`, `ago`, `ah`, `ai`, `aid`, `aim`
- beginner words with an entry in public/definitions/en: 4508 (93.7%)

## Definitions data (public/definitions)

| metric | value |
|---|---:|
| words with an entry | 38.703 |
| … not in any level list | 10 (0.0%) |
| … with no definitions | 0 |
| `level` field | (none): 1513, beginner: 2651, intermediate: 4968, advanced: 29.571 |
| definitions | 193.501 |
| … empty text | 0 |
| … HTML/entity junk | 0 |
| … under 10 letters after `formatDefinition` (main files) | 5995 (3.1%) |
| … ≥10 letters raw but <10 after `formatDefinition` (main files) | 0 (0.0%) |
| … raw text contains the word | 19.534 (10.1%) |
| … formatted text (what definitionMaster shows) contains the word | 18.899 (9.8%) |

Per letter (words with an entry):

| a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 3696 | 2156 | 3770 | 2274 | 1546 | 1612 | 1202 | 1342 | 1605 | 286 | 286 | 1195 | 1973 | 746 | 896 | 3092 | 186 | 1888 | 4132 | 1899 | 1213 | 612 | 920 | 10 | 108 | 58 |

- Short-after-format samples: `a: "Of." → "Of"`; `a: "All." → "All"`; `absent: "Leave." → "Leave"`; `abuse: "Disuse." → "Disuse"`; `accent: "Utterance." → "Utterance"`; `acre: "A field." → "A field"`; `acute: "Urgent." → "Urgent"`; `adequate: "To equal." → "To equal"`
- Shown definition contains the word: `a: "The name of the Latin script letter A/a"`; `a: "(crosswords) across"`; `a: "To do with position or direction; In, on, at, by, towards, onto"`; `a: "To do with separation; In, into"`; `a: "To do with time; Each, per, in, on, by"`; `a: "To do with role or capacity; In"`

### definitionMaster — words per letter the game can play (`minDefs` 1/2/3, a usable clue, after the lemma collapse; max 10 per letter session)

| level | total eligible | letters with < 5 words (fewer than 5 options) | letters with < 10 words (short quiz) | sessions per letter before repeat (eligible/10) min–median |
|---|---:|---|---|---|
| beginner | 3175 | — | — | 1.0–11.4 |
| intermediate | 10.896 | — | — | 1.9–38.1 |
| advanced | 7611 | — | — | 1.0–26.0 |

- Words whose first formatted definition repeats another word's in the same letter file (first-sense duplicates in the data, before collapse/dedupe): 5837 — e.g. `accept / accepted: "to receive, especially with a consent, with favour"`; `account / accounts: "a registry of pecuniary transactions; a written or"`; `action / actions: "something done so as to accomplish a purpose"`; `activities / activity: "the state or quality of being active; activeness"`; `act / acts: "something done, a deed"`; `added / adding: "to join or unite (e.g. one thing to another, or as"`
- questions with two identical options: 0 (of 6359 checked, real option builder over the collapsed letter set, ≤100 per letter × level; compared by the shown text with punctuation and whitespace normalised, not by the builder's own key)
- The level picks the words by frequency band (`wordLevel`) and how many definitions they need: beginner: 99.8% are beginner-list words; intermediate: 0.0% are beginner-list words; advanced: 0.0% are beginner-list words.

### definitionMaster

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 3175 | 2–6–15 | 2463 | 100.0% | 0.0% | 0.0% | 0.0% |
| intermediate | 10.896 | 2–7–17 | 14.425 | 31.0% | 0.0% | 0.0% | 0.0% |
| advanced | 7611 | 3–8–17 | 57.084 | 0.0% | 0.0% | 0.0% | 0.0% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 38 | 183 | 470 | 532 | 547 | 478 | 348 | 234 | 167 | 94 | 51 | 33 |
| intermediate | 0 | 40 | 352 | 929 | 1293 | 1697 | 1740 | 1531 | 1307 | 908 | 573 | 288 | 238 |
| advanced | 0 | 0 | 78 | 434 | 735 | 1220 | 1292 | 1227 | 1063 | 709 | 435 | 224 | 194 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 230 | 164 | 322 | 174 | 158 | 161 | 86 | 103 | 113 | 37 | 25 | 114 | 159 | 63 | 73 | 242 | 10 | 209 | 344 | 174 | 44 | 47 | 108 | 0 | 15 | 0 | 0 |
| intermediate | 775 | 653 | 1125 | 697 | 428 | 502 | 313 | 381 | 446 | 88 | 71 | 345 | 570 | 192 | 251 | 853 | 47 | 610 | 1288 | 543 | 220 | 182 | 264 | 0 | 33 | 19 | 0 |
| advanced | 648 | 511 | 733 | 463 | 260 | 329 | 274 | 248 | 276 | 63 | 50 | 221 | 342 | 132 | 155 | 634 | 55 | 354 | 893 | 413 | 202 | 117 | 205 | 0 | 23 | 10 | 0 |

### spellingBee — words ≥4 letters of the level's band with a usable clue for the level (the level's disabled letters skipped)

| level | words ≥4 | with ≥1 usable clue among the level's definitions | share |
|---|---:|---:|---:|
| beginner | 4208 | 3783 | 89.9% |
| intermediate | 13.927 | 13.744 | 98.7% |
| advanced | 19.616 | 19.096 | 97.3% |

### spellingBee

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 3783 | 4–7–15 | 2563 | 100.0% | 0.0% | 0.0% | 0.0% |
| intermediate | 13.744 | 4–8–18 | 14.829 | 29.4% | 0.0% | 0.0% | 0.0% |
| advanced | 19.096 | 4–8–20 | 66.868 | 0.0% | 0.0% | 0.0% | 0.0% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 512 | 666 | 695 | 656 | 488 | 325 | 220 | 116 | 64 | 41 |
| intermediate | 0 | 1032 | 1503 | 2029 | 2215 | 2094 | 1829 | 1312 | 850 | 466 | 414 |
| advanced | 0 | 695 | 1339 | 2279 | 2777 | 3045 | 2893 | 2275 | 1590 | 1035 | 1168 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 260 | 191 | 400 | 218 | 189 | 192 | 95 | 122 | 139 | 36 | 31 | 141 | 176 | 61 | 86 | 303 | 14 | 253 | 424 | 210 | 45 | 53 | 134 | 0 | 10 | 0 | 0 |
| intermediate | 1109 | 775 | 1449 | 873 | 563 | 609 | 381 | 459 | 607 | 97 | 82 | 410 | 706 | 248 | 293 | 1080 | 57 | 760 | 1596 | 671 | 322 | 230 | 319 | 0 | 30 | 18 | 0 |
| advanced | 2152 | 1096 | 1762 | 1063 | 698 | 735 | 654 | 668 | 801 | 122 | 148 | 554 | 975 | 373 | 437 | 1556 | 111 | 782 | 1935 | 905 | 797 | 288 | 416 | 0 | 41 | 27 | 0 |

### crossWordPuzzle — definitions words of the level's band (accents stripped), 6 random letters per batch, 3 batches

- words whose clue senses are missing from the crossword definitions map: 0 (beginner 0, intermediate 0, advanced 0; senses revealing the accent-stripped key are dropped on purpose and not counted)
- words: 38.703; keys with non-letters: 0

| level | target words | trials | full layout | failed after 3 batches | median placed-word length | median placed-word freq rank | words ≥ 10 letters placed |
|---|---:|---:|---:|---:|---:|---:|---:|
| beginner | 4 | 150 | 150 | 0 | 7 | 2696 | 35 |
| intermediate | 6 | 150 | 150 | 0 | 7 | 14.919 | 122 |
| advanced | 8 | 150 | 150 | 0 | 8 | 69.515 | 269 |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pool (all levels, accents stripped) | 2 | 134 | 805 | 2451 | 3726 | 5178 | 5818 | 5764 | 5138 | 3872 | 2588 | 1585 | 1642 |
| placed, beginner (150 trials) | 0 | 0 | 47 | 2 | 153 | 79 | 155 | 48 | 81 | 2 | 28 | 0 | 5 |
| placed, intermediate (150 trials) | 0 | 0 | 31 | 41 | 126 | 89 | 201 | 110 | 180 | 32 | 54 | 9 | 27 |
| placed, advanced (150 trials) | 0 | 0 | 19 | 64 | 132 | 125 | 246 | 117 | 228 | 57 | 131 | 24 | 57 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pool (all levels, accents stripped) | 3696 | 2156 | 3770 | 2274 | 1546 | 1612 | 1202 | 1342 | 1605 | 286 | 286 | 1195 | 1973 | 746 | 896 | 3092 | 186 | 1888 | 4132 | 1899 | 1213 | 612 | 920 | 10 | 108 | 58 | 0 |
| placed, beginner (150 trials) | 48 | 35 | 56 | 53 | 25 | 20 | 19 | 35 | 20 | 7 | 4 | 28 | 19 | 6 | 12 | 65 | 5 | 33 | 39 | 26 | 8 | 13 | 22 | 0 | 2 | 0 | 0 |
| placed, intermediate (150 trials) | 108 | 80 | 82 | 64 | 31 | 29 | 33 | 37 | 28 | 8 | 6 | 34 | 32 | 14 | 17 | 59 | 6 | 45 | 84 | 40 | 27 | 13 | 17 | 2 | 3 | 1 | 0 |
| placed, advanced (150 trials) | 213 | 75 | 98 | 71 | 35 | 39 | 59 | 68 | 35 | 7 | 8 | 36 | 55 | 22 | 36 | 94 | 4 | 36 | 104 | 46 | 22 | 17 | 14 | 1 | 5 | 0 | 0 |

### wordBuilder — 4 random consonants + 2 random vowels; words to find: the level's cumulative dictionary (bands ≤ level), letters drawn again while fewer than 5 (at most 10 draws)

| level (1000 games) | words to find p10 / median / p90 | games still under 5 after 10 draws | draws per game, median | other valid words per game, median |
|---|---:|---:|---:|---:|
| beginner | 7 / 14 / 29 | 0 (0.0%) | 1 | 117 |
| intermediate | 28 / 51 / 92 | 0 (0.0%) | 1 | 70 |
| advanced | 60 / 123 / 273 | 0 (0.0%) | 1 | 0 |

- dictionary words never findable (letters outside the set, e.g. ü): 0

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 357.170 | 2–9–31 | 60.791 | 2.7% | 72.8% | 0.0% | 0.0% |
| to find, beginner (union over 1000 games) | 1413 | 2–4–11 | 1944 | 100.0% | 0.0% | 0.0% | 0.0% |
| to find, intermediate (union over 1000 games) | 5432 | 2–4–11 | 12.135 | 43.3% | 0.0% | 0.0% | 0.0% |
| to find, advanced (union over 1000 games) | 25.301 | 2–5–13 | 45.464 | 9.7% | 39.9% | 0.0% | 0.0% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 0 | 205 | 1907 | 7477 | 18.150 | 27.872 | 39.252 | 47.678 | 49.919 | 46.788 | 38.271 | 29.140 | 50.511 |
| to find, beginner (union over 1000 games) | 0 | 69 | 252 | 565 | 318 | 139 | 55 | 12 | 2 | 0 | 1 | 0 | 0 |
| to find, intermediate (union over 1000 games) | 0 | 191 | 1039 | 1908 | 1282 | 672 | 233 | 88 | 16 | 1 | 2 | 0 | 0 |
| to find, advanced (union over 1000 games) | 0 | 205 | 1897 | 6180 | 7575 | 5147 | 2500 | 1185 | 423 | 131 | 41 | 16 | 1 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 22.694 | 17.465 | 30.826 | 18.565 | 13.682 | 11.404 | 11.110 | 13.751 | 12.809 | 2775 | 3944 | 10.071 | 20.194 | 9718 | 11.464 | 34.589 | 1855 | 16.846 | 39.066 | 19.311 | 19.550 | 5584 | 6733 | 497 | 1220 | 1447 | 0 |
| to find, beginner (union over 1000 games) | 96 | 101 | 94 | 82 | 59 | 81 | 46 | 63 | 27 | 29 | 20 | 71 | 64 | 30 | 38 | 82 | 0 | 72 | 143 | 107 | 20 | 14 | 57 | 0 | 15 | 2 | 0 |
| to find, intermediate (union over 1000 games) | 371 | 421 | 329 | 328 | 209 | 265 | 211 | 242 | 114 | 106 | 127 | 260 | 330 | 141 | 140 | 308 | 17 | 299 | 547 | 283 | 54 | 91 | 149 | 6 | 58 | 26 | 0 |
| to find, advanced (union over 1000 games) | 1953 | 1953 | 1624 | 1367 | 977 | 907 | 1028 | 907 | 509 | 422 | 780 | 965 | 1037 | 771 | 706 | 1331 | 83 | 1509 | 2740 | 1713 | 426 | 368 | 668 | 30 | 329 | 198 | 0 |

