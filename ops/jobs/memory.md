# Done JUEs — leftover work

Residual / deferred items from JUEs that are already done, kept here so nothing is lost.
These are NOT active jobs; promote one back to a job file only if it is picked up again.

## JUE-0001 — Corregidor de acentos (accentFixer) (done)
- Juego ES-only construido: `games/accentFixer/`, ruta `/juegos/corregidor-de-acentos`,
  util `utils/AccentGameProcessor.ts`, hook `useAccentFixer`, tests
  (`tests/games/hooks/useAccentFixer.test.tsx`, config de juegos). Registrado con
  `availableLocales: ['es']` (desde JUE-0027: `GameLocales` en `config/gamesRoutes.ts`); ausente de la lista EN.

## JUE-0002 — Maestro de letras (letterMatcher) (done)
- Juego en ambos locales construido: `games/letterMatcher/`, rutas
  `/juegos/maestro-de-letras` y `/en/games/letter-matcher`. Deriva los pares de confusión de
  `config/ChangeRules.ts` (mismo origen que spellTower). Hook `useLetterMatcher`, tests
  (`tests/games/hooks/useLetterMatcher.test.tsx`, config de juegos).

## JUE-0004 — Separador de sílabas (syllableSplitter) (done)
- Juego ES-only: `games/syllableSplitter/` (hook + UI), ruta `/juegos/separador-de-silabas`, util
  `utils/SyllableSplitter.ts` (`syllabify` / `dividerPositions`, reglas RAE, invariante
  `join('') === word`), storage key `WORDS_SYLLABLE`, estilos `styles/SyllableSplitter.scss`.
- `tl`: el util separa `a-tle-ta` (comentario en el código), pero el juego excluye las palabras con
  `tl` (la RAE admite también `at-le-ta`, que es la de España). El juego filtra además por la longitud
  del nivel (la cola precargada no tiene máximo; Avanzado 6-12 letras) y vuelve a sacar palabras
  (máx. 3 tandas) hasta reunir 10 elegibles.
- QA en navegador (2026-11-03, headless, 420 px): nivel Principiante, partida completa de 10 palabras
  hasta la pantalla de resultados sin errores de JS; las 10 separaciones correctas según RAE
  (per-mi-ten, qui-zás, e-je-cu-ti-vo, me-dia, con-tra-to…).
- Fichas: se encogen con el ancho (unidades `cqi` y `--letters`) para que la palabra quepa en una
  línea; por debajo del tamaño mínimo (móvil) parten en líneas, pero cada hueco va unido a la letra
  siguiente, así que ninguna línea acaba en un hueco. QA headless (375/768/1280 px, Avanzado, palabra
  de 12 letras): sin recortes; una línea a 768 y 1280 px, dos a 375 px.

## JUE-0006 — Remove legacy scripts from ops/scripts (done 2026-11-03)
- PR: https://github.com/jonaypelluz/jueletrado/pull/57
- Borrados (cada uno con sustituto `yarn` en `ops/docs/commands.md`): `transformWordsToJSON.sh`,
  `compareAndAdd.sh`, `raeCrawler/`, `dictionaryApiCrawler/crawler.py` y `checker.py`, `wordChecker/`.
  Sección "Legacy scripts" fuera de `commands.md` y keyword `legacy` fuera del índice.
- Residual: `ops/scripts/extractFromText.sh` se conserva (extractor de columna con `awk`, sin
  equivalente `yarn`); `commands.md` lo indica. `crawl:check-en` documenta ahora su `--output` por
  defecto (`ops/scripts/dictionaryApiCrawler/output.txt`), que sigue vivo.
- `yarn words:transform` en el contenedor falla con el esbuild darwin de `node_modules` del host:
  usar `ESBUILD_BINARY_PATH` apuntando a un `@esbuild/linux-arm64` instalado fuera del repo.

## JUE-0003 — Abeja deletreadora (spellingBee) (done 2026-11-04)
- PR: https://github.com/jonaypelluz/jueletrado/pull/58
- Juego ES + EN: `games/spellingBee/` (hook + UI), rutas `/juegos/abeja-deletreadora` y
  `/en/games/spelling-bee`, util pura `utils/SpellingComparer.ts` (`compareSpelling`, `pickHint`,
  `revealsWord`, `isUsableClue`), estilos `styles/SpellingBee.scss`.
- Compartidos para juegos de definiciones: `utils/DefinitionPicker.ts` (`getDefinitionForLevel`,
  `formatDefinition`) y `config/DefinitionConfig.ts` (`DEFINITION_LETTERS`,
  `LETTERS_WITHOUT_DEFINITIONS`); definitionMaster los importa sin cambio de comportamiento.
- Datos: los diccionarios ES traen ~4.4k tipos en inglés (`verb`, `noun`…); en ES se descartan esas
  acepciones. Una pista también se descarta si tiene <10 letras o contiene la palabra.
- Residual (aparcado): `revealsWord` es substring simple, ~10% de pistas filtran la raíz
  (abandono ← "abandonar"); muchas claves ES son formas flexionadas o sin tilde con la definición
  del lema (`jugaba`, `kilometro`) y no hay campo de lema para filtrar; el nivel solo elige la
  acepción, no la dificultad de la palabra; con <5 rondas el máximo es 3 × rondas aunque las reglas
  dicen 15; 4ª copia privada de `shuffle`; revisar la copia cuando JUE-0010 fije los límites.
- QA: tecla muerta real del SO sin probar (headless usó entrada NFD, aceptada).

## JUE-0005 — Cadena de palabras (wordChain) (done 2026-11-08)
- PR: https://github.com/jonaypelluz/jueletrado/pull/59
- Juego en ambos locales: `games/wordChain/` (hook + UI), rutas `/juegos/cadena-de-palabras` y
  `/en/games/word-chain`, util `utils/ChainLetterIndex.ts`, storage key `WORD_CHAIN_BEST`
  (`{ locale: { level: n } }`), estilos `styles/WordChain.scss`.
- Dead ends: el índice se construye sobre el word set completo (el mismo que valida). Con los datos
  actuales ninguna letra real queda bajo el umbral 50 (ES: w 115, x 206, ñ 315, k 377; EN mínimo
  x 541); solo caracteres raros (`º`). La nota original ("ñ, w, x, k") solo valía para sets por
  nivel. Si se quiere que la regla muerda, revisar umbral o base del índice (parked).
- `StorageService.clearStorage` conserva `PERSISTENT_KEYS` (hoy solo `WORD_CHAIN_BEST`) para que el
  cambio de idioma no borre las mejores marcas del otro locale.
- Residual: primera carga en frío del word set ES ~38 s (EN ~21 s) con Jugar desactivado y sin texto
  de progreso en el hero (mismo patrón que spellTower). La flecha `→` del breadcrumb no se vio en el
  contenedor headless por falta de fuente; comprobar en dispositivo.

## JUE-0010 — Textos de juegos: descripciones que caben y reglas fieles (done 2026-11-09)
- PR: https://github.com/jonaypelluz/jueletrado/pull/61
- Reescritos `subtitle`, `description` y `gameRules` (es + en) de los 10 juegos en
  `config/translations/Games.ts`, verificados contra cada hook; ningún título cambió.
- Presupuestos de longitud en `ops/docs/game-conventions.md` (sección *Text length budgets*):
  title ≤ 27, subtitle ≤ 55, description ≤ 120, gameGoal ≤ 75, ítems de reglas ≤ 115.
  Las tarjetas usan `grid-auto-rows: 1fr`: el subtítulo más largo fija la altura de todas.
- Capturas: las comprimidas quedan en el historial del PR (commit b3072f4); el set completo,
  en `$JON_ASSETS_DIR/jue-0010/`.
- La palabra del día no tiene textos descriptivos (solo `headerWordOfTheDay*` en `General.ts`).
- Residual (trabajos propuestos, sin abrir):
  - A 375 px, `main` y `footer` desbordan ~5 px (scroll horizontal en todas las páginas).
  - definitionMaster: tras responder se puede seguir pulsando y la correcta suma +1 cada vez.
  - wordFinder: el contador del botón muestra un intento de más (`UI.tsx:113`).
  - wordsRain: el tiempo aguantado nunca se muestra.
  - wordBuilder: sin estado final al encontrar todas las palabras.
  - accentFixer: palabras sin tilde con gemela acentuada (esta/está) dan una respuesta ambigua.
  - `components/DayWord.tsx` es código muerto.

## JUE-0008 — Spike: revisión de todos los juegos: jugabilidad, palabras por nivel, errores (done 2026-11-09)
- PR: https://github.com/jonaypelluz/jueletrado/pull/62 (revisado en vivo en la PR combinada #63).
  El informe completo y los logs de partidas están en el historial de git (commit de #62); capturas
  en `$JON_ASSETS_DIR/jue-0008/`.
- Medición que se queda: `node ops/jobs/spikes/JUE-0008/run.cjs` (determinista, ~1 min; transpila
  `measure.ts` con el compilador TypeScript porque `tsx` no corre en el contenedor) escribe
  `results.md`/`results.json`. Los jobs JUE-0012/14/15/17/18/19 la usan en su criterio de hecho.
- Hallazgos (F1–F17; los jobs los citan por número):
  - F1: el pool precargado ignora la ventana de longitud de cada juego.
  - F2: volver a jugar repite las palabras (spellTower, wordsRain); wordFinder se queda sin palabras.
  - F3: rondas de una sola opción, punto regalado (EN ~60–70 %).
  - F4: accentFixer principiante: el 80 % de palabras con tilde se queda en ~20 %.
  - F5: palabrotas, contenido adulto, nombres propios y basura en las listas (sobre todo principiante).
  - F6: las blocklists no protegen las listas de nivel.
  - F7: la palabra del día ignora `WORDS_DAILY` y puede ser «a», «de», «ah».
  - F8: entrar por URL a la otra locale deja los juegos colgados (pools sin locale).
  - F9: curva de dificultad: salto brusco P→I, solape I∩A del 91 %, juegos donde el nivel no cambia
    nada (spellingBee: el nivel solo elige la acepción).
  - F10: opciones duplicadas y pistas ambiguas por formas flexionadas en las definiciones.
  - F11: datos de definiciones: 4.501 etiquetas inglesas en ES; `formatDefinition` corta en el primer
    «.» (1.407 ES / 6.660 EN quedan con < 10 letras); `k`/`w` ES con pocas palabras.
  - F12: feedback solo por color, sin `aria-live`.
  - F13: móvil 375 px: la cuadrícula del crucigrama (750 px) se corta; wordBuilder desborda 7 px.
  - F14: tiempo, duración y final de partida (la pausa de feedback consume tiempo).
  - F15: inconsistencias entre juegos: pantalla de resultados y si un fallo resta punto.
  - F16: validación: sin errores en `SpellingComparer` ni `syllabify`.
  - F17: tests que faltan (final de partida de wordBuilder/crossWordPuzzle, sesiones cortas).
- Se deja como está: volumen de palabras (ningún nivel seco), generación de crucigramas (900/900),
  `syllabify`, `SpellingComparer`, comportamiento sin nivel y al recargar a mitad de partida.
- Decisiones del owner (2026-11-09):
  - nivel = bandas de frecuencia (no longitud ni rasgos ortográficos);
  - nombres propios: se quedan, marcados con un campo por palabra (para excluirlos o hacer juegos
    con ellos);
  - wordFinder y crossWordPuzzle aceptan con y sin tilde y lo dicen en las reglas;
  - la carga sigue igual: todos los niveles al cargar los niveles.
- Los 10 jobs propuestos se abrieron como JUE-0011..JUE-0020.
- Sin decidir (anotado en los jobs): marcar palabras desusadas como `zebra` (JUE-0012); la pista de
  spellingBee pasa desapercibida (JUE-0016).

## JUE-0012 — Limpiar las listas de nivel (malsonantes, adultas, basura) y marcar nombres propios (done 2026-11-10)
- PR: https://github.com/jonaypelluz/jueletrado/pull/65 (3 rondas de revisión; la última, limpia).
- Nuevo flag `isProperNoun` (último bit de `WORD_FLAGS`): `words:build` lo pone a toda palabra de
  `proper_nouns_<locale>.txt`. W8 ya no borra: los nombres propios se quedan en los niveles con sus
  acepciones. Ningún juego lo lee todavía (la palabra del día de JUE-0011 puede excluirlos).
- `words:build` falla (exit 1, sin escribir nada) si una lista de nivel tiene una palabra de
  `offensive_<locale>.txt` o de `html_xml_blocklist*.txt` (salvo las del allowlist).
- Política nueva de malsonantes: fuera también las palabras de uso común vulgar o adulto en un juego
  familiar aunque tengan un sentido neutro (ass, bitch, dick, sex, culo, pedo, sexo). Nombres propios:
  nunca gentilicios, idiomas ni religiones; nunca un nombre cuyo uso habitual es una palabra común.
- Se restauraron los nombres propios que borró la Fase 1 de JUE-0009 (sin sus definiciones). Se
  marcan es 131 / en 621. El fixture `tests/fixtures/pools/phase2-baseline.json` se refrescó con
  `words:level-counts --out`: hay que hacerlo en cada job que cambie las listas a propósito.
- Las listas revisadas y su verificación están en el historial de git (`ops/jobs/JUE-0012/*.json`,
  commit 39607ea).
- Residual (decisión del owner): `damn`/`hell` (en) y `sexual` siguen en las listas; marcar palabras
  desusadas (`zebra`) sigue sin decidir; queda basura no ofensiva en principiante es (ojale, pece,
  rolden, eñes, iniciare, quedaren…) y tokens de corpus en en (gonna, lol, trackback, de/el/en/co).

## JUE-0007 — README definition sources and retired branch-prefix rule (done 2026-11-11)
PR: https://github.com/jonaypelluz/jueletrado/pull/67
- El README nombra como fuentes de definiciones en inglés dictionaryapi.dev y, para las palabras que
  no resuelve, Merriam-Webster (dictionaryapi.com). Collins ya no es fuente.
- Ningún doc del repo exigía un prefijo de rama antiguo: `ops/docs/README.md` ya remite a las reglas
  globales de jon-ai. No se tocó nada más.
- Residual (decisión del owner): el README sigue diciendo "Definitions follow British English", pero
  Merriam-Webster es inglés americano.

## JUE-0021 — Móvil: todos los juegos en el teléfono y botón de instalar (done 2026-11-16)
PR: https://github.com/jonaypelluz/jueletrado/pull/68
- Causa del scroll horizontal en móvil: `body { min-width: 380px }` en `styles/globals.scss` (eliminado).
  Objetivos táctiles ≥ 44 px por debajo de 900 px en cabecera, pie, banner de cookies y botones; el
  escritorio (≥ 900 px) no cambia.
- `yarn smoke:mobile` (`scripts/smoke/mobileAudit.mjs`) audita todas las páginas de juego en 360/375/390
  (más apaisado en los juegos con tiempo): scroll horizontal, controles fuera de pantalla o tapados,
  objetivos < 44 px, pantalla con teclado (media altura) y pantalla de fin de ronda. Las celdas del
  crucigrama son excepción a 24 px (15 columnas no caben a 44 px en 360). Antes 0/192, después 282/282.
- Instalable sin service worker: dos manifiestos (`site.webmanifest` es, `site-en.webmanifest` en vía
  `app/en/layout.tsx`), iconos 192/512/maskable generados con `yarn icons:build`. `yarn smoke:install`
  comprueba instalabilidad por CDP (`Page.getInstallabilityErrors`), el botón y el modo standalone.
- Botón «Instalar la app» en el pie: el evento `beforeinstallprompt` se guarda en un script inline del
  `<head>` y en `store/InstallPromptStore.ts`, porque cada página monta su propio Footer.
- Helpers compartidos de smoke en `scripts/smoke/lib.mjs`.
- Residual: `<html lang="es">` en páginas en; `smoke:mobile`/`smoke:install` no están en CI; teclado y
  temporizadores sin probar en un teléfono real; el manifiesto en tiene `id: /en/` con `scope: /` (se
  pueden instalar dos apps) y las instalaciones antiguas cambian de `id`; el `puppeteer.launch` se repite
  en tres scripts; los breakpoints 899/905 px no coinciden (cosmético).

## JUE-0011 — Correct word pools per game, level and locale (done 2026-11-29)
PR: https://github.com/jonaypelluz/jueletrado/pull/72
- Pools en `<BASE>:<locale>:<level>` (p. ej. `WORDS_FINDER:en:beginner`) y palabra del día en
  `SELECTED_DAY_WORD:<locale>`, vía `StorageService.scopedKey`/`removeScoped`. `WORD_GROUP_FETCH_CONFIG.query`
  es por nivel y lee la ventana de cada juego; `getSessionWords` descarta palabras fuera de ventana al sacar.
- spellTower, wordsRain y wordFinder sacan una tanda nueva por partida y al cambiar nivel/idioma (efecto con
  `[gameLevel, locale, round]` + flag `cancelled`); wordsRain baraja (`utils/Shuffle.ts`) 50 por partida;
  wordFinder termina al quedarse sin palabras. Palabra del día con la query de `WORDS_DAILY` (≥ 4 letras);
  `WORDS_DAILY` ya no se precarga.
- Review de la PR: arregladas la carrera prefetch de `useLevelLoader` vs la tanda del hook (también con un
  nivel en cola durante otra carga) y el `setLoading` global de wordsRain (solo lo suelta quien lo puso).
- Residual: tanda vacía solo revisada leyendo código;
  `SELECTED_DAY_WORD` global antiguo queda huérfano. Previos, fuera de este job: un `LOCALE` guardado manda
  sobre una URL es; algunas rondas de spellTower tienen 1 sola opción (`WordGameProcessor`).

## JUE-0009 — Datos de palabras: limpiar basura, arreglar definiciones, ampliar listas (es + en) (done 2026-11-28)
PRs: Fase 1 https://github.com/jonaypelluz/jueletrado/pull/60 · Fase 2 https://github.com/jonaypelluz/jueletrado/pull/64 ·
Fase 3 https://github.com/jonaypelluz/jueletrado/pull/69 · Fase 4 https://github.com/jonaypelluz/jueletrado/pull/70 ·
Fase 5 https://github.com/jonaypelluz/jueletrado/pull/71
- Fase 1: auditoría y limpieza (`yarn words:audit`, categorías W/D/T en `ops/docs/commands.md`). Fase 2: modelo
  de palabra, IndexedDB v2, API de consulta (`ops/docs/game-conventions.md`). Fase 3: calidad de las
  definiciones es (`crawl:recrawl-es`, `crawl:merge --replace`, D9, pista del crucigrama por nivel). Fase 4:
  importación de es.wiktionary (`yarn words:import-wiktionary`): es 8.982 → 67.494 lemas, todas las entradas
  Wiktionary en avanzado (`<letra>_definitions_advanced.json`), crédito CC BY-SA en pantalla.
- Fase 5 (en): D10 borra la entrada de definición cuyo término no está en `wordfreq_en.txt` (ni allowlist ni
  nombre propio) sin tocar las listas; D11 borra acepciones con etiqueta `archaic`/`obsolete` sin matiz; W16
  marca pares EE. UU./RU. (también cuando la forma británica está en wordfreq pero no es clave; nunca
  -ize/-ise). en 45.764 → 38.703 claves, 206.338 → 193.501 acepciones; W16 328 FLAG (~la mitad de los 90
  ae/oe es ruido; -er/-re y -ense/-ence "uk not a key" solo si la forma británica tiene rango ≤ 2,5× el
  de la clave EE. UU.). Política de ortografía inglesa en `commands.md`: referencia británica, las grafías EE. UU.
  se quedan.
- Residual (todo FLAG en `words:audit`, nada bloquea un juego):
  - **Owner a confirmar:** las 7.061 palabras sin definición tras D10 siguen en las listas en (2 en beginner:
    trackback, trackbacks); ítem Pending en JUE-0018. D10 borró algunas claves británicas no rankeadas y dejó
    su gemela EE. UU. (anaesthetize, dolour, oecumenical…).
  - en: orden de acepciones (size "An assize", told "To count"); ~8.818 claves de forma flexionada; los juegos
    de definición en ignoran el nivel (JUE-0017); `LETTERS_WITHOUT_DEFINITIONS` en j/k/l/z parece obsoleto;
    acepciones ofensivas/adultas (`bdsm` 29, `sometimes offensive` 29); tokens de corpus (gonna); un
    `crawl:merge` de JSONL antiguo puede volver a meter palabras D10 (`words:audit --fix` las quita);
    `buildWordData` lee `wordfreq_en.txt` dos veces.
  - es: cola de re-crawl 2.583 (`crawl:recrawl-es --check`), 3.517 acepciones `sin verificar` (T2); palabras
    con más de 6 acepciones (3.003) sin re-crawl (decisión owner: p. ej. limitar avanzado a las N primeras);
    fallos D9 aparcados (juan, kilo(s), matriz, alcoba, yerba, planteo, convicción(es)); etiquetas RAE sin
    mapear (`artículo determinado …`, `contracción`, `prefijo`); FLAGs D3b 5.741, W9 2.447, W12 381, W13, D5
    25, W14 30; 29 palabras Wiktionary de banda beginner/intermediate sin lista (facebook, jaja, online…);
    duplicados pronominales `-se` (1.516), entradas solo de diminutivo/aumentativo (~47), textos de
    definición duplicados (15.899 grupos); 349 acepciones sexuales y 234 de drogas sin etiquetar en avanzado
    (decisión owner pendiente); 8 entradas Wiktionary con sentido 1 `desusado`; plantillas sin resolver
    (`gentilicio1/2`, `adverbio de sustantivo`, ~160); 5 páginas `Uso:` antiguas sin leer; `x` es (77 lemas)
    sigue en `LETTERS_WITHOUT_DEFINITIONS`; definitionMaster es avanzado K/W sin pool (cuelgue previo);
    opciones duplicadas en definitionMaster; los juegos de definición avanzados descargan el fichero
    `_advanced` grande (seguimiento: índice de definiciones por nivel); repetir la importación tras cambiar
    `LEVEL_BANDS`.
  - Fase 2 QA: primer populate es ~2,5× tiempo y ~1,8× almacenamiento de v1; `DBUpgradeBlockedError` deja la
    página cargando; `getFullWordSet` de otro nivel vacía las colas por juego; ventanas de longitud del
    prefetch distintas de las de cada juego; un juego puede empezar con 0 palabras si falla el populate.
  - Dejado a propósito: palabras sin rango conservan el nivel de su lista (JUE-0017/0018); `LEVEL_BANDS`
    3000/10000 provisional (JUE-0017); `source` es `rae`, `wiktionary` o `null`.
- Tras cualquier crawl, importación o edición de listas: `yarn words:audit --fix` y luego `yarn words:build`.

## JUE-0014 — Definiciones: selección y formato en los juegos (done 2026-11-30)
PR: https://github.com/jonaypelluz/jueletrado/pull/73
- Toda la lógica nueva está en `utils/DefinitionPicker.ts` (los hooks y `measure.ts` de JUE-0008 la comparten):
  `definitionKey`, `formatDefinition` por frases, `buildQuizOptions` (sin opciones repetidas),
  `collapseSharedSenses` (una forma por grupo que comparte la acepción 1: infinitivo > más corta > -o >
  alfabética) y `mergeCrosswordClues` (junta las acepciones de palabras que colisionan al quitar acentos y
  conserva el crédito de Wiktionary).
- definitionMaster y spellingBee filtran primero las palabras con pista usable y luego agrupan, para que un
  grupo cuyo lema no tiene pista juegue otra forma (abogada). El crucigrama descarta acepciones que revelan la
  clave sin acentos.
- `measure.ts`: 0 opciones idénticas (clave independiente sin puntuación), 0 acepciones perdidas en el
  crucigrama, en es y en. Regenerar el baseline de pools sin `tsx`: un runner con el loader de `run.cjs` más
  alias `@games/`/`@components/` y `runCli` explícito.
- Residual (decisión del owner): el Done 3 («las acepciones de menos de 10 letras bajan a la mitad») no se
  cumple tal cual: la mayoría son cortas en los propios datos; tras el formato bajan es 1.407 → 1.193 (−15 %),
  en 6.511 → 6.368 (−2 %). Límites conocidos: sinónimos con la misma acepción 1 se agrupan
  (efectividad/eficacia); «vitamina C. Se usa…» no se corta; formas sin lema en los datos siguen saliendo
  (alude, acotó); K es intermedio tiene una pregunta de 1 opción (JUE-0015).

## JUE-0017 — Curva de dificultad: qué significa cada nivel (done 2026-12-02)
PR: https://github.com/jonaypelluz/jueletrado/pull/78 · Informe: [spikes/JUE-0017.md](spikes/JUE-0017.md)
- Simulación reproducible: `node ops/jobs/spikes/JUE-0017/run.cjs` (determinista, ~1,5 min) → `results.md`;
  re-banda las filas servidas con bandas candidatas y aplica los filtros reales de cada juego.
- Criterios fijados (los recogen JUE-0018 y JUE-0019):
  - bandas es y en: principiante rango ≤ 3000, intermedio 3001–30.000, avanzado > 30.000 o sin rango;
  - el solape I∩A del 91 % lo causa solo la regla temporal «sin rango → todas sus listas» (`levelsFor`);
    sin rango → avanzado lo deja en 0 %; umbral I∩A / I < 1 %;
  - tiempo: intermedio = valor de hoy, principiante ×1,5, avanzado ×0,75 (proporción de wordChain);
    wordsRain velocidad inicial 1 / 6 / 11; la pausa de feedback fuera del reloj;
  - spellingBee, definitionMaster y crossWordPuzzle: palabras de la banda del nivel (campo `wordLevel` que
    escribe el build); wordBuilder: diccionario acumulado ≤ 3000 / ≤ 30.000 / todas;
  - hecho = mediana de rango estrictamente creciente; mediana de longitud no decreciente.
- Hallazgos de la 3.ª revisión, resueltos antes del merge:
  - la simulación cuenta una palabra que solo está en `*_definitions_advanced.json` solo en avanzado, como la
    sirve el juego; se mantiene la separación principal/avanzado. Pools es 2460 / 5910 / 50.374,
    definitionMaster ≥ 2 acepciones en intermedio 5145, letras < 5 en intermedio `k w x`;
  - `words:import-wiktionary` no nivela entradas por `LEVEL_BANDS` (todas `advanced`); solo decide qué palabras
    nuevas sin lista entran en la lista avanzada. Corregido en JUE-0018 y H7;
  - en JUE-0019, `levelCounts.ts` lee el mismo conjunto de letras por nivel que los juegos.
- Preguntas del informe, decididas por el owner (2026-12-02): principiante hasta el rango **5000** (no 3000);
  wordBuilder **acepta y cuenta** cualquier palabra válida fuera del diccionario del nivel. JUE-0018 y JUE-0019
  actualizados. Los tiempos siguen siendo valores de partida, a ajustar jugando.

## JUE-0016 — Feedback accesible, pantalla de resultados común y móvil (done 2026-12-01)
PR: https://github.com/jonaypelluz/jueletrado/pull/77
- `components/FeedbackMark.tsx` (✓/✗ `aria-hidden` + texto oculto «, correcto/incorrecto»; `useFeedbackLabel()`
  para el `aria-label` de controles) y `components/GameResults.tsx` (veredicto `h2`, lista ✓/✗, «Jugar otra vez»;
  sin `aria-live` propio). Regla: cada juego tiene un wrapper `aria-live="polite"` siempre montado donde se pintan
  los resultados (documentado en `ops/docs/game-conventions.md`).
- GameResults solo en spellTower, wordsRain, wordFinder, definitionMaster y crossWordPuzzle; los otros 6 juegos
  solo recibieron `aria-live`. Resultados solo tras terminar partida (flags `gameEnded` en wordsRain y wordFinder;
  wordFinder registra la palabra en pantalla como fallada al acabarse el tiempo). wordsRain ya muestra el tiempo
  aguantado (resuelve el residual de memory).
- Crucigrama: pistas numeradas en orden `placed`, número en la celda inicial («1/2» si dos palabras empiezan en
  la misma), `aria-label` «Pista N, letra M» por celda, estado incorrecto en React (`isWrong`), paleta
  `CLUE_COLORS` en `config.ts` con color de texto AA (test de contraste), `gameLoadError` siempre que no se
  construye crucigrama. `yarn smoke:mobile` escribe en dos celdas y comprueba que número y marca quedan dentro.
- Residual: no probado con lector de pantalla real; cosmético para revisar: la ✓ del crucigrama queda pegada a la
  letra a 375 px, en las listas de resultados la ✗ va tras la palabra correcta, spellTower da veredicto «perfecto»
  a una ronda sin respuestas. Aplazado: resaltar la pista nueva de spellingBee tras un fallo (confirmar con el owner).


## JUE-0015 — Definiciones: datos es (etiquetas inglesas, letras jugables) (done 2026-12-01)
PR: https://github.com/jonaypelluz/jueletrado/pull/76
- Las etiquetas de categoría gramatical en inglés ya eran 0 tras JUE-0009 Fase 3. Quedaban 287 etiquetas de uso
  en inglés en `type_extra` (`obsolete`/`colloquial`/`rare`, con `sin verificar`): pasan a `desusado`/`coloquial`/
  `poco usado`, y `sin verificar` se mantiene. `mamba` cambia `Reptile` → `Reptil`.
- Efecto en D9: ahora esas acepciones `desusado` van al final. Se reordenan 54 palabras; la acepción 1 cambia solo
  en `actor` («autor.» → «Demandante o acusador.»; el owner confirma) y `acostado` (mejora).
- k/w: entradas RAE para 74 claves k/w (`crawlRAE.ts` → `crawl:merge --replace`). 64 eran Wiktionary y 10 son
  nuevas. definitionMaster es: k 67/26/17 (P/I/A), w 17/6/5.
- Residual:
  - **Para código:** w en intermedio (6) y avanzado (5) no llega a 10 palabras: el DLE tiene pocos lemas con w.
    Hay ≥ 5 opciones, pero el quiz es corto. Se puede deshabilitar esa combinación.
  - w listadas sin crawl RAE: crawleadas el 2026-12-02 (owner). `wasabi`, `wakame` y `won` pasan a entrada RAE
    (definitionMaster es w: intermedio 6 → 7, avanzado sigue en 5); `wafle`, `warrant`, `wolof` y `watio` no están
    en la RAE y se quedan con Wiktionary. En el mismo crawl, `actor` recupera «Persona que interpreta un papel…»
    como acepción 1.
  - Se dejan fuera:
    - `kaki`: solo «V. caqui.».
    - `kerosén`: RAE da solo «queroseno.»; se queda Wiktionary.
    - `walkie-talkie`: clave con guion.
    - `wólfram`: RAE da solo «wolframio.».
  - No están en RAE: koljós, kópek, kumis, kuna, kwanza, wáter, wu, wapití. `wélter` está en RAE, pero sin acepciones.
  - Las etiquetas temáticas de Wiktionary (préstamos: `Machine learning`, `Freestyle`, `Skinhead`, `incel`)
    quedan como están.
  - Cuota de rae-api: 100 peticiones/día.

## JUE-0013 — Sin rondas gratis ni proporciones rotas (spellTower, wordsRain, accentFixer) (done 2026-12-01)
PR: https://github.com/jonaypelluz/jueletrado/pull/75
- `utils/SessionDraw.ts`: `getPlayableOptions` (una palabra sin falta posible es `null`) y `drawUntil` (repite
  `getSessionWords` con los mismos argumentos hasta el objetivo, un lote vacío, un lote solo de palabras ya vistas
  o 10 tiradas; sin repetir palabras en la partida). spellTower llega a 15 palabras jugables; accentFixer a ≥ 8
  con tilde y ≥ 10 retos; wordsRain solo filtra (50 palabras bastan).
- accentFixer descarta una carga de Play superada por un cambio de nivel/idioma o por otro Play (`scopeRef` +
  `loadIdRef`); el resultado muestra la vocal marcada («brázo → brazo», `accentVowelAt`).
- `getSessionWords`: una sola recarga en segundo plano por pool a la vez (antes, tiradas seguidas añadían la
  misma recarga varias veces).
- Residual: las palabras sacadas y no usadas se pierden (como antes); una partida de accentFixer principiante
  puede gastar ~90–120 palabras del pool. wordsRain no sobremuestrea: un lote entero sin faltas daría error
  (improbable con 50). El tope de 10 tiradas no tiene test.

## JUE-0022 — SEO: palabras clave, metadatos y tarjetas por página, HTML estático más ligero (done 2026-12-02)
PR: https://github.com/jonaypelluz/jueletrado/pull/79 · Informe: [spikes/JUE-0022.md](spikes/JUE-0022.md)
- Línea base reproducible en `ops/jobs/spikes/JUE-0022/`:
  - `measure_html.py out --md` → `html-weight.md`: peso del HTML, RSC inline y texto/HTML por página;
  - `run_lighthouse.sh` + `summarize_lighthouse.py` → `lighthouse.md`: móvil, 6 páginas, mediana de 3 pasadas;
  - `audit_competitors.py` → `competitors.md`: 16 sitios;
  - `serp.md`: 12 búsquedas con WebSearch (EE. UU.); no hay volúmenes de búsqueda.
- Hallazgos clave:
  - las 36 páginas (y la 404) comparten `<title>` y descripción;
  - `DocumentHeadSync` pisa la descripción tras hidratar;
  - `/en/` no se puede descubrir: sin enlace `<a>`, sin sitemap ni `hreflang`, y `lang="es"`;
  - el RSC inline es plantilla del framework (~2 KB gzip): no compensa recortarlo;
  - el peso real está en las imágenes PNG (LCP de 7–15 s) y en el catálogo `Games.ts` del bundle común.
- Prototipo en `prototype/`, probado con `output: 'export'`: `page.tsx` de servidor con `metadata` y el juego como
  componente cliente, más `app/sitemap.ts` y `app/robots.ts` con `force-static`.
- 7 jobs propuestos (borradores en el informe), en orden 1 → 2 → 3 → (4, 5, 6) → 7:
  - 1: metadatos por página;
  - 2: sitemap, robots y enlaces es↔en;
  - 3: textos «Sobre este juego» y enlaces internos;
  - 4: imágenes OG y ligeras;
  - 5: sacar el catálogo de juegos del JS común;
  - 6: JSON-LD;
  - 7: Search Console y volver a medir.
- Hallazgos de la 3.ª revisión, corregidos antes del merge: el job 5 cubre también `components/Games.tsx`
  → `createAllGamesConfig`; cita `app/layout.tsx:23`; texto/HTML de los juegos 8–12 %; el PR dice 36 páginas.
- Respuestas del owner (2026-12-02): Search Console y Bing ya dados de alta; **no nombrar «Wordle»** en ningún
  texto; **mover ya** `/reglas-de-ortografia/deletreo/` y `/en/spelling-rules/spelling/` a slugs de puntuación
  (redirección meta refresh + canonical); **SEO en los dos idiomas**: las reglas en inglés se posicionan y se
  enlazan desde `/en/` (36 URLs); el CNAME `www` lo añade el owner en el DNS.
- Jobs abiertos desde el informe: JUE-0023 (metadatos) a JUE-0029 (medir después).

## JUE-0023 — SEO: metadatos por página, canonical, hreflang y tarjetas (done 2026-12-02)
PR: https://github.com/jonaypelluz/jueletrado/pull/80
- `config/Seo.ts`: título / descripción / H1 por página y locale (tablas del spike JUE-0022) y
  `buildPageMetadata` (canonical, `alternates.languages` es/en/x-default, Open Graph, Twitter; todos los campos,
  porque Next mezcla `metadata` de forma superficial). Solo en ficheros de servidor. Rutas desde `GamesRoutes` /
  `ContentRoutes`; los juegos solo-es (`corregidor-de-acentos`, `separador-de-silabas`) llevan solo `es` + `x-default`.
- Patrón con `output: 'export'`: `page.tsx` de servidor con `metadata` que pinta `games/<id>/GamePage.tsx`
  (cliente, el cuerpo de antes). El 404 es servidor + `NotFoundContent` con `noindex`. `DocumentHeadSync` ya
  solo pone `lang`.
- `lang="en"` en el HTML servido de `/en/*`: `yarn build` ejecuta `scripts/seo/setHtmlLang.mjs` tras `next build`
  (en `next dev`, `/en/*` sale `lang="es"` hasta hidratar).
- `yarn seo:check` (`scripts/seo/checkPages.mjs`) recorre `out/` en CI (feature + deploy): títulos/descripciones
  únicos y en límite, canonical propio, og/twitter, `lang`, hreflang con vuelta, 17 pares, 2 solo-es, ningún «wordle».
- Revisión del owner: la descripción del Corregidor de acentos ya no promete «tilde diacrítica»: `buildChallenge`
  descarta esas palabras (té/te, monosílabos).
- Residual: los slugs de puntuación siguen en `deletreo` / `spelling` hasta JUE-0024 (su «Done» comprueba que los
  canonicals los siguen); `out/404.html` lleva dos metas robots (inofensivo); un `/en/...` desconocido sirve el 404
  es con un mismatch de hidratación (React #418, ya pasaba en main); la clave intl `gamesAllGames` ya no se usa;
  la imagen OG es genérica hasta JUE-0026.

## JUE-0024 — SEO: sitemap, robots, enlaces es↔en y slugs de puntuación (done 2026-12-04)
PR: https://github.com/jonaypelluz/jueletrado/pull/81
- `config/routes.ts` (cliente y servidor): única fuente de rutas con barra final, regla solo-es (ruta en = ruta es),
  alternates, `INDEXABLE_PAGES` (36), `localeFromPath` y `otherLanguageHref`. Lo usan `Seo.ts`, `app/sitemap.ts`,
  `Footer` y `Providers`.
- `app/sitemap.ts` (`force-static`) → `out/sitemap.xml` con 36 `<url>` y hreflang; `public/robots.txt` con la línea
  `Sitemap:` (no `app/robots.ts`: choca con `public/robots.txt`).
- Footer: enlace `.locale-link` a la misma página en el otro idioma (solo-es → `/en/games/`, desconocida → home del
  otro idioma); `setLocale` solo en clic normal (borra storage como el select, incluido el consentimiento de cookies).
- Puntuación movida a `/reglas-de-ortografia/signos-de-puntuacion/` y `/en/spelling-rules/punctuation/` (id `spelling`
  igual). Las URLs viejas son páginas de redirección: meta refresh + canonical + `noindex` (GitHub Pages no hace 301).
- Menú en inglés muestra «Spelling Rules».
- Los tests `tests/config/{routes,sitemap}.test.ts` fijan 36 / 17 / 2: al añadir una página hay que subirlos.
- Residual (owner, fuera del repo): CNAME `www → jonaypelluz.github.io`; enviar `https://jueletrado.com/sitemap.xml`
  en Search Console y Bing cuando esté publicado.

## JUE-0025 — SEO: textos «Sobre este juego» y enlaces internos (done 2026-12-08)
PR: https://github.com/jonaypelluz/jueletrado/pull/82
- `config/GameAbout.ts` (solo servidor, como `Seo.ts`): párrafo de 120–200 palabras por juego (es 11, en 9) con la
  palabra clave principal de JUE-0022, 3 juegos relacionados, párrafo de la home y `RulePractice` (juegos enlazados
  desde cada regla; las reglas en inglés enlazan a los juegos en español, «(in Spanish)»; puntuación con
  `general: true` → «Practica tu ortografía con…», ningún juego la practica).
- Componentes de servidor `GameAbout` / `SiteAbout` / `PracticeLinks`: el `page.tsx` del juego los pasa como children
  al `GamePage` cliente, que los pinta bajo el juego solo si el locale del contexto = el de la ruta (como el H1).
- `yarn seo:check` falla si un juego no tiene el bloque (120–200 palabras, ≥2 enlaces), una regla no enlaza a un
  juego, una home no tiene párrafo o un enlace apunta a un juego que no está en `out/`.
- Lección: los ejemplos de los textos deben poder salir en el juego al nivel indicado (ventana de letras por nivel,
  forma sin tilde que no sea palabra real, definición que no contenga la palabra). El doble chequeo lo comprobó contra
  `public/words/` y `public/definitions/`.
- Residual: reglas que no casan con el código en `config/translations/Games.ts`: consejo de wordsRain «suelen caer
  juntas» (el código las baraja, `useWordsRain.tsx:319`); en letterMatcher «(nada)» nunca es la respuesta correcta
  (`LetterMatchProcessor.ts:36`); definitionMaster da *hasta* 10 palabras y 5 opciones. Un job pequeño de copy.

## JUE-0026 — SEO: imagen OG por juego e imágenes de tarjeta y fondo ligeras (done 2026-12-08)
PR: https://github.com/jonaypelluz/jueletrado/pull/83
- `config/ogImages.json` (pageId → arte PNG) es la única lista de tarjetas OG: la lee `yarn og:build` (JPEG 1200×630
  por página, < 150 KB) y la importa `config/Seo.ts` (`ogImageOf`); páginas fuera de la lista siguen con `default.png`
  (games, spellingRules, cookies, privacy). 15 tarjetas: 11 juegos, home y las 3 subpáginas de reglas.
- `yarn images:build` (`scripts/images/buildImages.mjs`, Chrome/puppeteer, no sharp) genera WebP junto a cada PNG:
  tarjetas/héroes 480² < 80 KB, fondos `*Bg.webp` 1024 de ancho < 150 KB. Las imágenes generadas se commitean; CI
  no corre los generadores. Presupuestos en KB decimales (1 KB = 1000 B) en scripts, test y `seo:check`.
- 480 px y no ~600: a 600² `definitionMaster` no baja de 80 KB. Tarjetas algo blandas en escritorio DPR-2.
- `seo:check` comprueba que el fichero og:image existe en `out/`, pesa < 150 KB y se declara 1200×630.
- LCP móvil: de 7–15 s a 2.1–2.9 s en las 6 URLs del spike JUE-0022; CLS ≤ 0.03.
- Residual: fondos de nivel `public/images/levels/*Bg.png` (2.2–2.5 MB) sin convertir (cargan con la lista de niveles
  abierta de un visitante que vuelve); el héroe de home cambia a imagen aleatoria tras montar (segunda descarga, TBT
  de `/` 864 ms); `og:build` re-renderiza `default.png` (diff solo de bytes: revertir); los PNG fuente siguen en
  `public/` y se copian a `out/` sin referencias; `orthography.jpg` (149 440 B) roza el límite.

## JUE-0027 — JS compartido más pequeño: el catálogo de juegos fuera del layout y las tarjetas (done 2026-12-10)
PR: https://github.com/jonaypelluz/jueletrado/pull/84
- `config/translations/Games.ts` partido en tres: `config/gamesRoutes.ts` (`GamesRoutes`, `GameLocales` — único dueño
  de ES-only; un juego ausente cuenta como disponible en todos los locales — e `isGameAvailable`),
  `config/translations/Games.ts` = `GamesCards` (id, imgSrc, title, subtitle) y `config/games/<id>.ts` × 11
  (`<GameId>Copy`: description + gameRules, es+en). `createGamesConfig(locale, copy)` recibe el módulo del juego.
- Layout (`WordsContext`, `config/routes.ts` — tercera vía, vía Footer/Providers) y tarjetas solo importan rutas y
  tarjetas; cada `GamePage` importa solo su copia. Tras `yarn build`, 11 chunks con copia, uno por juego; home,
  `/juegos/`, `/en/games/`, legales y reglas no cargan ninguno.
- First Load JS: −5 a −7 kB en todas las rutas (home 151→145, listas 150→144, legales/reglas 149→142, juegos
  152–156 → 147–151). Shared by all sin cambios (103 kB).
- Residual: cada módulo de juego lleva es+en (~1.5 kB) porque el locale del cliente puede diferir del de la ruta
  (`WordsContext.tsx:71-72`); un split por locale necesitaría carga async (posible job). 4 páginas de juego siguen
  en 149–151 kB por su propio código (crucigramas 151; definition-master, spelling-bee, words-rain 149).
  `General.ts` se queda en el layout con ambos idiomas (14.6 kB, 4.3 kB gzip; el cambio de idioma sin recarga lo
  necesita síncrono). Sin check en CI que impida volver a meter copia de juegos en el layout.

## JUE-0028 — SEO: datos estructurados JSON-LD (done 2026-12-13)

PR: https://github.com/jonaypelluz/jueletrado/pull/85
- `config/JsonLd.ts` (solo servidor) construye un `@graph` por página desde `getSeo`, `pagePath`, `GamesCards`,
  `GeneralTranslations` y `createAllGamesConfig`; `components/JsonLd.tsx` lo pinta con `<` escapado. 32 páginas:
  home `WebSite`+`Organization`; índices `CollectionPage`+`ItemList` (11 es / 9 en)+`BreadcrumbList`; juegos
  `["Game","LearningResource"]`+`BreadcrumbList`; índice de reglas solo `BreadcrumbList`; reglas `Article`+`BreadcrumbList`.
- `teaches` nuevo en `config/Seo.ts` (`Teaches`, 20 textos; `getTeaches` lanza si falta). accentFixer sin «tilde
  diacrítica» (el juego la excluye). Word Builder sin `educationalLevel` (el nivel no cambia la partida).
- `yarn seo:check` valida el JSON-LD (tipos, campos, migas, ItemList, nada en noindex, sin `</`, sin ratings/FAQ).
  validator.schema.org: 0 errores / 0 avisos en 5 páginas construidas.
- Residual: Rich Results Test (breadcrumb elegible) no ejecutado — herramienta de Google sin API; pendiente del owner
  (pegar el HTML de `out/` o tras el deploy). `ops/docs/game-conventions.md` (checklist de añadir juego) no menciona
  la fila `Teaches` ni `<JsonLd>`; solo `ops/docs/seo.md`.

## JUE-0020 — Tests de fin de partida y sesión corta (done 2026-12-14)

PR: https://github.com/jonaypelluz/jueletrado/pull/86
- Solo tests. wordBuilder: encontrar todas las palabras deja el contador a 0; «Generar otras letras» vacía la
  lista y recuenta (letras fijadas con mock de `@config/translations/Letters`). crossWordPuzzle: una aserción en el
  test de JUE-0016 (sin mensaje antes de la última letra). `useDefinitionMaster`: letra de 5 palabras → 5 preguntas,
  termina solo tras la 5ª, puntuación 5. Cada test probado con mutaciones (8, todas rojas).
- wordBuilder no tiene final por diseño («No hay tiempo ni final»): fin = todas las palabras encontradas.
- Residual: `tests/games/ui/DefinitionMasterUI.test.tsx` falló una vez en un `yarn test` completo local y pasó
  solo y en las demás ejecuciones (posible flaky, causa no confirmada). El tope `slice(0, 10)` sigue sin test.

## JUE-0018 — Curva de dificultad: regenerar las listas de nivel (done 2026-12-14)

PR: https://github.com/jonaypelluz/jueletrado/pull/87
- `LEVEL_BANDS` = 5000 / 30.000 en es y en; `computeLevel(freqRank, locale)`: sin rango → avanzado, cada palabra en un
  solo nivel (`deriveWordRecord` ya no recibe `lists`). Las listas fuente se reubicaron por nivel servido
  (`wordDataSync.test.ts` exige lista = nivel servido); se quitaron de las listas en las 7.061 palabras D10.
- Resultado: I∩A = 0 % (es y en); medianas de rango y longitud estrictamente crecientes en las listas y en
  spellTower/wordsRain, wordFinder, accentFixer, syllableSplitter y letterMatcher (tabla en el PR). Palabras por
  nivel: es 4755 / 20.177 / 666.677, en 4811 / 22.504 / 329.857. Ningún pool por debajo de su mínimo.
- Residual: `words:import-wiktionary` refresca las entradas de Wiktionary desde el volcado y deshace arreglos
  manuales. Resuelto después para `mamba`: el volcado trae la errata `{{csem|reptile}}` (única, frente a 382
  `reptiles`); el importador la mapea a `Reptiles`, así que import + audit + build ya no cambian nada.
  `words:sort-by-frequency` toma ahora por defecto `LEVEL_BANDS` del locale (5000 / 30.000); con
  `wordfreq_<locale>.txt --move-unknown` reproduce las listas sin mover ninguna palabra (es y en).

## JUE-0019 — Curva de dificultad: el nivel cambia el juego (done 2026-12-15)

PR: https://github.com/jonaypelluz/jueletrado/pull/89
- Tiempos por nivel (P / I / A): spellTower 45/30/22 s, accentFixer y letterMatcher 90/60/45 s, wordFinder
  270/180/135 s; wordsRain velocidad inicial 1/6/11 (+1 cada 10 s). Nivel desconocido → valor de antes.
- La pausa de feedback no consume reloj: `hooks/usePausableCountdown.ts` para el reloj mientras `pendingResult` y
  reanuda con el resto del segundo interrumpido (sin esto, contestar en < 1 s congelaba el reloj).
- `words:build` escribe `wordLevel` (= `computeLevel(rango)`) en cada entrada de `public/definitions`;
  `filterDefinitions` filtra por banda. Desviación deliberada: en entradas de Wiktionary la banda es
  max(`wordLevel`, `level`); con coincidencia exacta las 6.052 entradas es del archivo avanzado con `wordLevel`
  P/I no se servirían nunca. Sin `wordLevel` → se conserva. `wordDataSync.test.ts` falla si se reescriben las
  definiciones sin `words:build`.
- `LETTERS_WITHOUT_DEFINITIONS` por locale × nivel, generado en `config/LettersWithoutDefinitions.ts` (< 5 palabras
  jugables de definitionMaster): es P {k w x y z} I {k w x} A {x}; en P {x z} I/A {x}. Lo leen definitionMaster,
  spellingBee y `levelCounts` vía `lettersWithoutDefinitions(locale, level)`.
- wordBuilder: palabras a encontrar acumulativas (≤ 5000 / ≤ 30.000 / todas), redibuja letras si < 5 (máx. 10),
  acepta palabras válidas fuera del nivel sin bajar el contador; cambio de nivel termina la ronda.
- `measure.ts`: medianas de rango estrictamente crecientes y longitud no decreciente en spellingBee,
  definitionMaster, crossWordPuzzle y wordBuilder (es y en; tabla en el PR).
- Residual: la regla de letras cuenta antes de `collapseSharedSenses` (una letra límite puede jugar con 4
  opciones); `words:build --locale X` recalcula las letras de ambos locales; ya en main: wordBuilder no recarga
  `allWords` al cambiar de locale. Tiempos y velocidades son valores iniciales, a ajustar jugando.
