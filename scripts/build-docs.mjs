import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const docsDir = path.resolve(rootDir, 'docs');
const assetsDir = path.resolve(distDir, 'assets');

const distHtml = fs.readFileSync(path.resolve(distDir, 'index.html'), 'utf8');
const assetFiles = fs.readdirSync(assetsDir);
const jsFile = assetFiles.find((f) => f.endsWith('.js'));
const cssFile = assetFiles.find((f) => f.endsWith('.css'));

if (!jsFile || !cssFile) {
  throw new Error('Could not find built JS/CSS assets in dist/assets');
}

const rawJs = fs.readFileSync(path.resolve(assetsDir, jsFile), 'utf8');
const rawCss = fs.readFileSync(path.resolve(assetsDir, cssFile), 'utf8');

const transformed = esbuild.transformSync(rawJs, {
  format: 'iife',
  target: ['es2020', 'safari15'],
  minify: true,
});

const safeCss = rawCss.replace(/<\/style/gi, '<\\/style');
const safeJs = transformed.code.replace(/<\/script/gi, '<\\/script');

let singleHtml = distHtml
  .replace(/<script[^>]*type="module"[^>]*><\/script>/gi, '')
  .replace(/<link[^>]*rel="stylesheet"[^>]*>/gi, '')
  .replace('</head>', `  <style>\n${safeCss}\n  </style>\n  </head>`)
  .replace('</body>', `  <script>\n${safeJs}\n  </script>\n  </body>`);

fs.rmSync(docsDir, { recursive: true, force: true });
fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.resolve(docsDir, 'index.html'), singleHtml, 'utf8');
fs.writeFileSync(path.resolve(docsDir, '.nojekyll'), '', 'utf8');

console.log(
  `Built self-contained docs/index.html (${Math.round(singleHtml.length / 1024)} KB)`
);
