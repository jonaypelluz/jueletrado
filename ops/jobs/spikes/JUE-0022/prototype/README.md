# JUE-0022 — prototipo (no está en el producto)

Probado en un clon de `jue/0022`, construido con `yarn build` (`output: 'export'`). Nada de esto está en `app/`.

Los ficheros de código llevan la extensión `.txt` para que `next build` no los compruebe: `tsconfig.json` incluye
todos los `.ts`/`.tsx` del repo. Para probarlos, quitar el `.txt` al copiarlos a `app/`.

- `juegos-abeja-deletreadora-page.tsx.txt` → iba en `app/juegos/abeja-deletreadora/page.tsx`: página de servidor con
  `metadata`. El `page.tsx` actual se renombró tal cual a `SpellingBeeClient.tsx` (con su `'use client'`).
- `layout.diff` → `metadataBase` en `app/layout.tsx`.
- `sitemap.ts.txt`, `robots.ts.txt` → `app/sitemap.ts`, `app/robots.ts` (`dynamic = 'force-static'`). Hay que borrar
  `public/robots.txt`, o choca con `app/robots.ts`.
- `title_check.cjs` → compara el `<title>`, la descripción y el `lang` del HTML servido con los del DOM tras
  hidratar (puppeteer-core del repo + Chromium): `node title_check.cjs http://localhost:4174/juegos/abeja-deletreadora/`.

Resultado: ver H6 en `../../JUE-0022.md`.
