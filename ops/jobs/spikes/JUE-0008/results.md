# Words per level per game — summary

`eligible` = distinct words the game can show at that level after every filter in the code. `shown` = words played per session. `sessions until first repeat` = median over 300 simulated players of the session in which a word already seen comes back (uniform independent refills, as `DBService.getRandomWords` does). It ignores the code bugs that repeat earlier (see the report).

| game | locale | level | eligible | shown/session | sessions until first repeat | note |
|---|---|---|---:|---:|---:|---|
| spellTower | es | beginner | 2770 | 15 | 5 | today: single-option words included |
| spellTower | es | intermediate | 73.205 | 15 | 23 | today: single-option words included |
| spellTower | es | advanced | 681.180 | 15 | 69 | today: single-option words included |
| spellTower (≥2 opciones, tras job 3) | es | beginner | 2449 | 15 | 5 | only words with ≥1 distractor |
| spellTower (≥2 opciones, tras job 3) | es | intermediate | 72.113 | 15 | 24 | only words with ≥1 distractor |
| spellTower (≥2 opciones, tras job 3) | es | advanced | 646.682 | 15 | 64 | only words with ≥1 distractor |
| wordsRain | es | beginner | 2770 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordsRain | es | intermediate | 73.205 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordsRain | es | advanced | 681.180 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordFinder | es | beginner | 400 | 10 | 3 |  |
| wordFinder | es | intermediate | 9659 | 10 | 13 |  |
| wordFinder | es | advanced | 263.488 | 10 | 63 |  |
| accentFixer | es | beginner | 1223 | 10 | 5 |  |
| accentFixer | es | intermediate | 30.432 | 10 | 22 |  |
| accentFixer | es | advanced | 570.711 | 10 | 93 |  |
| syllableSplitter | es | beginner | 1294 | 10 | 5 |  |
| syllableSplitter | es | intermediate | 31.041 | 10 | 23 |  |
| syllableSplitter | es | advanced | 545.664 | 10 | 87 |  |
| letterMatcher | es | beginner | 401 | 10 | 3 |  |
| letterMatcher | es | intermediate | 14.406 | 10 | 15 |  |
| letterMatcher | es | advanced | 361.374 | 10 | 70 |  |
| dailyWord | es | beginner (always) | 2933 | 1 | 66 | level ignored; 1 word/day |
| definitionMaster | es | beginner | 8982 | 10 | 13 |  |
| definitionMaster | es | intermediate | 7846 | 10 | 11 |  |
| definitionMaster | es | advanced | 6603 | 10 | 10 |  |
| spellingBee | es | beginner | 8387 | 5 | 23 |  |
| spellingBee | es | intermediate | 8634 | 5 | 23 |  |
| spellingBee | es | advanced | 8649 | 5 | 24 |  |
| wordBuilder | es | all (level ignored) | 93 | — | — | median words findable per letter set |
| spellTower | en | beginner | 2644 | 15 | 5 | today: single-option words included |
| spellTower | en | intermediate | 30.982 | 15 | 14 | today: single-option words included |
| spellTower | en | advanced | 353.066 | 15 | 53 | today: single-option words included |
| spellTower (≥2 opciones, tras job 3) | en | beginner | 797 | 15 | 3 | only words with ≥1 distractor |
| spellTower (≥2 opciones, tras job 3) | en | intermediate | 12.253 | 15 | 9 | only words with ≥1 distractor |
| spellTower (≥2 opciones, tras job 3) | en | advanced | 145.249 | 15 | 32 | only words with ≥1 distractor |
| wordsRain | en | beginner | 2644 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordsRain | en | intermediate | 30.982 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordsRain | en | advanced | 353.066 | 150 | 1 | cycles the same 150 words for 1 h; single-option words included |
| wordFinder | en | beginner | 662 | 10 | 4 |  |
| wordFinder | en | intermediate | 5524 | 10 | 10 |  |
| wordFinder | en | advanced | 163.499 | 10 | 50 |  |
| letterMatcher | en | beginner | 293 | 10 | 3 |  |
| letterMatcher | en | intermediate | 3965 | 10 | 8 |  |
| letterMatcher | en | advanced | 141.440 | 10 | 44 |  |
| dailyWord | en | beginner (always) | 2873 | 1 | 64 | level ignored; 1 word/day |
| definitionMaster | en | beginner | 45.764 | 10 | 26 |  |
| definitionMaster | en | intermediate | 33.278 | 10 | 24 |  |
| definitionMaster | en | advanced | 24.299 | 10 | 20 |  |
| spellingBee | en | beginner | 41.408 | 5 | 51 |  |
| spellingBee | en | intermediate | 43.745 | 5 | 50 |  |
| spellingBee | en | advanced | 43.880 | 5 | 51 |  |
| wordBuilder | en | all (level ignored) | 124 | — | — | median words findable per letter set |

# ES

## Level lists (public/words)

| level | entries | unique | duplicates | also in beginner | also in intermediate | also in advanced | not lowercase letters only | length ≤ 2 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 2933 | 2933 | 0 | — | 39 | 49 | 0 | 55 |
| intermediate | 73.343 | 73.343 | 0 | 39 | — | 66.821 | 0 | 38 |
| advanced | 682.203 | 682.203 | 0 | 49 | 66.821 | — | 0 | 91 |


## Blocklisted words still present in the level lists

- beginner: 0
- intermediate: 0
- advanced: 0

## Difficulty profile of each level (raw list, before game filters)

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 2933 | 1–6–15 | 1498 | 98.2% | 1.8% | 15.8% | 1.4% | 5.2% |
| intermediate | 73.343 | 2–9–25 | 6423 | 8.7% | 91.3% | 19.1% | 2.9% | 10.1% |
| advanced | 682.203 | 2–10–37 | 79.250 | 0.0% | 86.6% | 35.7% | 2.2% | 22.5% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 6 | 49 | 108 | 292 | 526 | 505 | 501 | 365 | 241 | 158 | 87 | 36 | 59 |
| intermediate | 0 | 38 | 100 | 692 | 2743 | 6224 | 9896 | 12.238 | 12.431 | 10.379 | 7538 | 4759 | 6305 |
| advanced | 0 | 91 | 932 | 4482 | 13.877 | 30.404 | 54.215 | 79.795 | 99.074 | 107.073 | 98.202 | 77.569 | 116.489 |

## Games

### spellTower + wordsRain — distractor generation (`processWord` → `processWordWithAccent`)

| level | in length window (≥4) | 1 option (no distractor) | 2 options | 3 options | eligible (≥2 options) |
|---|---:|---:|---:|---:|---:|
| beginner | 2770 | 321 (11.6%) | 1500 | 949 | 2449 |
| intermediate | 73.205 | 1092 (1.5%) | 34.585 | 37.528 | 72.113 |
| advanced | 681.180 | 34.498 (5.1%) | 339.624 | 307.058 | 646.682 |

### spellTower

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 2770 | 4–7–15 | 1553 | 98.1% | 1.9% | 16.1% | 1.5% | 5.1% |
| intermediate | 73.205 | 4–9–25 | 6429 | 8.5% | 91.5% | 19.1% | 2.9% | 10.1% |
| advanced | 681.180 | 4–10–37 | 79.828 | 0.0% | 86.7% | 35.7% | 2.2% | 22.5% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 292 | 526 | 505 | 501 | 365 | 241 | 158 | 87 | 36 | 59 |
| intermediate | 0 | 692 | 2743 | 6224 | 9896 | 12.238 | 12.431 | 10.379 | 7538 | 4759 | 6305 |
| advanced | 0 | 4482 | 13.877 | 30.404 | 54.215 | 79.795 | 99.074 | 107.073 | 98.202 | 77.569 | 116.489 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 209 | 60 | 354 | 187 | 227 | 91 | 53 | 85 | 104 | 34 | 1 | 97 | 172 | 70 | 0 | 60 | 349 | 29 | 122 | 166 | 137 | 26 | 103 | 5 | 0 | 2 | 4 | 23 |
| intermediate | 9826 | 3091 | 10.343 | 4962 | 6092 | 2314 | 2471 | 1867 | 2126 | 801 | 72 | 1964 | 4262 | 1082 | 88 | 1111 | 5985 | 473 | 3385 | 3770 | 3967 | 386 | 1582 | 24 | 53 | 204 | 717 | 187 |
| advanced | 102.803 | 18.784 | 70.688 | 86.823 | 97.098 | 16.051 | 14.312 | 12.287 | 20.492 | 5906 | 530 | 13.475 | 30.748 | 5934 | 392 | 8125 | 45.046 | 2250 | 49.559 | 29.860 | 29.613 | 2512 | 11.316 | 153 | 217 | 981 | 4823 | 402 |

### wordFinder — game window vs prefetched pool (WORD_GROUP_FETCH_CONFIG 4–9)

| level | game window | eligible by game window | eligible by prefetch window (first ≥60 words after a level change) | of those, outside the game window |
|---|---|---:|---:|---:|
| beginner | 3–4 | 400 | 2430 | 2138 (88.0%) |
| intermediate | 4–6 | 9659 | 44.224 | 34.565 (78.2%) |
| advanced | 6–9 | 263.488 | 281.847 | 18.359 (6.5%) |

### wordFinder

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 400 | 3–4–4 | 866 | 99.3% | 0.8% | 13.0% | 2.0% | 9.3% |
| intermediate | 9659 | 4–6–6 | 6093 | 20.6% | 79.4% | 21.7% | 3.7% | 8.9% |
| advanced | 263.488 | 6–8–9 | 76.296 | 0.0% | 80.7% | 31.0% | 2.7% | 18.4% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 108 | 292 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 692 | 2743 | 6224 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 30.404 | 54.215 | 79.795 | 99.074 | 0 | 0 | 0 | 0 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 31 | 11 | 36 | 38 | 17 | 8 | 9 | 17 | 7 | 5 | 0 | 17 | 26 | 5 | 0 | 12 | 43 | 2 | 22 | 32 | 23 | 8 | 23 | 1 | 0 | 2 | 1 | 4 |
| intermediate | 1040 | 589 | 1185 | 281 | 284 | 411 | 399 | 289 | 120 | 251 | 16 | 435 | 582 | 202 | 56 | 229 | 774 | 64 | 540 | 480 | 645 | 106 | 273 | 5 | 8 | 93 | 153 | 149 |
| advanced | 44.951 | 9623 | 27.151 | 17.442 | 29.960 | 7915 | 7227 | 5739 | 6192 | 3218 | 294 | 7318 | 13.854 | 2868 | 196 | 4466 | 18.141 | 970 | 20.674 | 11.776 | 13.091 | 1325 | 5622 | 82 | 66 | 586 | 2512 | 229 |

### accentFixer — `buildChallenge` eligibility

| level | in window | eligible | with accent | without accent | accented share | prefetch pool (≥4) words outside window |
|---|---:|---:|---:|---:|---:|---:|
| beginner | 1323 | 1223 | 107 | 1116 | 8.7% | 52.2% |
| intermediate | 31.101 | 30.432 | 5149 | 25.283 | 16.9% | 57.5% |
| advanced | 662.821 | 570.711 | 145.147 | 425.564 | 25.4% | 2.7% |

### accentFixer

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 1223 | 4–5–6 | 1279 | 99.0% | 1.0% | 8.7% | 1.8% | 5.6% |
| intermediate | 30.432 | 5–7–8 | 6312 | 11.7% | 88.3% | 16.9% | 3.6% | 9.7% |
| advanced | 570.711 | 6–10–37 | 80.161 | 0.0% | 86.4% | 25.4% | 2.2% | 23.5% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 252 | 496 | 475 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 0 | 2584 | 6019 | 9717 | 12.112 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 24.104 | 44.214 | 66.635 | 84.623 | 92.742 | 85.958 | 68.419 | 104.016 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 93 | 42 | 134 | 80 | 56 | 47 | 32 | 48 | 17 | 23 | 0 | 59 | 97 | 33 | 0 | 23 | 132 | 14 | 44 | 90 | 67 | 12 | 66 | 1 | 0 | 0 | 2 | 11 |
| intermediate | 3926 | 1652 | 4250 | 1190 | 1763 | 1120 | 1236 | 793 | 499 | 543 | 32 | 1096 | 1891 | 511 | 63 | 561 | 2430 | 168 | 1643 | 1485 | 1877 | 202 | 762 | 9 | 25 | 158 | 407 | 140 |
| advanced | 85.413 | 15.531 | 59.975 | 72.943 | 81.574 | 13.330 | 11.892 | 10.223 | 17.794 | 4671 | 385 | 10.954 | 25.748 | 4841 | 249 | 6652 | 38.222 | 1913 | 41.903 | 25.380 | 24.611 | 2004 | 9373 | 105 | 179 | 711 | 3936 | 199 |

### syllableSplitter — `isEligible`

| level | window | in window | eligible | share of prefetch pool (≥4) that passes `isEligible` with the level window |
|---|---|---:|---:|---:|
| beginner | 4–6 | 1323 | 1294 | 46.7% |
| intermediate | 5–8 | 31.101 | 31.041 | 42.4% |
| advanced | 6–12 | 546.332 | 545.664 | 80.1% |

| level | 2 syll. | 3 | 4 | 5 | 6+ |
|---|---:|---:|---:|---:|---:|
| beginner | 1028 | 264 | 2 | 0 | 0 |
| intermediate | 5060 | 18.399 | 7461 | 121 | 0 |
| advanced | 14.881 | 129.603 | 236.989 | 145.082 | 19.109 |

### syllableSplitter

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 1294 | 4–5–6 | 1290 | 99.0% | 1.0% | 14.8% | 1.7% | 6.4% |
| intermediate | 31.041 | 5–7–8 | 6311 | 12.1% | 87.9% | 18.7% | 3.5% | 9.8% |
| advanced | 545.664 | 6–10–12 | 79.904 | 0.0% | 86.0% | 33.2% | 2.3% | 21.6% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 265 | 524 | 505 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 0 | 2715 | 6217 | 9886 | 12.223 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 30.289 | 54.118 | 79.706 | 98.966 | 106.943 | 98.127 | 77.515 | 0 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 97 | 41 | 140 | 81 | 63 | 49 | 36 | 52 | 19 | 24 | 0 | 66 | 102 | 34 | 0 | 24 | 137 | 15 | 45 | 96 | 71 | 12 | 69 | 1 | 0 | 1 | 2 | 17 |
| intermediate | 3965 | 1670 | 4357 | 1211 | 1793 | 1143 | 1261 | 803 | 511 | 549 | 33 | 1123 | 1924 | 520 | 64 | 575 | 2489 | 176 | 1676 | 1510 | 1914 | 204 | 783 | 10 | 27 | 158 | 416 | 176 |
| advanced | 88.739 | 16.167 | 55.960 | 56.830 | 77.129 | 13.732 | 12.300 | 10.164 | 15.152 | 5065 | 365 | 11.483 | 25.536 | 4791 | 289 | 7032 | 36.554 | 1847 | 41.829 | 23.305 | 24.373 | 2026 | 9582 | 95 | 143 | 751 | 4187 | 238 |

### letterMatcher — `buildLetterChallenge` eligibility (es)

| level | in window | eligible | share | prefetch pool (≥4) words outside window |
|---|---:|---:|---:|---:|
| beginner | 1323 | 401 | 30.3% | 52.2% |
| intermediate | 31.793 | 14.406 | 45.3% | 56.6% |
| advanced | 662.821 | 361.374 | 54.5% | 2.7% |

### letterMatcher

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 401 | 4–5–6 | 1344 | 98.8% | 1.2% | 15.2% | 0.2% | 4.5% |
| intermediate | 14.406 | 4–7–8 | 6369 | 11.0% | 89.0% | 17.4% | 2.5% | 9.3% |
| advanced | 361.374 | 6–10–37 | 83.041 | 0.0% | 88.9% | 34.4% | 1.2% | 21.9% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 59 | 163 | 179 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 185 | 983 | 2504 | 4671 | 6063 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 11.788 | 23.673 | 37.959 | 50.351 | 57.537 | 56.226 | 46.551 | 77.289 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 31 | 40 | 34 | 24 | 19 | 6 | 11 | 39 | 4 | 7 | 0 | 29 | 11 | 15 | 0 | 9 | 14 | 2 | 7 | 23 | 8 | 0 | 61 | 1 | 0 | 2 | 1 | 3 |
| intermediate | 1880 | 1664 | 2217 | 427 | 612 | 311 | 601 | 754 | 132 | 296 | 16 | 457 | 602 | 223 | 17 | 244 | 699 | 34 | 666 | 534 | 595 | 78 | 751 | 4 | 2 | 166 | 378 | 46 |
| advanced | 57.908 | 17.498 | 39.705 | 44.130 | 50.799 | 6385 | 7795 | 11.248 | 9895 | 3015 | 139 | 6304 | 12.622 | 2811 | 91 | 4158 | 18.856 | 896 | 23.037 | 16.228 | 11.164 | 985 | 10.466 | 56 | 34 | 744 | 4336 | 69 |

### Daily word (`loadDailyWordForLocale`: `getRandomWords(1)` from beginner, no length filter)

- beginner words: 2933; shorter than 4 letters (WORDS_DAILY's minLength, which the daily word never reads): 163 (5.6%) — e.g. `a`, `acá`, `ah`, `ahí`, `al`, `ama`, `amo`, `ana`, `año`, `as`, `así`, `aun`
- beginner words with an entry in public/definitions/es: 2677 (91.3%)

## Definitions data (public/definitions)

| metric | value |
|---|---:|
| words with an entry | 8982 |
| … not in any level list | 1 (0.0%) |
| … with no definitions | 0 |
| `level` field | (none): 8419, beginner: 315, intermediate: 5, advanced: 243 |
| definitions | 60.966 |
| … empty text | 0 |
| … HTML/entity junk | 0 |
| … under 10 letters after `formatDefinition` (main files) | 1193 (2.0%) |
| … ≥10 letters raw but <10 after `formatDefinition` (main files) | 0 (0.0%) |
| … raw text contains the word | 7568 (12.4%) |
| … formatted text (what definitionMaster shows) contains the word | 2854 (4.7%) |
| … ES entry with an English part-of-speech label | 0 (0.0%) |

Per letter (words with an entry):

| a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1034 | 195 | 1185 | 598 | 717 | 277 | 190 | 205 | 424 | 78 | 5 | 290 | 514 | 175 | 227 | 921 | 66 | 488 | 584 | 396 | 77 | 283 | 10 | 0 | 19 | 24 |

- Short-after-format samples: `acceso: "coito." → "Coito"`; `acción: "acta." → "Acta"`; `aceptable: "aprobado." → "Aprobado"`; `acerca: "cerca 2." → "Cerca 2"`; `ácido: "LSD." → "LSD"`; `ácidos: "LSD." → "LSD"`; `activa: "voz activa." → "Voz activa"`; `activo: "voz activa." → "Voz activa"`
- Shown definition contains the word: `abanico: "Cosa en forma de abanico desplegado"`; `abanico: "En algunas armaduras antiguas, parte lateral del codal o de la rodillera, en for"`; `abanico: "Señal ferroviaria en forma de abanico para indicar al maquinista dónde se bifurc"`; `abrir: "Hacer. Abrir un agujero, un ojal, una ranura, un camino, un canal"`; `abstracto: "Dicho de una obra de arte o de un artista: Que sigue el arte abstracto"`; `abundan: "Dotar en abundancia"`

### definitionMaster — words per letter with enough definitions (`minDefs` 1/2/3, max 10 per letter session)

| level | total eligible | letters with < 5 words (fewer than 5 options) | letters with < 10 words (short quiz) | sessions per letter before repeat (eligible/10) min–median |
|---|---:|---|---|---|
| beginner | 8982 | — | k | 0.5–27.7 |
| intermediate | 7846 | k w | k w | 0.1–24.2 |
| advanced | 6603 | k w | k w | 1.0–21.6 |

- Words whose first formatted definition repeats another word's in the same letter file (first-sense duplicates in the data, before collapse/dedupe): 3473 — e.g. `abandonada / abandonado: "descuidado, desidioso"`; `abandona / abandonar: "dejar solo algo o a alguien alejándose de ello o d"`; `abierta / abierto: "dicho comúnmente del campo: desembarazado, llano, "`; `abre / abren: "descubrir o hacer patente lo que está cerrado u oc"`; `abre / abría: "descubrir o hacer patente lo que está cerrado u oc"`; `abre / abriendo: "descubrir o hacer patente lo que está cerrado u oc"`
- questions with two identical options: 0 (of 6010 checked, real option builder over the collapsed letter set, ≤100 per letter × level; compared by the shown text with punctuation and whitespace normalised, not by the builder's own key)
- The level does not pick the words, only how many definitions they need: beginner: 30.0% are beginner-list words; intermediate: 31.5% are beginner-list words; advanced: 33.8% are beginner-list words.

### definitionMaster

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 8982 | 1–7–19 | 5487 | 77.5% | 0.6% | 17.2% | 1.3% | 5.6% |
| intermediate | 7846 | 1–7–17 | 5240 | 79.6% | 0.3% | 17.2% | 1.4% | 5.7% |
| advanced | 6603 | 1–7–17 | 4926 | 81.1% | 0.2% | 16.9% | 1.5% | 5.8% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 6 | 49 | 147 | 544 | 1073 | 1282 | 1493 | 1438 | 1053 | 784 | 484 | 298 | 331 |
| intermediate | 6 | 33 | 117 | 483 | 990 | 1190 | 1367 | 1289 | 899 | 660 | 382 | 225 | 205 |
| advanced | 5 | 27 | 102 | 430 | 893 | 1064 | 1196 | 1077 | 739 | 507 | 276 | 157 | 130 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 1012 | 195 | 1185 | 598 | 710 | 277 | 190 | 205 | 421 | 78 | 5 | 290 | 514 | 173 | 2 | 226 | 921 | 66 | 488 | 584 | 396 | 71 | 283 | 10 | 0 | 19 | 24 | 39 |
| intermediate | 866 | 168 | 1048 | 526 | 600 | 242 | 170 | 190 | 345 | 60 | 3 | 248 | 435 | 155 | 1 | 201 | 822 | 60 | 435 | 519 | 363 | 65 | 258 | 1 | 0 | 12 | 18 | 35 |
| advanced | 706 | 136 | 914 | 447 | 489 | 199 | 139 | 171 | 261 | 54 | 0 | 216 | 364 | 124 | 1 | 173 | 691 | 56 | 381 | 433 | 318 | 48 | 223 | 0 | 0 | 10 | 15 | 34 |

### spellingBee — words ≥4 letters with a usable clue for the level

| level | words ≥4 | with ≥1 usable clue among the level's definitions | share |
|---|---:|---:|---:|
| beginner | 8780 | 8387 | 95.5% |
| intermediate | 8780 | 8634 | 98.3% |
| advanced | 8780 | 8649 | 98.5% |

### spellingBee

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ | with hiatus |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| beginner | 8387 | 4–8–19 | 5613 | 77.3% | 0.5% | 17.5% | 1.3% | 5.5% |
| intermediate | 8634 | 4–8–19 | 5578 | 77.4% | 0.5% | 17.4% | 1.3% | 5.5% |
| advanced | 8649 | 4–8–19 | 5573 | 77.4% | 0.5% | 17.4% | 1.3% | 5.5% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 494 | 995 | 1212 | 1433 | 1371 | 1018 | 765 | 473 | 295 | 331 |
| intermediate | 0 | 521 | 1040 | 1256 | 1473 | 1420 | 1035 | 779 | 482 | 297 | 331 |
| advanced | 0 | 524 | 1044 | 1258 | 1477 | 1422 | 1035 | 779 | 482 | 297 | 331 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 956 | 179 | 1128 | 550 | 667 | 263 | 174 | 194 | 396 | 72 | 4 | 262 | 477 | 162 | 1 | 207 | 881 | 57 | 463 | 545 | 369 | 58 | 244 | 6 | 0 | 14 | 22 | 36 |
| intermediate | 981 | 187 | 1164 | 575 | 685 | 268 | 180 | 196 | 406 | 73 | 4 | 268 | 491 | 166 | 1 | 212 | 899 | 62 | 473 | 560 | 379 | 61 | 263 | 6 | 0 | 15 | 22 | 37 |
| advanced | 983 | 188 | 1164 | 575 | 685 | 268 | 180 | 197 | 407 | 73 | 4 | 271 | 491 | 167 | 1 | 212 | 900 | 62 | 474 | 561 | 381 | 61 | 264 | 6 | 0 | 15 | 22 | 37 |

### crossWordPuzzle — definitions words (accents stripped), 6 random letters per batch, 3 batches

- words whose clue senses are missing from the crossword definitions map: 0 (beginner 0, intermediate 0, advanced 0; senses revealing the accent-stripped key are dropped on purpose and not counted)
- words: 8982; keys with non-letters: 0

| level | target words | trials | full layout | failed after 3 batches | median placed-word length | words ≥ 10 letters placed |
|---|---:|---:|---:|---:|---:|---:|
| beginner | 4 | 150 | 150 | 0 | 7 | 80 |
| intermediate | 6 | 150 | 150 | 0 | 7 | 117 |
| advanced | 8 | 150 | 150 | 0 | 7 | 153 |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pool (all levels, accents stripped) | 6 | 43 | 141 | 529 | 1053 | 1267 | 1474 | 1425 | 1052 | 781 | 484 | 298 | 331 |
| placed, beginner (150 trials) | 0 | 0 | 9 | 7 | 96 | 43 | 165 | 59 | 141 | 13 | 43 | 5 | 19 |
| placed, intermediate (150 trials) | 0 | 0 | 28 | 28 | 144 | 97 | 231 | 99 | 156 | 28 | 55 | 13 | 21 |
| placed, advanced (150 trials) | 0 | 0 | 69 | 105 | 200 | 123 | 293 | 89 | 168 | 22 | 75 | 15 | 41 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pool (all levels, accents stripped) | 1018 | 194 | 1174 | 594 | 710 | 276 | 186 | 203 | 420 | 78 | 5 | 283 | 508 | 173 | 2 | 227 | 908 | 63 | 487 | 578 | 389 | 76 | 280 | 10 | 0 | 18 | 24 | 0 |
| placed, beginner (150 trials) | 87 | 9 | 64 | 47 | 39 | 22 | 23 | 13 | 16 | 5 | 0 | 22 | 31 | 12 | 0 | 17 | 57 | 13 | 38 | 27 | 32 | 7 | 18 | 1 | 0 | 0 | 0 | 0 |
| placed, intermediate (150 trials) | 159 | 35 | 91 | 95 | 39 | 27 | 23 | 23 | 27 | 10 | 0 | 15 | 36 | 21 | 0 | 27 | 79 | 5 | 38 | 69 | 47 | 8 | 20 | 2 | 0 | 0 | 4 | 0 |
| placed, advanced (150 trials) | 154 | 45 | 113 | 102 | 81 | 54 | 46 | 44 | 36 | 7 | 0 | 39 | 47 | 15 | 0 | 24 | 90 | 12 | 75 | 101 | 55 | 10 | 39 | 4 | 0 | 3 | 4 | 0 |

### wordBuilder — 4 random consonants + 2 random vowels, words from all three levels

| metric (1000 random letter sets) | value |
|---|---:|
| findable words p10 / median / p90 | 36 / 93 / 324 |
| … of which beginner-list words, median | 7 |
| sets with 0 findable words | 0 (0.0%) |
| sets with 0 beginner-list words | 31 (3.1%) |
| dictionary words never findable (letters outside the set, e.g. ü) | 991 |

- The level is not used by wordBuilder (same letters rule and same dictionary on every level).

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 0 | 177 | 1122 | 5112 | 15.091 | 31.793 | 55.720 | 81.121 | 99.962 | 107.668 | 98.534 | 77.707 | 116.605 |
| found in 1000 letter sets (union) | 0 | 177 | 1117 | 4397 | 6679 | 7070 | 5593 | 3605 | 1825 | 791 | 213 | 53 | 9 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | ñ | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 103.432 | 19.076 | 71.939 | 87.491 | 97.730 | 16.388 | 14.472 | 12.558 | 20.916 | 6038 | 554 | 13.730 | 31.265 | 6158 | 405 | 8405 | 46.042 | 2334 | 50.088 | 30.461 | 30.099 | 2645 | 11.692 | 171 | 219 | 995 | 4843 | 466 |
| found in 1000 letter sets (union) | 6603 | 1746 | 3006 | 1436 | 2209 | 848 | 861 | 695 | 400 | 607 | 132 | 1007 | 1311 | 556 | 90 | 585 | 2030 | 24 | 2368 | 1374 | 1969 | 248 | 673 | 46 | 16 | 189 | 348 | 152 |

# EN

## Level lists (public/words)

| level | entries | unique | duplicates | also in beginner | also in intermediate | also in advanced | not lowercase letters only | length ≤ 2 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 2873 | 2873 | 0 | — | 2 | 2 | 0 | 50 |
| intermediate | 31.293 | 31.293 | 0 | 2 | — | 24.574 | 0 | 67 |
| advanced | 354.643 | 354.643 | 0 | 2 | 24.574 | — | 0 | 90 |


## Blocklisted words still present in the level lists

- beginner: 0
- intermediate: 0
- advanced: 0

## Difficulty profile of each level (raw list, before game filters)

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 2873 | 1–6–15 | 1519 | 99.9% | 0.1% | 0.0% | 0.0% |
| intermediate | 31.293 | 2–9–29 | 6470 | 21.5% | 78.5% | 0.0% | 0.0% |
| advanced | 354.643 | 2–9–31 | 69.554 | 0.0% | 75.3% | 0.0% | 0.0% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 2 | 48 | 179 | 483 | 539 | 491 | 459 | 309 | 174 | 109 | 41 | 18 | 21 |
| intermediate | 0 | 67 | 244 | 789 | 1766 | 2969 | 3784 | 4426 | 4642 | 4043 | 3266 | 2174 | 3123 |
| advanced | 0 | 90 | 1487 | 6447 | 16.938 | 26.875 | 38.665 | 47.704 | 50.255 | 47.235 | 38.689 | 29.416 | 50.842 |

## Games

### spellTower + wordsRain — distractor generation (`processWord` → `processWordWithAccent`)

| level | in length window (≥4) | 1 option (no distractor) | 2 options | 3 options | eligible (≥2 options) |
|---|---:|---:|---:|---:|---:|
| beginner | 2644 | 1847 (69.9%) | 673 | 124 | 797 |
| intermediate | 30.982 | 18.729 (60.5%) | 9877 | 2376 | 12.253 |
| advanced | 353.066 | 207.817 (58.9%) | 115.019 | 30.230 | 145.249 |

### spellTower

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 2644 | 4–6–15 | 1568 | 99.9% | 0.1% | 0.0% | 0.0% |
| intermediate | 30.982 | 4–9–29 | 6475 | 20.7% | 79.3% | 0.0% | 0.0% |
| advanced | 353.066 | 4–9–31 | 70.608 | 0.0% | 75.6% | 0.0% | 0.0% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 483 | 539 | 491 | 459 | 309 | 174 | 109 | 41 | 18 | 21 |
| intermediate | 0 | 789 | 1766 | 2969 | 3784 | 4426 | 4642 | 4043 | 3266 | 2174 | 3123 |
| advanced | 0 | 6447 | 16.938 | 26.875 | 38.665 | 47.704 | 50.255 | 47.235 | 38.689 | 29.416 | 50.842 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 187 | 126 | 258 | 143 | 129 | 148 | 68 | 88 | 82 | 28 | 24 | 111 | 137 | 49 | 60 | 201 | 11 | 145 | 307 | 155 | 33 | 28 | 110 | 0 | 14 | 2 | 0 |
| intermediate | 2852 | 1610 | 3214 | 1704 | 1250 | 998 | 916 | 1109 | 1255 | 259 | 239 | 1078 | 1714 | 784 | 758 | 2650 | 161 | 1261 | 3058 | 1601 | 1262 | 570 | 461 | 63 | 54 | 101 | 0 |
| advanced | 23.543 | 17.230 | 30.377 | 18.245 | 13.407 | 11.149 | 10.967 | 13.571 | 12.573 | 2665 | 3853 | 9824 | 19.992 | 9593 | 11.313 | 34.261 | 1834 | 16.375 | 38.529 | 18.987 | 19.739 | 5500 | 6471 | 502 | 1136 | 1430 | 0 |

### wordFinder — game window vs prefetched pool (WORD_GROUP_FETCH_CONFIG 4–9)

| level | game window | eligible by game window | eligible by prefetch window (first ≥60 words after a level change) | of those, outside the game window |
|---|---|---:|---:|---:|
| beginner | 3–4 | 662 | 2455 | 1972 (80.3%) |
| intermediate | 4–6 | 5524 | 18.376 | 12.852 (69.9%) |
| advanced | 6–9 | 163.499 | 186.884 | 23.385 (12.5%) |

### wordFinder

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 662 | 3–4–4 | 934 | 100.0% | 0.0% | 0.0% | 0.0% |
| intermediate | 5524 | 4–6–6 | 6338 | 47.4% | 52.6% | 0.0% | 0.0% |
| advanced | 163.499 | 6–8–9 | 66.340 | 0.0% | 70.4% | 0.0% | 0.0% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 179 | 483 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 789 | 1766 | 2969 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 26.875 | 38.665 | 47.704 | 50.255 | 0 | 0 | 0 | 0 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 29 | 46 | 33 | 31 | 14 | 50 | 27 | 40 | 10 | 15 | 13 | 44 | 38 | 18 | 15 | 32 | 1 | 30 | 65 | 46 | 7 | 6 | 42 | 0 | 8 | 2 | 0 |
| intermediate | 454 | 386 | 423 | 314 | 192 | 244 | 208 | 184 | 125 | 102 | 93 | 252 | 307 | 156 | 136 | 376 | 24 | 283 | 554 | 308 | 82 | 149 | 118 | 5 | 24 | 25 | 0 |
| advanced | 10.535 | 10.224 | 13.878 | 8114 | 5915 | 6336 | 6062 | 5834 | 3921 | 1673 | 2294 | 5412 | 9127 | 3516 | 4979 | 12.957 | 877 | 8192 | 18.817 | 9395 | 6938 | 2770 | 4073 | 207 | 646 | 807 | 0 |

### letterMatcher — `buildLetterChallenge` eligibility (en)

| level | in window | eligible | share | prefetch pool (≥4) words outside window |
|---|---:|---:|---:|---:|
| beginner | 1513 | 293 | 19.4% | 42.8% |
| intermediate | 13.734 | 3965 | 28.9% | 55.7% |
| advanced | 329.681 | 141.440 | 42.9% | 6.6% |

### letterMatcher

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 293 | 4–5–6 | 1442 | 100.0% | 0.0% | 0.0% | 0.0% |
| intermediate | 3965 | 4–7–8 | 6438 | 34.1% | 65.9% | 0.0% | 0.0% |
| advanced | 141.440 | 6–10–31 | 71.842 | 0.0% | 78.4% | 0.0% | 0.0% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 52 | 102 | 139 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| intermediate | 0 | 72 | 326 | 751 | 1197 | 1619 | 0 | 0 | 0 | 0 | 0 |
| advanced | 0 | 0 | 0 | 7088 | 13.385 | 18.528 | 20.935 | 20.980 | 18.297 | 14.563 | 27.664 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 25 | 25 | 19 | 15 | 19 | 18 | 9 | 13 | 6 | 1 | 4 | 15 | 15 | 6 | 4 | 11 | 6 | 7 | 36 | 18 | 4 | 5 | 11 | 0 | 1 | 0 | 0 |
| intermediate | 346 | 315 | 315 | 203 | 139 | 158 | 143 | 126 | 82 | 60 | 58 | 133 | 203 | 95 | 78 | 294 | 60 | 194 | 446 | 224 | 79 | 86 | 95 | 4 | 9 | 20 | 0 |
| advanced | 8619 | 7146 | 11.627 | 6982 | 4839 | 4599 | 4383 | 4895 | 5775 | 1020 | 1204 | 3358 | 6861 | 3810 | 4611 | 14.322 | 1664 | 6778 | 16.342 | 6851 | 9944 | 1823 | 2887 | 182 | 351 | 567 | 0 |

### Daily word (`loadDailyWordForLocale`: `getRandomWords(1)` from beginner, no length filter)

- beginner words: 2873; shorter than 4 letters (WORDS_DAILY's minLength, which the daily word never reads): 229 (8.0%) — e.g. `a`, `act`, `ad`, `add`, `age`, `ago`, `ah`, `aid`, `aim`, `air`, `al`, `all`
- beginner words with an entry in public/definitions/en: 2745 (95.5%)

## Definitions data (public/definitions)

| metric | value |
|---|---:|
| words with an entry | 45.764 |
| … not in any level list | 10 (0.0%) |
| … with no definitions | 0 |
| `level` field | (none): 1513, beginner: 2653, intermediate: 10.827, advanced: 30.771 |
| definitions | 206.338 |
| … empty text | 0 |
| … HTML/entity junk | 0 |
| … under 10 letters after `formatDefinition` (main files) | 6368 (3.1%) |
| … ≥10 letters raw but <10 after `formatDefinition` (main files) | 0 (0.0%) |
| … raw text contains the word | 20.118 (9.8%) |
| … formatted text (what definitionMaster shows) contains the word | 19.453 (9.4%) |

Per letter (words with an entry):

| a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 5356 | 2483 | 4349 | 2584 | 1794 | 1838 | 1394 | 1548 | 1805 | 334 | 342 | 1361 | 2322 | 882 | 1067 | 3584 | 217 | 2080 | 4730 | 2178 | 1590 | 713 | 993 | 20 | 118 | 82 |

- Short-after-format samples: `a: "Of." → "Of"`; `a: "All." → "All"`; `absent: "Leave." → "Leave"`; `abuse: "Disuse." → "Disuse"`; `accent: "Utterance." → "Utterance"`; `acre: "A field." → "A field"`; `acute: "Urgent." → "Urgent"`; `adequate: "To equal." → "To equal"`
- Shown definition contains the word: `a: "The name of the Latin script letter A/a"`; `a: "(crosswords) across"`; `a: "To do with position or direction; In, on, at, by, towards, onto"`; `a: "To do with separation; In, into"`; `a: "To do with time; Each, per, in, on, by"`; `a: "To do with role or capacity; In"`

### definitionMaster — words per letter with enough definitions (`minDefs` 1/2/3, max 10 per letter session)

| level | total eligible | letters with < 5 words (fewer than 5 options) | letters with < 10 words (short quiz) | sessions per letter before repeat (eligible/10) min–median |
|---|---:|---|---|---|
| beginner | 45.764 | — | — | 11.8–180.5 |
| intermediate | 33.278 | — | — | 9.8–133.2 |
| advanced | 24.299 | — | — | 7.4–93.4 |

- Words whose first formatted definition repeats another word's in the same letter file (first-sense duplicates in the data, before collapse/dedupe): 7064 — e.g. `accept / accepted: "to receive, especially with a consent, with favour"`; `account / accounts: "a registry of pecuniary transactions; a written or"`; `action / actions: "something done so as to accomplish a purpose"`; `activities / activity: "the state or quality of being active; activeness"`; `act / acts: "something done, a deed"`; `added / adding: "to join or unite (e.g. one thing to another, or as"`
- questions with two identical options: 0 (of 6247 checked, real option builder over the collapsed letter set, ≤100 per letter × level; compared by the shown text with punctuation and whitespace normalised, not by the builder's own key)
- The level does not pick the words, only how many definitions they need: beginner: 6.0% are beginner-list words; intermediate: 8.1% are beginner-list words; advanced: 10.6% are beginner-list words.

### definitionMaster

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 45.764 | 1–8–29 | 31.168 | 19.2% | 15.4% | 0.0% | 0.0% |
| intermediate | 33.278 | 1–8–20 | 24.295 | 25.1% | 9.5% | 0.0% | 0.0% |
| advanced | 24.299 | 1–7–18 | 18.749 | 31.8% | 5.7% | 0.0% | 0.0% |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 2 | 134 | 806 | 2510 | 3976 | 5763 | 6773 | 7004 | 6397 | 4906 | 3348 | 2044 | 2101 |
| intermediate | 2 | 102 | 714 | 2236 | 3396 | 4723 | 5293 | 5021 | 4453 | 3167 | 2039 | 1122 | 1010 |
| advanced | 2 | 81 | 635 | 1998 | 2904 | 3859 | 4058 | 3594 | 2944 | 1956 | 1206 | 602 | 460 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 5356 | 2483 | 4349 | 2584 | 1794 | 1838 | 1394 | 1548 | 1805 | 334 | 342 | 1361 | 2322 | 882 | 1067 | 3584 | 217 | 2080 | 4730 | 2178 | 1590 | 713 | 993 | 20 | 118 | 82 | 0 |
| intermediate | 3468 | 1921 | 3248 | 2005 | 1332 | 1434 | 981 | 1094 | 1266 | 255 | 218 | 1005 | 1631 | 577 | 733 | 2635 | 178 | 1673 | 3670 | 1650 | 835 | 521 | 793 | 10 | 98 | 47 | 0 |
| advanced | 2303 | 1457 | 2441 | 1531 | 934 | 1111 | 736 | 801 | 868 | 202 | 159 | 753 | 1109 | 404 | 514 | 1923 | 134 | 1284 | 2800 | 1253 | 465 | 373 | 636 | 5 | 74 | 29 | 0 |

### spellingBee — words ≥4 letters with a usable clue for the level

| level | words ≥4 | with ≥1 usable clue among the level's definitions | share |
|---|---:|---:|---:|
| beginner | 44.822 | 41.408 | 92.4% |
| intermediate | 44.822 | 43.745 | 97.6% |
| advanced | 44.822 | 43.880 | 97.9% |

### spellingBee

| set | words | len min–median–max | freq rank median | in top-10k | not in freq list | with accent | with ñ |
|---|---:|---|---:|---:|---:|---:|---:|
| beginner | 41.408 | 4–8–29 | 32.446 | 18.2% | 15.9% | 0.0% | 0.0% |
| intermediate | 43.745 | 4–8–29 | 31.762 | 18.7% | 15.5% | 0.0% | 0.0% |
| advanced | 43.880 | 4–8–29 | 31.610 | 18.8% | 15.4% | 0.0% | 0.0% |

| set | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 0 | 2068 | 3466 | 5221 | 6237 | 6508 | 6040 | 4655 | 3210 | 1971 | 2032 |
| intermediate | 0 | 2393 | 3837 | 5624 | 6588 | 6823 | 6279 | 4818 | 3298 | 2013 | 2072 |
| advanced | 0 | 2440 | 3862 | 5644 | 6612 | 6832 | 6282 | 4820 | 3301 | 2014 | 2073 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| beginner | 4930 | 2277 | 3974 | 2336 | 1591 | 1685 | 1240 | 1391 | 1661 | 287 | 302 | 1206 | 2074 | 769 | 940 | 3255 | 199 | 1900 | 4273 | 1962 | 1462 | 636 | 894 | 17 | 84 | 63 | 0 |
| intermediate | 5148 | 2391 | 4199 | 2465 | 1705 | 1778 | 1329 | 1459 | 1743 | 304 | 315 | 1276 | 2208 | 823 | 995 | 3433 | 214 | 2000 | 4570 | 2068 | 1520 | 672 | 950 | 18 | 93 | 69 | 0 |
| advanced | 5153 | 2395 | 4209 | 2480 | 1710 | 1784 | 1333 | 1468 | 1749 | 304 | 315 | 1279 | 2219 | 823 | 999 | 3443 | 214 | 2013 | 4589 | 2076 | 1520 | 673 | 952 | 18 | 93 | 69 | 0 |

### crossWordPuzzle — definitions words (accents stripped), 6 random letters per batch, 3 batches

- words whose clue senses are missing from the crossword definitions map: 0 (beginner 0, intermediate 0, advanced 0; senses revealing the accent-stripped key are dropped on purpose and not counted)
- words: 45.764; keys with non-letters: 0

| level | target words | trials | full layout | failed after 3 batches | median placed-word length | words ≥ 10 letters placed |
|---|---:|---:|---:|---:|---:|---:|
| beginner | 4 | 150 | 150 | 0 | 8 | 127 |
| intermediate | 6 | 150 | 150 | 0 | 8 | 196 |
| advanced | 8 | 150 | 150 | 0 | 7 | 203 |

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pool (all levels, accents stripped) | 2 | 134 | 806 | 2510 | 3976 | 5763 | 6773 | 7004 | 6397 | 4906 | 3348 | 2044 | 2101 |
| placed, beginner (150 trials) | 0 | 0 | 11 | 8 | 71 | 50 | 124 | 58 | 151 | 24 | 60 | 9 | 34 |
| placed, intermediate (150 trials) | 0 | 0 | 33 | 17 | 110 | 77 | 177 | 108 | 182 | 47 | 93 | 18 | 38 |
| placed, advanced (150 trials) | 0 | 0 | 55 | 79 | 124 | 118 | 254 | 140 | 227 | 45 | 92 | 22 | 44 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pool (all levels, accents stripped) | 5356 | 2483 | 4349 | 2584 | 1794 | 1838 | 1394 | 1548 | 1805 | 334 | 342 | 1361 | 2322 | 882 | 1067 | 3584 | 217 | 2080 | 4730 | 2178 | 1590 | 713 | 993 | 20 | 118 | 82 | 0 |
| placed, beginner (150 trials) | 99 | 44 | 61 | 40 | 21 | 19 | 18 | 29 | 24 | 4 | 3 | 15 | 22 | 7 | 14 | 40 | 7 | 18 | 55 | 27 | 20 | 7 | 4 | 0 | 1 | 1 | 0 |
| placed, intermediate (150 trials) | 151 | 57 | 87 | 53 | 43 | 51 | 28 | 47 | 35 | 3 | 4 | 30 | 34 | 23 | 17 | 46 | 3 | 39 | 68 | 31 | 17 | 16 | 16 | 0 | 0 | 1 | 0 |
| placed, advanced (150 trials) | 211 | 91 | 107 | 100 | 42 | 26 | 43 | 48 | 33 | 4 | 8 | 45 | 43 | 23 | 45 | 87 | 7 | 44 | 76 | 52 | 22 | 12 | 26 | 0 | 4 | 1 | 0 |

### wordBuilder — 4 random consonants + 2 random vowels, words from all three levels

| metric (1000 random letter sets) | value |
|---|---:|
| findable words p10 / median / p90 | 62 / 124 / 258 |
| … of which beginner-list words, median | 9 |
| sets with 0 findable words | 0 (0.0%) |
| sets with 0 beginner-list words | 7 (0.7%) |
| dictionary words never findable (letters outside the set, e.g. ü) | 0 |

- The level is not used by wordBuilder (same letters rule and same dictionary on every level).

| set | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13+ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 0 | 205 | 1908 | 7536 | 18.400 | 28.457 | 40.207 | 48.918 | 51.178 | 47.822 | 39.031 | 29.599 | 50.970 |
| found in 1000 letter sets (union) | 0 | 205 | 1891 | 6053 | 7245 | 4759 | 2310 | 1100 | 361 | 96 | 19 | 7 | 3 |

| set | a | b | c | d | e | f | g | h | i | j | k | l | m | n | o | p | q | r | s | t | u | v | w | x | y | z | other |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| findable dictionary (all levels) | 24.354 | 17.792 | 31.405 | 18.875 | 13.930 | 11.630 | 11.302 | 13.957 | 13.009 | 2823 | 4000 | 10.237 | 20.543 | 9854 | 11.635 | 35.081 | 1886 | 17.038 | 39.664 | 19.590 | 19.927 | 5685 | 6806 | 507 | 1230 | 1471 | 0 |
| found in 1000 letter sets (union) | 2042 | 1846 | 1633 | 1360 | 905 | 975 | 949 | 846 | 451 | 435 | 764 | 793 | 1073 | 713 | 625 | 1480 | 81 | 1314 | 2379 | 1539 | 354 | 345 | 631 | 23 | 319 | 174 | 0 |

