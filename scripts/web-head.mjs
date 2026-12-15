// Keep Expo's generated entry scripts and CSS. Fail the build on unexpected template changes.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../dist/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', root), 'utf8'));
const file = new URL('index.html', root);
const html = readFileSync(file, 'utf8');
const viewport = /<meta name="viewport"[^>]*>/g;
if (html.match(viewport)?.length !== 1 || html.includes('rel="manifest"')) {
  throw new Error('Review the Expo HTML head before publishing.');
}
const head = [
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
  '<link rel="manifest" href="/manifest.webmanifest">',
  '<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">',
  '<link rel="icon" type="image/png" sizes="192x192" href="/icons/fridge-192.png">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
  '<meta name="apple-mobile-web-app-title" content="' + manifest.short_name + '">',
  '<meta name="theme-color" content="' + manifest.theme_color + '">',
  '<style>html,body { background-color:' +
    manifest.background_color +
    ' } @supports (height:100dvh) { body { height:100dvh } }</style>',
].join('\n    ');
writeFileSync(
  file,
  html.replace('<html lang="en">', '<html lang="' + manifest.lang + '">').replace(viewport, head),
);
