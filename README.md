# Logic Foundry

**From Binary to Building Your Own Computer** — an interactive digital logic course and visual circuit laboratory built with HTML5, CSS3, and Vanilla JavaScript. Runs 100% client-side with zero backend dependencies.

## What You Can Do

- **Learn from Absolute Zero (Modules 00–10):**
  - **00. Foundations:** Electricity, analog vs. digital noise immunity, logical HIGH/LOW abstractions, Boolean algebra, and transistor switches.
  - **01. Binary Fundamentals:** Bits, bytes, place values, live decimal/binary/hex converter, and conversion practice.
  - **02. Logic Gates:** Individual labs, ANSI symbols, truth tables, and real-world examples for `NOT`, `AND`, `OR`, `NAND`, `NOR`, `XOR`, and `XNOR`.
  - **03. Circuit Lab:** Drag-and-drop SVG circuit builder supporting mouse and touch, live signal flow, fan-out, conflict detection, and circular-dependency warnings.
  - **04. Truth Tables & Boolean Logic:** Boolean identities, De Morgan's Laws, automatic truth-table & expression generation (up to 6 inputs), and a Circuit Equivalence Comparator.
  - **05–06. Binary Adders:** Interactive Half Adder and Full Adder circuits with step-by-step carry flow traces.
  - **07. Combinational Components:** Interactive 2-to-1 Mux, 4-to-1 Mux, 2-to-4 Decoder, 4-to-2 Priority Encoder, and 2-Bit Magnitude Comparator.
  - **08. Sequential Logic & Memory:** Timing waveforms, manual/auto clock controls, NOR SR Latch (with forbidden `S=1, R=1` detection), Clocked D Flip-Flop, 4-Bit Register, and 4-Bit Counter.
  - **09. 4-Bit ALU:** Supports `ADD`, `SUB`, `AND`, `OR`, `XOR`, `NOT`, and `COMPARE` with `Carry`, `Zero`, `Sign`, and `Overflow` flags.
  - **10. From Gates to a Computer:** 7-layer hardware stack ending in a step-by-step Fetch-Decode-Execute CPU simulator.
- **10 Guided Workbenches:** Load real circuits (`AND`, `NAND-NOT`, `XOR`, `Half Adder`, `Full Adder`, `2:1 Mux`, `SR Latch`, `D Flip-Flop`, `4-Bit Ripple-Carry Adder`, `4-Bit ALU`) into the editor with component highlights and wire notes.
- **10 Build-and-Verify Challenges:** Construct circuits under real gate constraints with progressive hints and automated truth-table verification.
- **Save, Export & Import:** Saves progress, challenge completions, and custom circuits in `localStorage`, with strict schema-validated `.json` export and import.

## Project Structure

```text
├── index.html                   # Application shell & 3-zone header
├── vite.config.ts               # Relative-base (./) Vite config for GitHub Pages
├── .github/workflows/deploy.yml # Automatic GitHub Pages CI/CD workflow
└── src/
    ├── main.js                  # Router, views, storage modal, and progress state
    ├── styles/main.css          # Laboratory CSS3 theme & responsive layout
    ├── engine/logicEngine.js    # Simulation, cycle detection, truth tables & simplifier
    ├── storage/storage.js       # localStorage persistence & JSON schema validator
    ├── components/
    │   ├── circuitEditor.js     # Interactive SVG drag-and-drop circuit workspace
    │   ├── svgSymbols.js        # IEEE/ANSI logic gate symbols
    │   ├── labsPartA.js         # Interactive labs for Modules 00–05
    │   └── labsPartB.js         # Interactive labs for Modules 06–10
    └── data/
        ├── curriculumModules.js # Curriculum structure & 7-gate reference data
        ├── presets.js           # 10 prebuilt workbench circuits
        └── challenges.js        # 10 guided build challenges & verifiers
```

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Deploy to GitHub Pages

### Option 1: Automatic Deployment (Included Workflow)

1. Push this repository to GitHub on the `main` branch.
2. In your GitHub repository, open **Settings -> Pages**.
3. Under **Build and deployment -> Source**, choose **GitHub Actions**.
4. Every push to `main` automatically runs `.github/workflows/deploy.yml`, builds `dist/`, and publishes the site.

### Option 2: Manual Build

```bash
npm run build
```

Upload the contents of the generated `dist/` folder to your `gh-pages` branch or any static host. All asset paths use relative URLs (`base: './'`), so it works cleanly at both root domains and `/<repo-name>/` subpaths.
