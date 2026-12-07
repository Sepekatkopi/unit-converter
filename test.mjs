/**
 * Tests for unit-converter (index.html).
 * Extracts the inline <script> from index.html, runs it in Node, and
 * checks the pure `convert` function plus the page structure.
 *
 * Run: `node test.mjs`
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const html = readFileSync(path.join(__dirname, 'index.html'), 'utf8');

let passed = 0;
let failed = 0;

function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed++;
    console.log(`FAIL: ${name} — ${err.message}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function approx(actual, expected, tol = 1e-9) {
  assert(
    Math.abs(actual - expected) <= tol,
    `expected ${expected}, got ${actual}`
  );
}

// ---- Extract and run the inline script ----
const match = html.match(/<script>([\s\S]*?)<\/script>/);
assert(match, 'no inline <script> found in index.html');
const sandbox = { module: { exports: {} }, console };
vm.createContext(sandbox);
vm.runInContext(match[1], sandbox);
const { convert, CATEGORIES } = sandbox.module.exports;
assert(typeof convert === 'function', 'convert() not exported');

// ---- Length ----
check('1 km = 1000 m', () => approx(convert(1, 'km', 'm', 'length'), 1000));
check('100 cm = 1 m', () => approx(convert(100, 'cm', 'm', 'length'), 1));
check('12 in = 1 ft', () => approx(convert(12, 'in', 'ft', 'length'), 1));
check('1 mi = 1.609344 km', () => approx(convert(1, 'mi', 'km', 'length'), 1.609344));
check('1 yd = 0.9144 m', () => approx(convert(1, 'yd', 'm', 'length'), 0.9144));
check('1000 mm = 1 m', () => approx(convert(1000, 'mm', 'm', 'length'), 1));

// ---- Weight ----
check('1 kg = 1000 g', () => approx(convert(1, 'kg', 'g', 'weight'), 1000));
check('16 oz = 1 lb', () => approx(convert(16, 'oz', 'lb', 'weight'), 1, 1e-9));
check('1 lb = 453.59237 g', () => approx(convert(1, 'lb', 'g', 'weight'), 453.59237, 1e-6));
check('1 t = 1000 kg', () => approx(convert(1, 't', 'kg', 'weight'), 1000));
check('500 mg = 0.5 g', () => approx(convert(500, 'mg', 'g', 'weight'), 0.5));

// ---- Temperature ----
check('0 C = 32 F', () => approx(convert(0, 'C', 'F', 'temperature'), 32));
check('100 C = 212 F', () => approx(convert(100, 'C', 'F', 'temperature'), 212));
check('0 C = 273.15 K', () => approx(convert(0, 'C', 'K', 'temperature'), 273.15));
check('-40 C = -40 F', () => approx(convert(-40, 'C', 'F', 'temperature'), -40));
check('32 F = 0 C', () => approx(convert(32, 'F', 'C', 'temperature'), 0));
check('273.15 K = 0 C', () => approx(convert(273.15, 'K', 'C', 'temperature'), 0));
check('0 K = -273.15 C', () => approx(convert(0, 'K', 'C', 'temperature'), -273.15));

// ---- Errors ----
check('unknown unit throws', () => {
  let threw = false;
  try { convert(1, 'parsec', 'm', 'length'); } catch { threw = true; }
  assert(threw, 'should throw for unknown unit');
});
check('unknown category throws', () => {
  let threw = false;
  try { convert(1, 'm', 'km', 'volume'); } catch { threw = true; }
  assert(threw, 'should throw for unknown category');
});

// ---- Page structure ----
check('page has title, tabs, inputs and selects', () => {
  assert(html.includes('<title>Unit Converter</title>'), 'missing title');
  assert(html.includes('id="tabs"'), 'missing tabs');
  assert(html.includes('id="value"'), 'missing value input');
  assert(html.includes('id="from"'), 'missing from select');
  assert(html.includes('id="to"'), 'missing to select');
  assert(html.includes('id="result"'), 'missing result area');
  assert(html.includes('data-category="length"'), 'missing length tab');
  assert(html.includes('data-category="weight"'), 'missing weight tab');
  assert(html.includes('data-category="temperature"'), 'missing temperature tab');
});
check('three categories defined', () => {
  assert(Object.keys(CATEGORIES).length === 3, 'expected 3 categories');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
