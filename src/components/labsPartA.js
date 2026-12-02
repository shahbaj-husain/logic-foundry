import { GATE_LESSONS } from '../data/curriculumModules.js';
import { WORKBENCH_PRESETS } from '../data/presets.js';
import { compareCircuits, generateTruthTable } from '../engine/logicEngine.js';
import { createCircuitEditor, escapeHtml } from './circuitEditor.js';
import { renderGateGlyphMarkup } from './svgSymbols.js';

export function renderModulePartA(moduleId, container, ctx) {
  switch (moduleId) {
    case 'mod-0':
      return renderMod0(container);
    case 'mod-1':
      return renderMod1(container);
    case 'mod-2':
      return renderMod2(container);
    case 'mod-3':
      return renderMod3(container, ctx);
    case 'mod-4':
      return renderMod4(container, ctx);
    case 'mod-5':
      return renderMod5(container, ctx);
    default:
      return null;
  }
}

/* =========================================================================
 * MODULE 0: FOUNDATIONS — FROM ELECTRICITY TO 0 & 1
 * ========================================================================= */
function renderMod0(container) {
  let noisePct = 15;
  let transistorGate = 0;
  let logicFamily = 'cmos33';

  const families = {
    ttl5: { name: '5V TTL (Classic 1970s Chips)', lowRange: '0.0V – 0.8V', highRange: '2.0V – 5.0V', vHigh: '5.0V', vLow: '0.2V' },
    cmos33: { name: '3.3V CMOS (Modern Microcontrollers)', lowRange: '0.0V – 0.8V', highRange: '2.0V – 3.3V', vHigh: '3.3V', vLow: '0.05V' },
    cpu11: { name: '1.1V FinFET (Modern CPUs)', lowRange: '0.0V – 0.3V', highRange: '0.8V – 1.1V', vHigh: '1.1V', vLow: '0.02V' }
  };

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">1. Electricity, Signals, and Why Computers Use 0 and 1</h2>
      <p><strong>Electricity</strong> is the movement of electric charge (electrons) through conductive paths such as copper traces or silicon channels. By itself, electricity is just energy—to process information, engineers turn electricity into a <strong>signal</strong>: a voltage or current that changes over time to carry a message.</p>
      <div class="concept-grid">
        <div class="concept-card">
          <h4>Analog Signals (Continuous)</h4>
          <p>An analog voltage can take <em>any</em> value smoothly over a range (for example, 1.42V, 1.43V, 2.87V). Audio microphones and dimmer knobs are analog. Even tiny amounts of electrical interference alter the exact value.</p>
        </div>
        <div class="concept-card">
          <h4>Digital Signals (Discrete)</h4>
          <p>A digital signal ignores minor voltage fluctuations and recognizes only <strong>two discrete bands</strong>: <strong>LOW (0)</strong> and <strong>HIGH (1)</strong>. Because there is a wide safety gap between LOW and HIGH, computers can reject noise and copy data billions of times without error.</p>
        </div>
      </div>
      <div class="callout-panel">
        <strong>Important Engineering Fact about HIGH and LOW:</strong> In digital logic simulators, <strong>0 (LOW)</strong> and <strong>1 (HIGH)</strong> are <em>logical abstractions</em>, not fixed physical voltages. Logical 0 does <em>not</em> always mean literally 0.00 volts (for example, up to 0.8V still counts as LOW in 5V TTL), and logical 1 varies by chip technology (5V, 3.3V, 1.8V, or ~1.0V inside modern processors). Logic Foundry simulates pure digital logic behavior rather than analog circuit physics.
      </div>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Interactive Lab: Analog vs. Digital Noise Immunity</span>
          <label style="display:flex;align-items:center;gap:10px;font-size:0.875rem;">
            <span>Electrical Noise: <strong class="mono" id="m0-noise-val">15%</strong></span>
            <input type="range" id="m0-noise-slider" min="0" max="45" value="15" />
          </label>
        </div>
        <div id="m0-waveform-mount"></div>
        <p style="font-size:0.875rem;margin-top:10px;" id="m0-noise-note"></p>
      </div>
    </div>

    <div class="lesson-section prose-block">
      <h2 class="section-title">2. Binary Digits, Boolean Algebra, and Transistor Switches</h2>
      <p>A <strong>binary digit</strong> (shortened to <strong>bit</strong>) is the smallest unit of digital information: it holds either <code>0</code> or <code>1</code>. In 1854, mathematician George Boole created <strong>Boolean algebra</strong>—a branch of mathematics where variables take only truth values (<code>FALSE</code> = <code>0</code>, <code>TRUE</code> = <code>1</code>) and combine through logical operations like <code>AND</code>, <code>OR</code>, and <code>NOT</code>.</p>
      <p>Hardware brings Boolean algebra to life using <strong>transistors</strong>—microscopic semiconductor switches with no moving parts. Applying a small control signal to a transistor's <em>Gate</em> terminal allows or blocks current between its other two terminals. By wiring just a few transistors together, engineers build physical <strong>logic gates</strong>.</p>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Interactive Lab: Transistor Switch &amp; Logic Voltage Bands</span>
          <select id="m0-family-select" class="select-input" style="width:auto;min-height:36px;">
            <option value="ttl5">5V TTL Logic</option>
            <option value="cmos33" selected>3.3V CMOS Logic</option>
            <option value="cpu11">1.1V Modern CPU</option>
          </select>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;">
          <div>
            <div style="font-size:0.8125rem;color:var(--text-muted);margin-bottom:6px;">Transistor Gate Control</div>
            <button type="button" id="m0-tx-btn" class="bit-switch" style="min-width:120px;">
              <span class="bit-switch-value" id="m0-tx-val">0</span>
              <span class="bit-switch-label" id="m0-tx-lbl">GATE LOW (OFF)</span>
            </button>
          </div>
          <div id="m0-tx-diagram" style="flex:1;min-width:260px;"></div>
        </div>
      </div>
    </div>
  `;

  const slider = container.querySelector('#m0-noise-slider');
  const noiseValEl = container.querySelector('#m0-noise-val');
  const waveMount = container.querySelector('#m0-waveform-mount');
  const noiseNote = container.querySelector('#m0-noise-note');
  const familySelect = container.querySelector('#m0-family-select');
  const txBtn = container.querySelector('#m0-tx-btn');
  const txVal = container.querySelector('#m0-tx-val');
  const txLbl = container.querySelector('#m0-tx-lbl');
  const txDiagram = container.querySelector('#m0-tx-diagram');

  function renderWaveform() {
    noiseValEl.textContent = `${noisePct}%`;
    const amp = (noisePct / 100) * 32;
    const ptsAnalog = [];
    const ptsDigitalNoisy = [];
    const ptsDigitalClean = [];
    const bits = [0, 1, 1, 0, 1, 0];

    for (let x = 0; x <= 600; x += 6) {
      const t = x / 600;
      const jitter = Math.sin(x * 0.43) * amp * 0.65 + Math.cos(x * 0.91) * amp * 0.35;
      const ay = 55 - Math.sin(t * Math.PI * 4) * 30 + jitter;
      ptsAnalog.push(`${x},${ay.toFixed(1)}`);

      const bitIdx = Math.min(bits.length - 1, Math.floor(t * bits.length));
      const b = bits[bitIdx];
      const baseY = b ? 22 : 82;
      ptsDigitalNoisy.push(`${x},${(baseY + jitter).toFixed(1)}`);
      ptsDigitalClean.push(`${x},${baseY}`);
    }

    waveMount.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;">
        <div class="waveform-box">
          <div style="font-size:0.8125rem;font-weight:600;margin-bottom:6px;">Analog Signal + Noise (Corrupted)</div>
          <svg viewBox="0 0 600 110" width="100%" height="96">
            <line x1="0" y1="55" x2="600" y2="55" stroke="#e2e8f0" stroke-dasharray="4 4"/>
            <polyline points="${ptsAnalog.join(' ')}" fill="none" stroke="#d97706" stroke-width="2.2"/>
          </svg>
        </div>
        <div class="waveform-box">
          <div style="font-size:0.8125rem;font-weight:600;margin-bottom:6px;">Digital Signal (Gray = Noisy Wire, Blue = Clean 0/1 Recovery)</div>
          <svg viewBox="0 0 600 110" width="100%" height="96">
            <line x1="0" y1="52" x2="600" y2="52" stroke="#cbd5e1" stroke-dasharray="4 4"/>
            <polyline points="${ptsDigitalNoisy.join(' ')}" fill="none" stroke="#94a3b8" stroke-width="1.6"/>
            <polyline points="${ptsDigitalClean.join(' ')}" fill="none" stroke="#0284c7" stroke-width="2.5"/>
          </svg>
        </div>
      </div>
    `;

    noiseNote.textContent =
      noisePct <= 30
        ? `At ${noisePct}% noise, the analog signal values are visibly distorted, whereas the digital receiver cleanly snaps every sample back to exact 0 (LOW) or 1 (HIGH) because the signal stays clear of the middle threshold.`
        : `At ${noisePct}% heavy noise, analog data is severely degraded; even digital logic must work harder near the forbidden middle zone—which is why real hardware uses strict voltage noise margins!`;
  }

  function renderTransistor() {
    const fam = families[logicFamily];
    txBtn.classList.toggle('is-high', transistorGate === 1);
    txVal.textContent = String(transistorGate);
    txLbl.textContent = transistorGate ? 'GATE HIGH (ON)' : 'GATE LOW (OFF)';

    // Simple NMOS Inverter model: when Gate=1, transistor conducts output to GND (LOW 0); when Gate=0, pull-up keeps output HIGH 1
    const outputBit = transistorGate ? 0 : 1;
    const outVolt = outputBit ? fam.vHigh : fam.vLow;

    txDiagram.innerHTML = `
      <div style="background:var(--bg-surface);border:1px solid var(--border-soft);border-radius:8px;padding:14px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-bottom:10px;">
          <span class="mono" style="font-size:0.8125rem;">Family: <strong>${escapeHtml(fam.name)}</strong></span>
          <span class="signal-readout ${outputBit ? 'is-high' : ''}">Inverted Output: ${outputBit} (${outputBit ? 'HIGH' : 'LOW'} ~ ${outVolt})</span>
        </div>
        <p style="font-size:0.84rem;margin-bottom:8px;">
          ${
            transistorGate
              ? `<strong>Switch Closed (Conducting):</strong> The HIGH signal (${fam.vHigh}) at the transistor Gate opens a conductive channel to ground, pulling the output down to ${fam.vLow} (Logical 0).`
              : `<strong>Switch Open (Blocking):</strong> With LOW (${fam.vLow}) at the Gate, the transistor blocks current to ground, so the supply pulls the output to ${fam.vHigh} (Logical 1).`
          }
        </p>
        <div class="mono" style="font-size:0.78rem;color:var(--text-muted);">
          LOW band: ${fam.lowRange} · Undefined transition gap · HIGH band: ${fam.highRange}
        </div>
      </div>
    `;
  }

  slider.addEventListener('input', () => {
    noisePct = Number(slider.value);
    renderWaveform();
  });

  familySelect.addEventListener('change', () => {
    logicFamily = familySelect.value;
    renderTransistor();
  });

  txBtn.addEventListener('click', () => {
    transistorGate = transistorGate ? 0 : 1;
    renderTransistor();
  });

  renderWaveform();
  renderTransistor();
}

/* =========================================================================
 * MODULE 1: BINARY FUNDAMENTALS
 * ========================================================================= */
function renderMod1(container) {
  let bits = [0, 0, 1, 0, 1, 0, 1, 0]; // 42
  let challengeMode = 'dec2bin';
  let challengeTarget = 29;
  let challengeStreak = 0;

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">1. Bits, Bytes, and Binary Place Values</h2>
      <p>In everyday decimal (base-10), each digit column multiplies by powers of 10 (1, 10, 100, 1000). In <strong>binary</strong> (base-2), each column multiplies by powers of <strong>2</strong>: 1, 2, 4, 8, 16, 32, 64, 128.</p>
      <p>Eight bits grouped together form a <strong>byte</strong>—capable of representing integers from <code>0</code> (<code>00000000</code>) up to <code>255</code> (<code>11111111</code>). In Boolean logic, a single bit can also represent a <strong>Boolean variable</strong> (<code>A = 0</code> or <code>A = 1</code>), whose behavior across all inputs is summarized in a <strong>truth table</strong>.</p>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Interactive 8-Bit Byte &amp; Place Value Lab</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn-secondary btn-sm" id="m1-zero">All 0</button>
            <button type="button" class="btn-secondary btn-sm" id="m1-ones">All 1 (255)</button>
          </div>
        </div>
        <div class="bit-row" id="m1-bit-row"></div>
        <div id="m1-readout" style="margin-top:16px;padding:14px;background:var(--bg-surface);border:1px solid var(--border-soft);border-radius:8px;"></div>
      </div>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Live Decimal &harr; Binary Converter</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
          <div>
            <label for="m1-dec-in" style="display:block;font-size:0.8125rem;font-weight:600;margin-bottom:6px;">Decimal (0 – 255)</label>
            <input id="m1-dec-in" type="number" min="0" max="255" class="text-input mono" value="42" />
          </div>
          <div>
            <label for="m1-bin-in" style="display:block;font-size:0.8125rem;font-weight:600;margin-bottom:6px;">8-Bit Binary</label>
            <input id="m1-bin-in" type="text" maxlength="8" class="text-input mono" value="00101010" />
          </div>
        </div>
        <div id="m1-conv-steps" class="mono" style="margin-top:12px;font-size:0.8125rem;color:var(--text-secondary);"></div>
      </div>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Binary Conversion Practice</span>
          <span class="mono" style="font-size:0.8125rem;" id="m1-streak">Streak: 0</span>
        </div>
        <p id="m1-chal-prompt" style="font-weight:600;margin-bottom:10px;"></p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <input id="m1-chal-ans" type="text" class="text-input mono" style="max-width:220px;" placeholder="Enter answer..." />
          <button type="button" class="btn-accent btn-sm" id="m1-chal-check">Check Answer</button>
          <button type="button" class="btn-secondary btn-sm" id="m1-chal-next">New Problem</button>
        </div>
        <div id="m1-chal-feedback" style="margin-top:10px;font-size:0.875rem;"></div>
      </div>
    </div>
  `;

  const bitRow = container.querySelector('#m1-bit-row');
  const readout = container.querySelector('#m1-readout');
  const decIn = container.querySelector('#m1-dec-in');
  const binIn = container.querySelector('#m1-bin-in');
  const convSteps = container.querySelector('#m1-conv-steps');

  function getValue() {
    return bits.reduce((acc, b, idx) => acc + (b ? 1 << (7 - idx) : 0), 0);
  }

  function setValue(val) {
    const clamped = Math.max(0, Math.min(255, Math.floor(val || 0)));
    for (let i = 0; i < 8; i++) {
      bits[i] = (clamped >> (7 - i)) & 1;
    }
  }

  function renderBits() {
    const weights = [128, 64, 32, 16, 8, 4, 2, 1];
    bitRow.innerHTML = bits
      .map(
        (b, i) => `
      <button type="button" class="bit-switch ${b ? 'is-high' : ''}" data-bit-idx="${i}">
        <span class="bit-switch-value">${b}</span>
        <span class="bit-switch-label">2^${7 - i} (${weights[i]})</span>
      </button>`
      )
      .join('');

    bitRow.querySelectorAll('[data-bit-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-bit-idx'));
        bits[idx] = bits[idx] ? 0 : 1;
        renderBits();
      });
    });

    const val = getValue();
    const binStr = bits.join('');
    const hexStr = val.toString(16).toUpperCase().padStart(2, '0');
    const activeTerms = weights.filter((_, i) => bits[i] === 1);
    const sumExpr = activeTerms.length ? activeTerms.join(' + ') : '0';

    decIn.value = String(val);
    binIn.value = binStr;

    readout.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:20px;align-items:baseline;">
        <div><span style="font-size:0.75rem;color:var(--text-muted);">DECIMAL</span><div class="mono" style="font-size:1.5rem;font-weight:700;color:var(--accent-primary);">${val}</div></div>
        <div><span style="font-size:0.75rem;color:var(--text-muted);">BINARY (8-BIT)</span><div class="mono" style="font-size:1.5rem;font-weight:700;">${binStr}</div></div>
        <div><span style="font-size:0.75rem;color:var(--text-muted);">HEXADECIMAL</span><div class="mono" style="font-size:1.5rem;font-weight:700;">0x${hexStr}</div></div>
      </div>
      <div class="mono" style="font-size:0.8125rem;color:var(--text-secondary);margin-top:8px;">Place Value Sum: ${sumExpr} = ${val}</div>
    `;
    convSteps.textContent = `Active weights: ${sumExpr} = ${val} (10) = ${binStr} (2)`;
  }

  container.querySelector('#m1-zero').addEventListener('click', () => {
    setValue(0);
    renderBits();
  });
  container.querySelector('#m1-ones').addEventListener('click', () => {
    setValue(255);
    renderBits();
  });

  decIn.addEventListener('input', () => {
    const n = parseInt(decIn.value, 10);
    if (!Number.isNaN(n)) {
      setValue(n);
      renderBits();
    }
  });

  binIn.addEventListener('input', () => {
    const clean = binIn.value.replace(/[^01]/g, '').slice(0, 8);
    if (clean.length > 0) {
      setValue(parseInt(clean, 2));
      renderBits();
    }
  });

  // Challenge generator
  const chalPrompt = container.querySelector('#m1-chal-prompt');
  const chalAns = container.querySelector('#m1-chal-ans');
  const chalFeedback = container.querySelector('#m1-chal-feedback');
  const streakEl = container.querySelector('#m1-streak');

  function nextChallenge() {
    challengeMode = Math.random() > 0.5 ? 'dec2bin' : 'bin2dec';
    challengeTarget = Math.floor(Math.random() * 63) + 1;
    const bin = challengeTarget.toString(2).padStart(6, '0');
    chalPrompt.textContent =
      challengeMode === 'dec2bin'
        ? `Convert decimal ${challengeTarget} into binary:`
        : `Convert binary ${bin} into decimal:`;
    chalAns.value = '';
    chalFeedback.innerHTML = '';
  }

  container.querySelector('#m1-chal-check').addEventListener('click', () => {
    const raw = chalAns.value.trim();
    if (!raw) return;
    let correct = false;
    if (challengeMode === 'dec2bin') {
      correct = /^[01]+$/.test(raw) && parseInt(raw, 2) === challengeTarget;
    } else {
      correct = /^\d+$/.test(raw) && parseInt(raw, 10) === challengeTarget;
    }
    if (correct) {
      challengeStreak++;
      streakEl.textContent = `Streak: ${challengeStreak}`;
      chalFeedback.innerHTML = `<span class="signal-readout is-success">Correct! ${challengeTarget} in binary is ${challengeTarget.toString(2).padStart(6, '0')}.</span>`;
    } else {
      challengeStreak = 0;
      streakEl.textContent = `Streak: 0`;
      chalFeedback.innerHTML = `<span class="signal-readout is-error">Not quite. Hint: break ${challengeTarget} into powers of 2 (32, 16, 8, 4, 2, 1).</span>`;
    }
  });

  container.querySelector('#m1-chal-next').addEventListener('click', nextChallenge);

  renderBits();
  nextChallenge();
}

/* =========================================================================
 * MODULE 2: INTRODUCTION TO LOGIC GATES (ALL 7 GATES INDIVIDUALLY)
 * ========================================================================= */
function renderMod2(container) {
  let activeGateIdx = 0;
  let inA = 0;
  let inB = 0;

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">The 7 Core Digital Logic Gates</h2>
      <p>Select any logic gate below to study its definition, purpose, IEEE/ANSI symbol, Boolean expression, real-world application, truth table, and live interactive experiment.</p>
    </div>
    <div class="segmented-bar" id="m2-tabs" style="margin-bottom:20px;"></div>
    <div id="m2-gate-body"></div>
  `;

  const tabsEl = container.querySelector('#m2-tabs');
  const bodyEl = container.querySelector('#m2-gate-body');

  function renderTabs() {
    tabsEl.innerHTML = GATE_LESSONS.map(
      (g, i) => `<button type="button" class="segmented-btn ${i === activeGateIdx ? 'is-active' : ''}" data-gidx="${i}">${g.type}</button>`
    ).join('');
    tabsEl.querySelectorAll('[data-gidx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGateIdx = Number(btn.getAttribute('data-gidx'));
        renderTabs();
        renderGateBody();
      });
    });
  }

  function renderGateBody() {
    const g = GATE_LESSONS[activeGateIdx];
    const inputsVec = g.inputs.length === 1 ? [inA] : [inA, inB];
    const out = g.fn(inputsVec);

    const rowsCount = 1 << g.inputs.length;
    const ttRows = [];
    for (let m = 0; m < rowsCount; m++) {
      const vec = g.inputs.length === 1 ? [m] : [(m >> 1) & 1, m & 1];
      const res = g.fn(vec);
      const isCurrent = vec.every((v, idx) => v === inputsVec[idx]);
      ttRows.push(`
        <tr class="${isCurrent ? 'is-active-row' : ''}">
          ${vec.map((v) => `<td class="val-${v}">${v}</td>`).join('')}
          <td class="val-${res}">${res}</td>
        </tr>
      `);
    }

    bodyEl.innerHTML = `
      <div class="lab-panel" style="margin-top:0;">
        <div class="lab-panel-header">
          <div>
            <h3 class="lab-panel-title">${escapeHtml(g.name)}</h3>
            <div class="mono" style="font-size:0.875rem;color:var(--accent-primary);margin-top:2px;">Boolean Expression: ${escapeHtml(g.expr)}</div>
          </div>
          <div>${renderGateGlyphMarkup(g.type, 88, 52, out === 1)}</div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;margin-bottom:20px;">
          <div>
            <div style="font-size:0.8125rem;font-weight:600;color:var(--text-muted);margin-bottom:8px;">Interactive Experiment</div>
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:16px;background:var(--bg-surface);border:1px solid var(--border-soft);border-radius:8px;">
              <button type="button" class="bit-switch ${inA ? 'is-high' : ''}" id="m2-btn-a">
                <span class="bit-switch-value">${inA}</span>
                <span class="bit-switch-label">Input A</span>
              </button>
              ${
                g.inputs.length > 1
                  ? `<button type="button" class="bit-switch ${inB ? 'is-high' : ''}" id="m2-btn-b">
                      <span class="bit-switch-value">${inB}</span>
                      <span class="bit-switch-label">Input B</span>
                    </button>`
                  : ''
              }
              <span class="mono" style="font-weight:600;">&rarr;</span>
              <div class="signal-readout ${out ? 'is-high' : ''}" style="padding:12px 16px;font-size:1rem;">
                Output Q = ${out} (${out ? 'HIGH' : 'LOW'})
              </div>
            </div>
            <p style="margin-top:10px;font-size:0.875rem;font-weight:500;color:var(--text-primary);">${escapeHtml(g.explain(inputsVec, out))}</p>
          </div>

          <div>
            <div style="font-size:0.8125rem;font-weight:600;color:var(--text-muted);margin-bottom:8px;">Truth Table (Highlighted Row = Current Inputs)</div>
            <div class="table-scroll">
              <table class="truth-table">
                <thead>
                  <tr>
                    ${g.inputs.map((inp) => `<th>${inp}</th>`).join('')}
                    <th class="col-output">Output Q</th>
                  </tr>
                </thead>
                <tbody>${ttRows.join('')}</tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="concept-grid">
          <div class="concept-card">
            <h4>Definition &amp; How It Works</h4>
            <p>${escapeHtml(g.definition)}</p>
            <p>${escapeHtml(g.how)}</p>
          </div>
          <div class="concept-card">
            <h4>Why It Exists</h4>
            <p>${escapeHtml(g.why)}</p>
          </div>
          <div class="concept-card">
            <h4>Real-World Use &amp; Analogy</h4>
            <p><strong>Hardware use:</strong> ${escapeHtml(g.realWorld)}</p>
            <p><strong>Analogy:</strong> ${escapeHtml(g.analogy)}</p>
          </div>
        </div>
      </div>
    `;

    bodyEl.querySelector('#m2-btn-a').addEventListener('click', () => {
      inA = inA ? 0 : 1;
      renderGateBody();
    });
    const btnB = bodyEl.querySelector('#m2-btn-b');
    if (btnB) {
      btnB.addEventListener('click', () => {
        inB = inB ? 0 : 1;
        renderGateBody();
      });
    }
  }

  renderTabs();
  renderGateBody();
}

/* =========================================================================
 * MODULE 3: BUILD YOUR OWN CIRCUITS (EMBEDDED LIVE CIRCUIT EDITOR)
 * ========================================================================= */
function renderMod3(container, ctx) {
  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">Interactive Circuit Building Laboratory</h2>
      <p>Drag components from the toolbox onto the grid (or click a component to place it). Drag from an output pin (right) to an input pin (left) to connect wires. Blue wires indicate <strong>1 (HIGH)</strong>; gray wires indicate <strong>0 (LOW)</strong>.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <button type="button" class="btn-accent btn-sm" id="m3-open-full">Open Full-Screen Circuit Lab</button>
        <button type="button" class="btn-secondary btn-sm" id="m3-load-starter">Load Starter Example (2-Input Gate)</button>
      </div>
    </div>
    <div id="m3-editor-mount" style="border:1px solid var(--border-hairline);border-radius:8px;overflow:hidden;"></div>
  `;

  const mount = container.querySelector('#m3-editor-mount');
  const editor = createCircuitEditor(mount, {
    initialCircuit: ctx.getWorkspaceCircuit(),
    onChange: (c) => ctx.setWorkspaceCircuit(c)
  });

  container.querySelector('#m3-open-full').addEventListener('click', () => {
    ctx.navigateTo('sandbox');
  });
  container.querySelector('#m3-load-starter').addEventListener('click', () => {
    editor.loadCircuit(WORKBENCH_PRESETS[0].circuit);
  });

  return () => editor.destroy();
}

/* =========================================================================
 * MODULE 4: TRUTH TABLES, BOOLEAN LOGIC & EQUIVALENCE COMPARATOR
 * ========================================================================= */
function renderMod4(container, ctx) {
  let dmA = 0;
  let dmB = 0;
  let cmpA = 'workspace';
  let cmpB = 'preset-xor';

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">1. Boolean Rules, De Morgan's Laws &amp; Simplification</h2>
      <p>Every combinational circuit corresponds to a <strong>Boolean expression</strong> and a unique <strong>truth table</strong>. Simplifying Boolean algebra eliminates redundant gates, making chips smaller, faster, and lower power.</p>
      <div class="concept-grid">
        <div class="concept-card">
          <h4>Fundamental Identities</h4>
          <p class="mono" style="font-size:0.84rem;">A · 1 = A &nbsp;&nbsp;|&nbsp;&nbsp; A + 0 = A<br/>A · 0 = 0 &nbsp;&nbsp;|&nbsp;&nbsp; A + 1 = 1<br/>A · A' = 0 &nbsp;|&nbsp;&nbsp; A + A' = 1<br/>(A')' = A (Double Negation)</p>
        </div>
        <div class="concept-card">
          <h4>De Morgan's Laws</h4>
          <p class="mono" style="font-size:0.84rem;">(A · B)' = A' + B'<br/>(A + B)' = A' · B'</p>
          <p style="font-size:0.84rem;margin-top:6px;">Breaking the bar flips the operator (AND &harr; OR) and inverts each variable.</p>
        </div>
      </div>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Interactive Proof: De Morgan's Law</span>
          <div class="bit-row">
            <button type="button" class="bit-switch" style="min-height:46px;min-width:68px;" id="m4-dm-a"><span class="bit-switch-value">0</span><span class="bit-switch-label">A</span></button>
            <button type="button" class="bit-switch" style="min-height:46px;min-width:68px;" id="m4-dm-b"><span class="bit-switch-value">0</span><span class="bit-switch-label">B</span></button>
          </div>
        </div>
        <div id="m4-dm-out"></div>
      </div>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Live Truth Table of Your Active Circuit Lab</span>
          <button type="button" class="btn-secondary btn-sm" id="m4-goto-lab">Edit Circuit in Lab</button>
        </div>
        <div id="m4-live-tt"></div>
      </div>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Circuit Equivalence Comparator</span>
        </div>
        <p style="font-size:0.875rem;margin-bottom:12px;">Compare two circuits across every input combination to verify whether they compute the exact same logical function (even if built with completely different gates).</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-bottom:14px;">
          <div>
            <label for="m4-cmp-a" style="display:block;font-size:0.8125rem;font-weight:600;margin-bottom:4px;">Circuit A</label>
            <select id="m4-cmp-a" class="select-input"></select>
          </div>
          <div>
            <label for="m4-cmp-b" style="display:block;font-size:0.8125rem;font-weight:600;margin-bottom:4px;">Circuit B</label>
            <select id="m4-cmp-b" class="select-input"></select>
          </div>
        </div>
        <div id="m4-cmp-result"></div>
      </div>
    </div>
  `;

  function buildDeMorganCircuitA() {
    // NAND(A, B)
    return {
      name: '(A · B)\' [NAND]',
      nodes: [
        { id: 'a', type: 'INPUT', x: 50, y: 50, label: 'A', state: 0 },
        { id: 'b', type: 'INPUT', x: 50, y: 120, label: 'B', state: 0 },
        { id: 'g', type: 'NAND', x: 200, y: 80, label: 'NAND', state: 0 },
        { id: 'q', type: 'OUTPUT', x: 350, y: 80, label: 'Q', state: 0 }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'a', fromPinId: 'out', toNodeId: 'g', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'b', fromPinId: 'out', toNodeId: 'g', toPinId: 'b' },
        { id: 'w3', fromNodeId: 'g', fromPinId: 'out', toNodeId: 'q', toPinId: 'in' }
      ]
    };
  }

  function buildDeMorganCircuitB() {
    // NOT(A) OR NOT(B)
    return {
      name: "A' + B' [Inverters + OR]",
      nodes: [
        { id: 'a', type: 'INPUT', x: 50, y: 50, label: 'A', state: 0 },
        { id: 'b', type: 'INPUT', x: 50, y: 120, label: 'B', state: 0 },
        { id: 'na', type: 'NOT', x: 150, y: 50, label: 'NA', state: 0 },
        { id: 'nb', type: 'NOT', x: 150, y: 120, label: 'NB', state: 0 },
        { id: 'or', type: 'OR', x: 260, y: 80, label: 'OR', state: 0 },
        { id: 'q', type: 'OUTPUT', x: 380, y: 80, label: 'Q', state: 0 }
      ],
      wires: [
        { id: 'w1', fromNodeId: 'a', fromPinId: 'out', toNodeId: 'na', toPinId: 'a' },
        { id: 'w2', fromNodeId: 'b', fromPinId: 'out', toNodeId: 'nb', toPinId: 'a' },
        { id: 'w3', fromNodeId: 'na', fromPinId: 'out', toNodeId: 'or', toPinId: 'a' },
        { id: 'w4', fromNodeId: 'nb', fromPinId: 'out', toNodeId: 'or', toPinId: 'b' },
        { id: 'w5', fromNodeId: 'or', fromPinId: 'out', toNodeId: 'q', toPinId: 'in' }
      ]
    };
  }

  const optionsList = [
    { id: 'workspace', label: 'My Current Circuit Lab Workspace', get: () => ctx.getWorkspaceCircuit() },
    { id: 'dm-nand', label: 'De Morgan LHS: NAND(A, B)', get: buildDeMorganCircuitA },
    { id: 'dm-orinv', label: "De Morgan RHS: A' + B'", get: buildDeMorganCircuitB },
    ...WORKBENCH_PRESETS.slice(0, 6).map((p) => ({ id: p.id, label: `Preset: ${p.title}`, get: () => p.circuit }))
  ];

  const selA = container.querySelector('#m4-cmp-a');
  const selB = container.querySelector('#m4-cmp-b');
  const optsHtml = optionsList.map((o) => `<option value="${o.id}">${escapeHtml(o.label)}</option>`).join('');
  selA.innerHTML = optsHtml;
  selB.innerHTML = optsHtml;
  cmpA = 'dm-nand';
  cmpB = 'dm-orinv';
  selA.value = cmpA;
  selB.value = cmpB;

  function renderDeMorgan() {
    const bA = container.querySelector('#m4-dm-a');
    const bB = container.querySelector('#m4-dm-b');
    bA.classList.toggle('is-high', dmA === 1);
    bB.classList.toggle('is-high', dmB === 1);
    bA.querySelector('.bit-switch-value').textContent = String(dmA);
    bB.querySelector('.bit-switch-value').textContent = String(dmB);

    const lhs1 = (dmA & dmB) ? 0 : 1;
    const rhs1 = (dmA ? 0 : 1) | (dmB ? 0 : 1);
    const lhs2 = (dmA | dmB) ? 0 : 1;
    const rhs2 = (dmA ? 0 : 1) & (dmB ? 0 : 1);

    container.querySelector('#m4-dm-out').innerHTML = `
      <div class="concept-grid" style="margin:0;">
        <div class="concept-card">
          <h4>Law 1: (A · B)' = A' + B'</h4>
          <p class="mono" style="font-size:0.875rem;">
            Left: (${dmA} · ${dmB})' = <strong>${lhs1}</strong><br/>
            Right: ${dmA}' + ${dmB}' = ${dmA ? 0 : 1} + ${dmB ? 0 : 1} = <strong>${rhs1}</strong>
          </p>
          <span class="signal-readout is-success">Identical (${lhs1} = ${rhs1})</span>
        </div>
        <div class="concept-card">
          <h4>Law 2: (A + B)' = A' · B'</h4>
          <p class="mono" style="font-size:0.875rem;">
            Left: (${dmA} + ${dmB})' = <strong>${lhs2}</strong><br/>
            Right: ${dmA}' · ${dmB}' = ${dmA ? 0 : 1} · ${dmB ? 0 : 1} = <strong>${rhs2}</strong>
          </p>
          <span class="signal-readout is-success">Identical (${lhs2} = ${rhs2})</span>
        </div>
      </div>
    `;
  }

  function renderLiveTT() {
    const mount = container.querySelector('#m4-live-tt');
    const tt = generateTruthTable(ctx.getWorkspaceCircuit());
    if (!tt.ready) {
      mount.innerHTML = `<p style="font-size:0.875rem;">${escapeHtml(tt.reason)}</p>
        ${tt.tooManyInputs ? `<p style="font-size:0.84rem;color:var(--text-muted);">Why 6 inputs? With <em>n</em> inputs, truth tables have 2<sup>n</sup> rows: 4 inputs = 16 rows, 6 = 64 rows, 10 = 1,024 rows, and 32 inputs = 4.29 billion rows!</p>` : ''}`;
      return;
    }
    const headers = [
      ...tt.varNames.map((v) => `<th>${escapeHtml(v)}</th>`),
      ...tt.outputNodes.map((o) => `<th class="col-output">${escapeHtml(o.label)}</th>`)
    ].join('');
    const rowsHtml = tt.rows
      .map(
        (r) => `<tr>${r.inputs.map((v) => `<td class="val-${v}">${v}</td>`).join('')}${r.outputs.map((v) => `<td class="val-${v}">${v}</td>`).join('')}</tr>`
      )
      .join('');
    const exprs = tt.expressions
      .map((ex) => `<div class="mono" style="font-size:0.84rem;margin-bottom:4px;"><strong>${escapeHtml(ex.label)}</strong> (Simplified) = ${escapeHtml(ex.simplified)}<br/><span style="color:var(--text-muted);font-size:0.78rem;">SOP: ${escapeHtml(ex.sop)}</span></div>`)
      .join('');

    mount.innerHTML = `
      <div style="margin-bottom:12px;">${exprs}</div>
      <div class="table-scroll" style="max-height:280px;">
        <table class="truth-table"><thead><tr>${headers}</tr></thead><tbody>${rowsHtml}</tbody></table>
      </div>
    `;
  }

  function renderComparison() {
    const out = container.querySelector('#m4-cmp-result');
    const itemA = optionsList.find((o) => o.id === cmpA);
    const itemB = optionsList.find((o) => o.id === cmpB);
    const res = compareCircuits(itemA.get(), itemB.get());

    if (!res.comparable) {
      out.innerHTML = `<span class="signal-readout is-error">${escapeHtml(res.reason)}</span>`;
      return;
    }

    const headers = [
      ...res.ttA.varNames.map((v) => `<th>${escapeHtml(v)}</th>`),
      ...res.ttA.outputNodes.map((o) => `<th class="col-output">A:${escapeHtml(o.label)}</th>`),
      ...res.ttB.outputNodes.map((o) => `<th class="col-output">B:${escapeHtml(o.label)}</th>`)
    ].join('');

    const rowsHtml = res.ttA.rows
      .map((rA, idx) => {
        const rB = res.ttB.rows[idx];
        const bad = res.mismatches.includes(idx);
        return `<tr class="${bad ? 'is-mismatch' : ''}">
          ${rA.inputs.map((v) => `<td class="val-${v}">${v}</td>`).join('')}
          ${rA.outputs.map((v) => `<td class="val-${v}">${v}</td>`).join('')}
          ${rB.outputs.map((v) => `<td class="val-${v}">${v}</td>`).join('')}
        </tr>`;
      })
      .join('');

    out.innerHTML = `
      <div style="margin-bottom:10px;">
        <span class="signal-readout ${res.equivalent ? 'is-success' : 'is-error'}">
          ${res.equivalent ? 'Logically Equivalent: Outputs match on all combinations' : `Not Equivalent: Differs on ${res.mismatches.length} row(s)`}
        </span>
      </div>
      <div class="table-scroll" style="max-height:260px;">
        <table class="truth-table"><thead><tr>${headers}</tr></thead><tbody>${rowsHtml}</tbody></table>
      </div>
    `;
  }

  container.querySelector('#m4-dm-a').addEventListener('click', () => {
    dmA = dmA ? 0 : 1;
    renderDeMorgan();
  });
  container.querySelector('#m4-dm-b').addEventListener('click', () => {
    dmB = dmB ? 0 : 1;
    renderDeMorgan();
  });
  container.querySelector('#m4-goto-lab').addEventListener('click', () => ctx.navigateTo('sandbox'));
  selA.addEventListener('change', () => {
    cmpA = selA.value;
    renderComparison();
  });
  selB.addEventListener('change', () => {
    cmpB = selB.value;
    renderComparison();
  });

  renderDeMorgan();
  renderLiveTT();
  renderComparison();
}

/* =========================================================================
 * MODULE 5: BUILD A HALF ADDER
 * ========================================================================= */
function renderMod5(container, ctx) {
  let a = 1;
  let b = 1;

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">Why Computers Need Binary Addition</h2>
      <p>Addition is the foundation of arithmetic inside a processor—multiplication, subtraction, memory address offsets, and array indexing all rely on adders. When adding two single bits <code>A</code> and <code>B</code>, the largest possible sum is <code>1 + 1 = 2</code>, which requires <strong>two bits</strong> in binary: <code>10</code>.</p>
      <div class="concept-grid">
        <div class="concept-card">
          <h4>SUM = A &oplus; B (XOR)</h4>
          <p>The rightmost bit (1s place). <code>0+0=0</code>, <code>0+1=1</code>, <code>1+0=1</code>, and <code>1+1=0</code> (because 2 rolls over to 0 in the 1s column).</p>
        </div>
        <div class="concept-card">
          <h4>CARRY = A &middot; B (AND)</h4>
          <p>The overflow bit (2s place). Only <code>1+1</code> produces a carry-out of <code>1</code> into the next column.</p>
        </div>
      </div>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Interactive Half Adder Circuit</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn-secondary btn-sm" id="m5-open-wb">Open in Circuit Lab</button>
            <button type="button" class="btn-accent btn-sm" id="m5-try-chal">Try Half Adder Challenge</button>
          </div>
        </div>
        <div id="m5-sim-mount"></div>
      </div>
    </div>
  `;

  const mount = container.querySelector('#m5-sim-mount');

  function render() {
    const sum = a ^ b;
    const carry = a & b;
    const decTotal = a + b;

    const rows = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1]
    ]
      .map(([ra, rb]) => {
        const rs = ra ^ rb;
        const rc = ra & rb;
        const active = ra === a && rb === b;
        return `<tr class="${active ? 'is-active-row' : ''}">
          <td class="val-${ra}">${ra}</td><td class="val-${rb}">${rb}</td>
          <td class="val-${rs}">${rs}</td><td class="val-${rc}">${rc}</td>
          <td class="mono">${ra + rb} (${rc}${rs})</td>
        </tr>`;
      })
      .join('');

    mount.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:18px;align-items:start;">
        <div>
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;">
            <button type="button" class="bit-switch ${a ? 'is-high' : ''}" id="m5-a"><span class="bit-switch-value">${a}</span><span class="bit-switch-label">Input A</span></button>
            <span class="mono" style="font-size:1.25rem;">+</span>
            <button type="button" class="bit-switch ${b ? 'is-high' : ''}" id="m5-b"><span class="bit-switch-value">${b}</span><span class="bit-switch-label">Input B</span></button>
            <span class="mono" style="font-size:1.25rem;">=</span>
            <div style="padding:10px 14px;background:var(--bg-surface);border:1px solid var(--border-hairline);border-radius:8px;">
              <div class="mono" style="font-size:1.25rem;font-weight:700;color:var(--accent-primary);">${carry}${sum} <span style="font-size:0.875rem;color:var(--text-muted);">(decimal ${decTotal})</span></div>
              <div class="mono" style="font-size:0.78rem;color:var(--text-secondary);">CARRY=${carry} · SUM=${sum}</div>
            </div>
          </div>

          <svg viewBox="0 0 460 200" width="100%" style="background:#fff;border:1px solid var(--border-soft);border-radius:8px;">
            <text x="20" y="54" font-family="IBM Plex Mono" font-size="13" font-weight="600" fill="${a ? '#0284c7' : '#64748b'}">A = ${a}</text>
            <text x="20" y="144" font-family="IBM Plex Mono" font-size="13" font-weight="600" fill="${b ? '#0284c7' : '#64748b'}">B = ${b}</text>
            <path d="M68,50 L170,50" stroke="${a ? '#0284c7' : '#94a3b8'}" stroke-width="2.5" fill="none"/>
            <path d="M105,50 L105,130 L170,130" stroke="${a ? '#0284c7' : '#94a3b8'}" stroke-width="2.5" fill="none"/>
            <path d="M68,140 L130,140 L130,72 L170,72" stroke="${b ? '#0284c7' : '#94a3b8'}" stroke-width="2.5" fill="none"/>
            <path d="M130,140 L130,152 L170,152" stroke="${b ? '#0284c7' : '#94a3b8'}" stroke-width="2.5" fill="none"/>
            <rect x="170" y="34" width="100" height="52" rx="6" fill="${sum ? '#e0f2fe' : '#fff'}" stroke="#334155" stroke-width="1.8"/>
            <text x="220" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="13" font-weight="600">XOR</text>
            <rect x="170" y="114" width="100" height="52" rx="6" fill="${carry ? '#e0f2fe' : '#fff'}" stroke="#334155" stroke-width="1.8"/>
            <text x="220" y="144" text-anchor="middle" font-family="IBM Plex Mono" font-size="13" font-weight="600">AND</text>
            <line x1="270" y1="60" x2="360" y2="60" stroke="${sum ? '#0284c7' : '#94a3b8'}" stroke-width="2.5"/>
            <line x1="270" y1="140" x2="360" y2="140" stroke="${carry ? '#0284c7' : '#94a3b8'}" stroke-width="2.5"/>
            <text x="368" y="64" font-family="IBM Plex Mono" font-size="13" font-weight="600" fill="${sum ? '#0284c7' : '#64748b'}">SUM = ${sum}</text>
            <text x="368" y="144" font-family="IBM Plex Mono" font-size="13" font-weight="600" fill="${carry ? '#0284c7' : '#64748b'}">CARRY = ${carry}</text>
          </svg>
        </div>

        <div class="table-scroll">
          <table class="truth-table">
            <thead><tr><th>A</th><th>B</th><th class="col-output">SUM</th><th class="col-output">CARRY</th><th>Binary Sum</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;

    mount.querySelector('#m5-a').addEventListener('click', () => {
      a = a ? 0 : 1;
      render();
    });
    mount.querySelector('#m5-b').addEventListener('click', () => {
      b = b ? 0 : 1;
      render();
    });
  }

  container.querySelector('#m5-open-wb').addEventListener('click', () => {
    ctx.openPreset('preset-half-adder');
  });
  container.querySelector('#m5-try-chal').addEventListener('click', () => {
    ctx.openChallenge('chal-half-adder');
  });

  render();
}
