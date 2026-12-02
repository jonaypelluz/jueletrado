#!/usr/bin/env node
/**
 * Post-build step of `yarn build`: the root layout serves `<html lang="es">` on every page, so this rewrites it to
 * `lang="en"` in every exported HTML file under out/en/.
 *
 *   node scripts/seo/setHtmlLang.mjs
 *
 * Idempotent (a file already saying `lang="en"` is left as is). Exits 1 when out/en/ is missing or has no HTML file,
 * or a file has neither opening tag (Next changed how it writes <html>).
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { OUT, ROOT } from '../smoke/lib.mjs';

const EN_DIR = path.join(OUT, 'en');
const ES_TAG = '<html lang="es"';
const EN_TAG = '<html lang="en"';

if (!existsSync(EN_DIR)) {
    console.error(`No ${path.relative(ROOT, EN_DIR)}: run next build first.`);
    process.exit(1);
}

/** Every .html file under dir. */
const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) return walk(full);
        return name.endsWith('.html') ? [full] : [];
    });

const files = walk(EN_DIR);
if (!files.length) {
    console.error(`No .html file under ${path.relative(ROOT, EN_DIR)}: run next build first.`);
    process.exit(1);
}

let rewritten = 0;
let missing = 0;
for (const file of files) {
    const html = readFileSync(file, 'utf8');
    if (html.includes(ES_TAG)) {
        writeFileSync(file, html.replace(ES_TAG, EN_TAG));
        rewritten += 1;
    } else if (!html.includes(EN_TAG)) {
        console.error(`${path.relative(ROOT, file)}: no ${ES_TAG}> nor ${EN_TAG}>`);
        missing += 1;
    }
}

if (missing) process.exit(1);
console.log(`setHtmlLang: lang="en" on ${rewritten} file(s) under out/en/`);
