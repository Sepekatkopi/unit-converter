# unit-converter

A single-page unit converter that works offline. Open `index.html` in any
browser — no build step, no network, no dependencies.

## What it converts

- **Length:** mm, cm, m, km, in, ft, yd, mi
- **Weight:** mg, g, kg, oz, lb, t
- **Temperature:** °C, °F, K

## Usage

Just open `index.html` in a browser (double-click it, or serve it with any
static server). Pick a category, type a value, choose the units, and the
result updates live. The ⇄ button swaps the from/to units.

Length and weight convert through a base unit (meter / gram) with exact
factors. Temperature uses the exact formulas (°F = °C × 9/5 + 32,
K = °C + 273.15).

## Test

```sh
node test.mjs
```

The test extracts the page's own script and checks the conversion math
against known values (1 km = 1000 m, 0 °C = 32 °F, 16 oz = 1 lb, …).

## License

MIT — see [LICENSE](LICENSE).
