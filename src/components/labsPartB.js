import { escapeHtml } from './circuitEditor.js';

export function renderModulePartB(moduleId, container, ctx) {
  switch (moduleId) {
    case 'mod-6':
      return renderMod6(container, ctx);
    case 'mod-7':
      return renderMod7(container, ctx);
    case 'mod-8':
      return renderMod8(container, ctx);
    case 'mod-9':
      return renderMod9(container, ctx);
    case 'mod-10':
      return renderMod10(container, ctx);
    default:
      return null;
  }
}

/* =========================================================================
 * MODULE 6: BUILD A FULL ADDER
 * ========================================================================= */
function renderMod6(container, ctx) {
  let a = 1;
  let b = 1;
  let cin = 1;

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">Why a Half Adder Isn't Enough for Multi-Bit Addition</h2>
      <p>When adding multi-bit numbers (such as <code>1101 + 0111</code>), every column except the rightmost one must accept a <strong>Carry-In (C<sub>in</sub>)</strong> from the column to its right. A Half Adder only has two inputs (<code>A</code> and <code>B</code>), so it cannot accept <code>C<sub>in</sub></code>.</p>
      <p>A <strong>Full Adder</strong> solves this by wiring <strong>two Half Adders and an OR gate</strong> together: Half Adder 1 adds <code>A + B</code>, Half Adder 2 adds that partial sum to <code>C<sub>in</sub></code>, and the OR gate combines the two carry outputs into <code>C<sub>out</sub></code>.</p>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Interactive Full Adder &amp; Step-by-Step Signal Flow</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn-secondary btn-sm" id="m6-open-wb">Open in Circuit Lab</button>
            <button type="button" class="btn-accent btn-sm" id="m6-try-chal">Complete Full Adder Challenge</button>
          </div>
        </div>
        <div id="m6-mount"></div>
      </div>
    </div>
  `;

  const mount = container.querySelector('#m6-mount');

  function render() {
    const s1 = a ^ b;
    const c1 = a & b;
    const sum = s1 ^ cin;
    const c2 = s1 & cin;
    const cout = c1 | c2;
    const total = a + b + cin;

    const ttRows = [];
    for (let m = 0; m < 8; m++) {
      const ra = (m >> 2) & 1;
      const rb = (m >> 1) & 1;
      const rc = m & 1;
      const t = ra + rb + rc;
      const rs = t & 1;
      const rco = t >> 1;
      const active = ra === a && rb === b && rc === cin;
      ttRows.push(`<tr class="${active ? 'is-active-row' : ''}">
        <td class="val-${ra}">${ra}</td><td class="val-${rb}">${rb}</td><td class="val-${rc}">${rc}</td>
        <td class="val-${rs}">${rs}</td><td class="val-${rco}">${rco}</td>
      </tr>`);
    }

    mount.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:16px;">
        <button type="button" class="bit-switch ${a ? 'is-high' : ''}" id="m6-a"><span class="bit-switch-value">${a}</span><span class="bit-switch-label">A</span></button>
        <span class="mono">+</span>
        <button type="button" class="bit-switch ${b ? 'is-high' : ''}" id="m6-b"><span class="bit-switch-value">${b}</span><span class="bit-switch-label">B</span></button>
        <span class="mono">+</span>
        <button type="button" class="bit-switch ${cin ? 'is-high' : ''}" id="m6-cin"><span class="bit-switch-value">${cin}</span><span class="bit-switch-label">Cin</span></button>
        <span class="mono">=</span>
        <div style="padding:10px 14px;background:var(--bg-surface);border:1px solid var(--border-hairline);border-radius:8px;">
          <div class="mono" style="font-size:1.2rem;font-weight:700;color:var(--accent-primary);">Cout=${cout} · SUM=${sum} <span style="color:var(--text-muted);font-size:0.875rem;">(decimal ${total}, binary ${cout}${sum})</span></div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:18px;">
        <div>
          <svg viewBox="0 0 540 220" width="100%" style="background:#fff;border:1px solid var(--border-soft);border-radius:8px;margin-bottom:12px;">
            <text x="16" y="44" font-family="IBM Plex Mono" font-size="12" font-weight="600" fill="${a ? '#0284c7' : '#64748b'}">A=${a}</text>
            <text x="16" y="84" font-family="IBM Plex Mono" font-size="12" font-weight="600" fill="${b ? '#0284c7' : '#64748b'}">B=${b}</text>
            <text x="16" y="168" font-family="IBM Plex Mono" font-size="12" font-weight="600" fill="${cin ? '#0284c7' : '#64748b'}">Cin=${cin}</text>

            <rect x="92" y="28" width="110" height="72" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="1.6"/>
            <text x="147" y="56" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Half Adder 1</text>
            <text x="147" y="76" text-anchor="middle" font-family="IBM Plex Mono" font-size="10" fill="#475569">S1=${s1} C1=${c1}</text>

            <line x1="56" y1="40" x2="92" y2="40" stroke="${a ? '#0284c7' : '#94a3b8'}" stroke-width="2.2"/>
            <line x1="56" y1="80" x2="92" y2="80" stroke="${b ? '#0284c7' : '#94a3b8'}" stroke-width="2.2"/>

            <rect x="258" y="42" width="110" height="72" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="1.6"/>
            <text x="313" y="70" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Half Adder 2</text>
            <text x="313" y="90" text-anchor="middle" font-family="IBM Plex Mono" font-size="10" fill="#475569">SUM=${sum} C2=${c2}</text>

            <line x1="202" y1="54" x2="258" y2="54" stroke="${s1 ? '#0284c7' : '#94a3b8'}" stroke-width="2.2"/>
            <path d="M56,164 L228,164 L228,96 L258,96" fill="none" stroke="${cin ? '#0284c7' : '#94a3b8'}" stroke-width="2.2"/>

            <rect x="394" y="132" width="66" height="48" rx="6" fill="${cout ? '#e0f2fe' : '#fff'}" stroke="#334155" stroke-width="1.6"/>
            <text x="427" y="160" text-anchor="middle" font-family="IBM Plex Mono" font-size="12" font-weight="600">OR</text>

            <path d="M202,84 L216,84 L216,144 L394,144" fill="none" stroke="${c1 ? '#0284c7' : '#94a3b8'}" stroke-width="2.2"/>
            <path d="M368,94 L380,94 L380,168 L394,168" fill="none" stroke="${c2 ? '#0284c7' : '#94a3b8'}" stroke-width="2.2"/>

            <line x1="368" y1="62" x2="478" y2="62" stroke="${sum ? '#0284c7' : '#94a3b8'}" stroke-width="2.4"/>
            <text x="484" y="66" font-family="IBM Plex Mono" font-size="12" font-weight="600" fill="${sum ? '#0284c7' : '#64748b'}">SUM=${sum}</text>

            <line x1="460" y1="156" x2="478" y2="156" stroke="${cout ? '#0284c7' : '#94a3b8'}" stroke-width="2.4"/>
            <text x="484" y="160" font-family="IBM Plex Mono" font-size="12" font-weight="600" fill="${cout ? '#0284c7' : '#64748b'}">Cout=${cout}</text>
          </svg>

          <div class="callout-panel" style="margin:0;">
            <div style="font-weight:600;margin-bottom:6px;">Step-by-Step Signal Flow</div>
            <ol style="margin:0;padding-left:18px;font-size:0.84rem;color:var(--text-secondary);">
              <li><strong>Stage 1 (Half Adder 1):</strong> Computes partial sum <code>S1 = ${a} XOR ${b} = ${s1}</code> and direct carry <code>C1 = ${a} AND ${b} = ${c1}</code>.</li>
              <li><strong>Stage 2 (Half Adder 2):</strong> Adds <code>Cin=${cin}</code> to <code>S1=${s1}</code>: <code>SUM = ${s1} XOR ${cin} = ${sum}</code>, propagated carry <code>C2 = ${s1} AND ${cin} = ${c2}</code>.</li>
              <li><strong>Stage 3 (OR Gate):</strong> Combines carries: <code>Cout = C1 (${c1}) OR C2 (${c2}) = ${cout}</code>.</li>
            </ol>
          </div>
        </div>

        <div class="table-scroll">
          <table class="truth-table">
            <thead><tr><th>A</th><th>B</th><th>Cin</th><th class="col-output">SUM</th><th class="col-output">Cout</th></tr></thead>
            <tbody>${ttRows.join('')}</tbody>
          </table>
        </div>
      </div>
    `;

    mount.querySelector('#m6-a').addEventListener('click', () => { a = a ? 0 : 1; render(); });
    mount.querySelector('#m6-b').addEventListener('click', () => { b = b ? 0 : 1; render(); });
    mount.querySelector('#m6-cin').addEventListener('click', () => { cin = cin ? 0 : 1; render(); });
  }

  container.querySelector('#m6-open-wb').addEventListener('click', () => ctx.openPreset('preset-full-adder'));
  container.querySelector('#m6-try-chal').addEventListener('click', () => ctx.openChallenge('chal-full-adder'));
  render();
}

/* =========================================================================
 * MODULE 7: MULTIPLEXERS, DECODERS, ENCODERS & COMPARATORS
 * ========================================================================= */
function renderMod7(container, ctx) {
  let activeComp = 'mux2';
  const st = {
    mux2: { d0: 1, d1: 0, sel: 0 },
    mux4: { d: [1, 0, 1, 1], s1: 1, s0: 0 },
    dec24: { en: 1, a1: 0, a0: 1 },
    enc42: { i: [0, 0, 1, 0] },
    comp2: { a: [1, 0], b: [0, 1] }
  };

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">Combinational Building Blocks Inside a CPU</h2>
      <p>Beyond basic gates and adders, processors rely on routing and selection circuits to direct data to the right register, decode instruction opcodes, and compare numbers for conditional branching.</p>
    </div>
    <div class="segmented-bar" id="m7-tabs" style="margin-bottom:18px;">
      <button type="button" class="segmented-btn is-active" data-comp="mux2">2-to-1 Multiplexer</button>
      <button type="button" class="segmented-btn" data-comp="mux4">4-to-1 Multiplexer</button>
      <button type="button" class="segmented-btn" data-comp="dec24">2-to-4 Decoder</button>
      <button type="button" class="segmented-btn" data-comp="enc42">4-to-2 Encoder</button>
      <button type="button" class="segmented-btn" data-comp="comp2">2-Bit Comparator</button>
    </div>
    <div id="m7-body"></div>
  `;

  const tabsEl = container.querySelector('#m7-tabs');
  const bodyEl = container.querySelector('#m7-body');

  tabsEl.querySelectorAll('[data-comp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeComp = btn.getAttribute('data-comp');
      tabsEl.querySelectorAll('[data-comp]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderBody();
    });
  });

  function renderBody() {
    if (activeComp === 'mux2') {
      const { d0, d1, sel } = st.mux2;
      const y = sel ? d1 : d0;
      bodyEl.innerHTML = `
        <div class="lab-panel" style="margin-top:0;">
          <div class="lab-panel-header">
            <div>
              <h3 class="lab-panel-title">2-to-1 Multiplexer (Data Selector)</h3>
              <div class="mono" style="font-size:0.8125rem;color:var(--text-muted);">Y = (D0 · SEL') + (D1 · SEL)</div>
            </div>
            <button type="button" class="btn-secondary btn-sm" id="m7-open-mux">Open &amp; Modify in Circuit Lab</button>
          </div>
          <p><strong>Purpose:</strong> Selects one of two input lines (D0 or D1) and forwards it to output Y based on control line SEL. <strong>CPU use:</strong> Choosing whether an ALU operand comes from a register or an instruction immediate.</p>
          <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin:16px 0;">
            <button type="button" class="bit-switch ${d0 ? 'is-high' : ''}" data-tog="d0"><span class="bit-switch-value">${d0}</span><span class="bit-switch-label">D0</span></button>
            <button type="button" class="bit-switch ${d1 ? 'is-high' : ''}" data-tog="d1"><span class="bit-switch-value">${d1}</span><span class="bit-switch-label">D1</span></button>
            <button type="button" class="bit-switch ${sel ? 'is-high' : ''}" data-tog="sel"><span class="bit-switch-value">${sel}</span><span class="bit-switch-label">SEL</span></button>
            <span class="mono">&rarr;</span>
            <div class="signal-readout ${y ? 'is-high' : ''}" style="padding:12px 16px;">Output Y = ${y} (Routing D${sel})</div>
          </div>
          <div class="table-scroll">
            <table class="truth-table">
              <thead><tr><th>SEL</th><th>D0</th><th>D1</th><th class="col-output">Y</th><th>Selected Channel</th></tr></thead>
              <tbody>
                <tr class="${sel === 0 ? 'is-active-row' : ''}"><td>0</td><td>D0</td><td>D1</td><td>D0 (${d0})</td><td>Channel 0</td></tr>
                <tr class="${sel === 1 ? 'is-active-row' : ''}"><td>1</td><td>D0</td><td>D1</td><td>D1 (${d1})</td><td>Channel 1</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
      bodyEl.querySelectorAll('[data-tog]').forEach((b) => {
        b.addEventListener('click', () => {
          const k = b.getAttribute('data-tog');
          st.mux2[k] = st.mux2[k] ? 0 : 1;
          renderBody();
        });
      });
      bodyEl.querySelector('#m7-open-mux').addEventListener('click', () => ctx.openPreset('preset-mux2'));
    } else if (activeComp === 'mux4') {
      const { d, s1, s0 } = st.mux4;
      const selIdx = (s1 << 1) | s0;
      const y = d[selIdx];
      bodyEl.innerHTML = `
        <div class="lab-panel" style="margin-top:0;">
          <div class="lab-panel-header">
            <h3 class="lab-panel-title">4-to-1 Multiplexer</h3>
            <span class="mono" style="font-size:0.8125rem;color:var(--text-muted);">2-bit selector (S1 S0) picks 1 of 4 inputs</span>
          </div>
          <p><strong>Purpose:</strong> Routes one of four data signals (D0–D3) to output Y using a 2-bit binary address (S1, S0). <strong>Internal logic:</strong> Built from three 2-to-1 Muxes in a tree, or four 3-input AND gates feeding a 4-input OR gate. <strong>CPU use:</strong> Register file read ports &amp; ALU result selection.</p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:16px 0;">
            ${d.map((v, i) => `<button type="button" class="bit-switch ${v ? 'is-high' : ''}" data-d="${i}"><span class="bit-switch-value">${v}</span><span class="bit-switch-label">D${i}</span></button>`).join('')}
            <span style="width:12px;"></span>
            <button type="button" class="bit-switch ${s1 ? 'is-high' : ''}" data-s="s1"><span class="bit-switch-value">${s1}</span><span class="bit-switch-label">S1</span></button>
            <button type="button" class="bit-switch ${s0 ? 'is-high' : ''}" data-s="s0"><span class="bit-switch-value">${s0}</span><span class="bit-switch-label">S0</span></button>
            <span class="mono">&rarr;</span>
            <div class="signal-readout ${y ? 'is-high' : ''}" style="padding:12px 16px;">Y = ${y} (from D${selIdx})</div>
          </div>
          <div class="table-scroll">
            <table class="truth-table">
              <thead><tr><th>S1</th><th>S0</th><th class="col-output">Output Y</th><th>Active Input</th></tr></thead>
              <tbody>
                ${[0, 1, 2, 3].map((i) => `<tr class="${i === selIdx ? 'is-active-row' : ''}"><td>${(i >> 1) & 1}</td><td>${i & 1}</td><td>D${i} (${d[i]})</td><td>Channel ${i}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      bodyEl.querySelectorAll('[data-d]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-d'));
          st.mux4.d[idx] = st.mux4.d[idx] ? 0 : 1;
          renderBody();
        });
      });
      bodyEl.querySelectorAll('[data-s]').forEach((b) => {
        b.addEventListener('click', () => {
          const k = b.getAttribute('data-s');
          st.mux4[k] = st.mux4[k] ? 0 : 1;
          renderBody();
        });
      });
    } else if (activeComp === 'dec24') {
      const { en, a1, a0 } = st.dec24;
      const addr = (a1 << 1) | a0;
      const outs = [0, 1, 2, 3].map((i) => (en && i === addr ? 1 : 0));
      bodyEl.innerHTML = `
        <div class="lab-panel" style="margin-top:0;">
          <div class="lab-panel-header">
            <h3 class="lab-panel-title">2-to-4 Line Decoder</h3>
            <span class="mono" style="font-size:0.8125rem;color:var(--text-muted);">One-hot output activation</span>
          </div>
          <p><strong>Purpose:</strong> Converts a compact 2-bit binary number into 4 separate "one-hot" enable lines—exactly one output is 1 at a time (when Enable EN=1). <strong>Internal logic:</strong> Four AND gates matching <code>A1'·A0'</code>, <code>A1'·A0</code>, <code>A1·A0'</code>, <code>A1·A0</code>. <strong>CPU use:</strong> Selecting which RAM chip or register receives a write signal, and decoding machine-code opcodes.</p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:16px 0;">
            <button type="button" class="bit-switch ${en ? 'is-high' : ''}" data-k="en"><span class="bit-switch-value">${en}</span><span class="bit-switch-label">EN</span></button>
            <button type="button" class="bit-switch ${a1 ? 'is-high' : ''}" data-k="a1"><span class="bit-switch-value">${a1}</span><span class="bit-switch-label">A1</span></button>
            <button type="button" class="bit-switch ${a0 ? 'is-high' : ''}" data-k="a0"><span class="bit-switch-value">${a0}</span><span class="bit-switch-label">A0</span></button>
            <span class="mono">&rarr;</span>
            ${outs.map((v, i) => `<span class="signal-readout ${v ? 'is-high' : ''}">Y${i}=${v}</span>`).join('')}
          </div>
          <div class="table-scroll">
            <table class="truth-table">
              <thead><tr><th>EN</th><th>A1</th><th>A0</th><th class="col-output">Y0</th><th class="col-output">Y1</th><th class="col-output">Y2</th><th class="col-output">Y3</th></tr></thead>
              <tbody>
                <tr class="${en === 0 ? 'is-active-row' : ''}"><td>0</td><td>X</td><td>X</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
                ${[0, 1, 2, 3].map((i) => `<tr class="${en === 1 && addr === i ? 'is-active-row' : ''}"><td>1</td><td>${(i >> 1) & 1}</td><td>${i & 1}</td><td>${i === 0 ? 1 : 0}</td><td>${i === 1 ? 1 : 0}</td><td>${i === 2 ? 1 : 0}</td><td>${i === 3 ? 1 : 0}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      bodyEl.querySelectorAll('[data-k]').forEach((b) => {
        b.addEventListener('click', () => {
          const k = b.getAttribute('data-k');
          st.dec24[k] = st.dec24[k] ? 0 : 1;
          renderBody();
        });
      });
    } else if (activeComp === 'enc42') {
      const inp = st.enc42.i;
      let y1 = 0;
      let y0 = 0;
      let valid = 0;
      for (let idx = 3; idx >= 0; idx--) {
        if (inp[idx]) {
          y1 = (idx >> 1) & 1;
          y0 = idx & 1;
          valid = 1;
          break;
        }
      }
      bodyEl.innerHTML = `
        <div class="lab-panel" style="margin-top:0;">
          <div class="lab-panel-header">
            <h3 class="lab-panel-title">4-to-2 Priority Encoder</h3>
            <span class="mono" style="font-size:0.8125rem;color:var(--text-muted);">Inverse of a decoder (Highest active I3..I0 wins)</span>
          </div>
          <p><strong>Purpose:</strong> Compresses 4 separate request lines (I0–I3) into a 2-bit binary index (Y1, Y0) plus a Valid (V) flag. Priority handling resolves ties if two inputs are 1 simultaneously (highest index wins). <strong>Internal logic:</strong> <code>Y1 = I3 + I2</code>, <code>Y0 = I3 + (I1 · I2')</code>. <strong>CPU use:</strong> Hardware interrupt controllers prioritizing urgent device interrupts.</p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:16px 0;">
            ${[3, 2, 1, 0].map((idx) => `<button type="button" class="bit-switch ${inp[idx] ? 'is-high' : ''}" data-ei="${idx}"><span class="bit-switch-value">${inp[idx]}</span><span class="bit-switch-label">I${idx}</span></button>`).join('')}
            <span class="mono">&rarr;</span>
            <span class="signal-readout ${y1 ? 'is-high' : ''}">Y1=${y1}</span>
            <span class="signal-readout ${y0 ? 'is-high' : ''}">Y0=${y0}</span>
            <span class="signal-readout ${valid ? 'is-success' : ''}">Valid=${valid}</span>
          </div>
          <div class="table-scroll">
            <table class="truth-table">
              <thead><tr><th>I3</th><th>I2</th><th>I1</th><th>I0</th><th class="col-output">Y1</th><th class="col-output">Y0</th><th class="col-output">Valid</th></tr></thead>
              <tbody>
                <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
                <tr><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td><td>0</td><td>1</td></tr>
                <tr><td>0</td><td>0</td><td>1</td><td>X</td><td>0</td><td>1</td><td>1</td></tr>
                <tr><td>0</td><td>1</td><td>X</td><td>X</td><td>1</td><td>0</td><td>1</td></tr>
                <tr><td>1</td><td>X</td><td>X</td><td>X</td><td>1</td><td>1</td><td>1</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
      bodyEl.querySelectorAll('[data-ei]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-ei'));
          st.enc42.i[idx] = st.enc42.i[idx] ? 0 : 1;
          renderBody();
        });
      });
    } else {
      const aVal = (st.comp2.a[1] << 1) | st.comp2.a[0];
      const bVal = (st.comp2.b[1] << 1) | st.comp2.b[0];
      const gt = aVal > bVal ? 1 : 0;
      const eq = aVal === bVal ? 1 : 0;
      const lt = aVal < bVal ? 1 : 0;
      bodyEl.innerHTML = `
        <div class="lab-panel" style="margin-top:0;">
          <div class="lab-panel-header">
            <h3 class="lab-panel-title">2-Bit Magnitude Comparator</h3>
            <span class="mono" style="font-size:0.8125rem;color:var(--text-muted);">Compares unsigned A (${aVal}) vs B (${bVal})</span>
          </div>
          <p><strong>Purpose:</strong> Determines whether binary number A is greater than, equal to, or less than B. <strong>Internal logic:</strong> Uses XNOR gates per bit pair (<code>x_i = A_i XNOR B_i</code>) ANDed together for <code>A == B</code>, plus MSB-first priority terms for <code>A > B</code>. <strong>CPU use:</strong> Implementing <code>if (a == b)</code> and loop branch instructions.</p>
          <div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;margin:16px 0;">
            <div style="display:flex;gap:8px;align-items:center;">
              <strong class="mono">A:</strong>
              <button type="button" class="bit-switch ${st.comp2.a[1] ? 'is-high' : ''}" data-ca="1"><span class="bit-switch-value">${st.comp2.a[1]}</span><span class="bit-switch-label">A1</span></button>
              <button type="button" class="bit-switch ${st.comp2.a[0] ? 'is-high' : ''}" data-ca="0"><span class="bit-switch-value">${st.comp2.a[0]}</span><span class="bit-switch-label">A0</span></button>
              <span class="mono">(${aVal})</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <strong class="mono">B:</strong>
              <button type="button" class="bit-switch ${st.comp2.b[1] ? 'is-high' : ''}" data-cb="1"><span class="bit-switch-value">${st.comp2.b[1]}</span><span class="bit-switch-label">B1</span></button>
              <button type="button" class="bit-switch ${st.comp2.b[0] ? 'is-high' : ''}" data-cb="0"><span class="bit-switch-value">${st.comp2.b[0]}</span><span class="bit-switch-label">B0</span></button>
              <span class="mono">(${bVal})</span>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <div class="signal-readout ${gt ? 'is-high' : ''}" style="padding:10px 14px;">A &gt; B = ${gt}</div>
            <div class="signal-readout ${eq ? 'is-high' : ''}" style="padding:10px 14px;">A == B = ${eq}</div>
            <div class="signal-readout ${lt ? 'is-high' : ''}" style="padding:10px 14px;">A &lt; B = ${lt}</div>
          </div>
        </div>
      `;
      bodyEl.querySelectorAll('[data-ca]').forEach((b) => {
        b.addEventListener('click', () => {
          const i = Number(b.getAttribute('data-ca'));
          st.comp2.a[i] = st.comp2.a[i] ? 0 : 1;
          renderBody();
        });
      });
      bodyEl.querySelectorAll('[data-cb]').forEach((b) => {
        b.addEventListener('click', () => {
          const i = Number(b.getAttribute('data-cb'));
          st.comp2.b[i] = st.comp2.b[i] ? 0 : 1;
          renderBody();
        });
      });
    }
  }

  renderBody();
}

/* =========================================================================
 * MODULE 8: SEQUENTIAL LOGIC & MEMORY
 * ========================================================================= */
function renderMod8(container, ctx) {
  let activeTab = 'sr';
  let clockTimer = null;
  let autoClock = false;

  const seq = {
    sr: { s: 0, r: 0, q: 0, qn: 1, forbidden: false },
    dff: { d: 1, clk: 0, q: 0, qn: 1, history: [{ clk: 0, d: 1, q: 0 }] },
    reg: { load: 1, d: [0, 1, 0, 1], clk: 0, q: [0, 0, 0, 0] },
    cnt: { enable: 1, clk: 0, count: 0, history: [0] }
  };

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">Combinational vs. Sequential Logic</h2>
      <p><strong>Combinational circuits</strong> (gates, adders, multiplexers) have no memory: their outputs depend <em>only</em> on their current inputs. <strong>Sequential circuits</strong> add feedback and storage elements so outputs depend on <em>both</em> current inputs and previous history.</p>
      <div class="concept-grid">
        <div class="concept-card">
          <h4>Latches vs. Flip-Flops</h4>
          <p>A <strong>latch</strong> is level-sensitive (changes immediately when enabled). A <strong>flip-flop</strong> is edge-triggered—it samples data only at the exact instant a <strong>clock signal</strong> transitions from 0 to 1 (rising edge) or 1 to 0 (falling edge).</p>
        </div>
        <div class="concept-card">
          <h4>Why Clocks Matter</h4>
          <p>Because gates take slight nanoseconds to settle, a shared clock edge ensures every register in a CPU updates simultaneously on clean, synchronized beats.</p>
        </div>
      </div>
    </div>

    <div class="segmented-bar" id="m8-tabs" style="margin-bottom:18px;">
      <button type="button" class="segmented-btn is-active" data-seq="sr">SR Latch</button>
      <button type="button" class="segmented-btn" data-seq="dff">Clocked D Flip-Flop</button>
      <button type="button" class="segmented-btn" data-seq="reg">4-Bit Register</button>
      <button type="button" class="segmented-btn" data-seq="cnt">4-Bit Binary Counter</button>
    </div>

    <div id="m8-body"></div>
  `;

  const tabsEl = container.querySelector('#m8-tabs');
  const bodyEl = container.querySelector('#m8-body');

  tabsEl.querySelectorAll('[data-seq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-seq');
      tabsEl.querySelectorAll('[data-seq]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderBody();
    });
  });

  function stepClockPulse() {
    // Rising edge when clk transitions 0 -> 1, or pulse full cycle
    if (activeTab === 'dff') {
      const prev = seq.dff.clk;
      seq.dff.clk = prev ? 0 : 1;
      if (prev === 0 && seq.dff.clk === 1) {
        seq.dff.q = seq.dff.d;
        seq.dff.qn = seq.dff.q ? 0 : 1;
      }
      seq.dff.history.push({ clk: seq.dff.clk, d: seq.dff.d, q: seq.dff.q });
      if (seq.dff.history.length > 14) seq.dff.history.shift();
    } else if (activeTab === 'reg') {
      const prev = seq.reg.clk;
      seq.reg.clk = prev ? 0 : 1;
      if (prev === 0 && seq.reg.clk === 1 && seq.reg.load) {
        seq.reg.q = [...seq.reg.d];
      }
    } else if (activeTab === 'cnt') {
      const prev = seq.cnt.clk;
      seq.cnt.clk = prev ? 0 : 1;
      if (prev === 0 && seq.cnt.clk === 1 && seq.cnt.enable) {
        seq.cnt.count = (seq.cnt.count + 1) & 15;
      }
      seq.cnt.history.push(seq.cnt.count);
      if (seq.cnt.history.length > 12) seq.cnt.history.shift();
    }
    renderBody();
  }

  function toggleAuto() {
    if (autoClock) {
      clearInterval(clockTimer);
      clockTimer = null;
      autoClock = false;
    } else {
      autoClock = true;
      clockTimer = setInterval(stepClockPulse, 850);
    }
    renderBody();
  }

  function renderBody() {
    if (activeTab === 'sr') {
      const { s, r, q, qn, forbidden } = seq.sr;
      bodyEl.innerHTML = `
        <div class="lab-panel" style="margin-top:0;">
          <div class="lab-panel-header">
            <h3 class="lab-panel-title">NOR-Based SR (Set-Reset) Latch</h3>
            <button type="button" class="btn-secondary btn-sm" id="m8-open-sr">Open in Circuit Lab</button>
          </div>
          <p><strong>How it works:</strong> Two NOR gates feed their outputs back into each other. Setting <code>S=1</code> stores <code>1</code>; setting <code>R=1</code> clears to <code>0</code>; returning both to <code>0,0</code> remembers the last stored bit.</p>
          ${
            forbidden
              ? `<div class="canvas-status-banner is-error" style="position:static;margin:10px 0;"><strong>Forbidden Condition (S=1, R=1):</strong> In a NOR SR Latch, driving both S=1 and R=1 forces BOTH Q and Q' to 0, breaking complementary memory. Returning simultaneously to 0,0 causes an unpredictable race condition!</div>`
              : ''
          }
          <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin:16px 0;">
            <button type="button" class="bit-switch ${s ? 'is-high' : ''}" id="m8-sr-s"><span class="bit-switch-value">${s}</span><span class="bit-switch-label">S (Set)</span></button>
            <button type="button" class="bit-switch ${r ? 'is-high' : ''}" id="m8-sr-r"><span class="bit-switch-value">${r}</span><span class="bit-switch-label">R (Reset)</span></button>
            <span class="mono">&rarr;</span>
            <span class="signal-readout ${forbidden ? 'is-error' : q ? 'is-high' : ''}" style="padding:10px 14px;">Q = ${q}</span>
            <span class="signal-readout ${forbidden ? 'is-error' : qn ? 'is-high' : ''}" style="padding:10px 14px;">Q' = ${qn}</span>
            <span class="mono" style="font-size:0.84rem;color:var(--text-secondary);">Mode: <strong>${s && r ? 'FORBIDDEN' : s ? 'SET (Store 1)' : r ? 'RESET (Store 0)' : 'HOLD (Remember)'}</strong></span>
          </div>
          <div class="table-scroll">
            <table class="truth-table">
              <thead><tr><th>S</th><th>R</th><th class="col-output">Next Q</th><th class="col-output">Next Q'</th><th>Operation</th></tr></thead>
              <tbody>
                <tr class="${!s && !r ? 'is-active-row' : ''}"><td>0</td><td>0</td><td>Q (prev)</td><td>Q' (prev)</td><td>Hold previous memory</td></tr>
                <tr class="${s && !r ? 'is-active-row' : ''}"><td>1</td><td>0</td><td>1</td><td>0</td><td>Set bit to 1</td></tr>
                <tr class="${!s && r ? 'is-active-row' : ''}"><td>0</td><td>1</td><td>0</td><td>1</td><td>Reset bit to 0</td></tr>
                <tr class="${s && r ? 'is-mismatch' : ''}"><td>1</td><td>1</td><td>0</td><td>0</td><td>Forbidden (violates Q != Q')</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
      const updateSR = () => {
        if (seq.sr.s === 1 && seq.sr.r === 1) {
          seq.sr.q = 0;
          seq.sr.qn = 0;
          seq.sr.forbidden = true;
        } else if (seq.sr.s === 1) {
          seq.sr.q = 1;
          seq.sr.qn = 0;
          seq.sr.forbidden = false;
        } else if (seq.sr.r === 1) {
          seq.sr.q = 0;
          seq.sr.qn = 1;
          seq.sr.forbidden = false;
        } else {
          if (seq.sr.forbidden) {
            seq.sr.q = 0;
            seq.sr.qn = 1;
          }
          seq.sr.forbidden = false;
        }
        renderBody();
      };
      bodyEl.querySelector('#m8-sr-s').addEventListener('click', () => { seq.sr.s = seq.sr.s ? 0 : 1; updateSR(); });
      bodyEl.querySelector('#m8-sr-r').addEventListener('click', () => { seq.sr.r = seq.sr.r ? 0 : 1; updateSR(); });
      bodyEl.querySelector('#m8-open-sr').addEventListener('click', () => ctx.openPreset('preset-sr-latch'));
    } else if (activeTab === 'dff') {
      const { d, clk, q, qn, history } = seq.dff;
      const stepW = 36;
      const makePath = (key, y0, y1) =>
        history
          .map((pt, i) => {
            const x = i * stepW;
            const y = pt[key] ? y1 : y0;
            const prevY = i > 0 ? (history[i - 1][key] ? y1 : y0) : y;
            return `${i === 0 ? 'M' : `L ${x} ${prevY} L`} ${x} ${y} L ${x + stepW} ${y}`;
          })
          .join(' ');

      bodyEl.innerHTML = `
        <div class="lab-panel" style="margin-top:0;">
          <div class="lab-panel-header">
            <h3 class="lab-panel-title">Clock-Controlled D Flip-Flop (Rising-Edge Triggered)</h3>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-accent btn-sm" id="m8-step">Step Clock (${clk ? '1 -> 0 Falling' : '0 -> 1 Rising Edge'})</button>
              <button type="button" class="btn-secondary btn-sm" id="m8-auto">${autoClock ? 'Stop Auto Clock' : 'Slow Auto Clock'}</button>
              <button type="button" class="btn-secondary btn-sm" id="m8-open-dff">Open in Lab</button>
            </div>
          </div>
          <p>Toggle <strong>D</strong> freely and notice that <strong>Q ignores D</strong> until the clock transitions from <strong>0 &rarr; 1 (Rising Edge)</strong>.</p>
          <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin:14px 0;">
            <button type="button" class="bit-switch ${d ? 'is-high' : ''}" id="m8-dff-d"><span class="bit-switch-value">${d}</span><span class="bit-switch-label">Data (D)</span></button>
            <span class="signal-readout ${clk ? 'is-high' : ''}">CLK = ${clk}</span>
            <span class="mono">&rarr;</span>
            <span class="signal-readout ${q ? 'is-high' : ''}" style="padding:10px 14px;">Stored Q = ${q}</span>
            <span class="signal-readout ${qn ? 'is-high' : ''}" style="padding:10px 14px;">Q' = ${qn}</span>
          </div>
          <div class="waveform-box">
            <div style="font-size:0.8125rem;font-weight:600;margin-bottom:6px;">Timing Diagram (CLK, D, Q)</div>
            <svg viewBox="0 0 540 135" width="100%" height="125">
              <text x="4" y="26" font-family="IBM Plex Mono" font-size="11" fill="#475569">CLK</text>
              <text x="4" y="68" font-family="IBM Plex Mono" font-size="11" fill="#475569">D</text>
              <text x="4" y="110" font-family="IBM Plex Mono" font-size="11" fill="#0284c7" font-weight="600">Q</text>
              <g transform="translate(36, 0)">
                <path d="${makePath('clk', 34, 14)}" fill="none" stroke="#334155" stroke-width="2"/>
                <path d="${makePath('d', 76, 56)}" fill="none" stroke="#d97706" stroke-width="2"/>
                <path d="${makePath('q', 118, 98)}" fill="none" stroke="#0284c7" stroke-width="2.5"/>
              </g>
            </svg>
          </div>
        </div>
      `;
      bodyEl.querySelector('#m8-dff-d').addEventListener('click', () => {
        seq.dff.d = seq.dff.d ? 0 : 1;
        renderBody();
      });
      bodyEl.querySelector('#m8-step').addEventListener('click', stepClockPulse);
      bodyEl.querySelector('#m8-auto').addEventListener('click', toggleAuto);
      bodyEl.querySelector('#m8-open-dff').addEventListener('click', () => ctx.openPreset('preset-dff'));
    } else if (activeTab === 'reg') {
      const { load, d, clk, q } = seq.reg;
      const storedDec = (q[0] << 3) | (q[1] << 2) | (q[2] << 1) | q[3];
      bodyEl.innerHTML = `
        <div class="lab-panel" style="margin-top:0;">
          <div class="lab-panel-header">
            <h3 class="lab-panel-title">4-Bit Parallel Register (4 D Flip-Flops)</h3>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-accent btn-sm" id="m8-step">Step Clock (${clk ? '1 -> 0' : '0 -> 1 Rising'})</button>
              <button type="button" class="btn-secondary btn-sm" id="m8-auto">${autoClock ? 'Stop Auto Clock' : 'Slow Auto Clock'}</button>
            </div>
          </div>
          <p>A <strong>register</strong> groups 4 (or 64) D Flip-Flops sharing one Clock and Load Enable line so an entire multi-bit number is captured simultaneously.</p>
          <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin:14px 0;">
            <button type="button" class="bit-switch ${load ? 'is-high' : ''}" id="m8-reg-load"><span class="bit-switch-value">${load}</span><span class="bit-switch-label">LOAD EN</span></button>
            ${d.map((bit, i) => `<button type="button" class="bit-switch ${bit ? 'is-high' : ''}" data-rd="${i}"><span class="bit-switch-value">${bit}</span><span class="bit-switch-label">D${3 - i}</span></button>`).join('')}
            <span class="signal-readout ${clk ? 'is-high' : ''}">CLK=${clk}</span>
          </div>
          <div style="padding:14px;background:var(--bg-surface);border:1px solid var(--border-soft);border-radius:8px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;">
            <strong class="mono">Stored Register Q[3..0]:</strong>
            ${q.map((bit, i) => `<span class="signal-readout ${bit ? 'is-high' : ''}">Q${3 - i}=${bit}</span>`).join('')}
            <span class="mono" style="color:var(--accent-primary);font-weight:700;">= ${q.join('')} (decimal ${storedDec})</span>
          </div>
        </div>
      `;
      bodyEl.querySelector('#m8-reg-load').addEventListener('click', () => { seq.reg.load = seq.reg.load ? 0 : 1; renderBody(); });
      bodyEl.querySelectorAll('[data-rd]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-rd'));
          seq.reg.d[idx] = seq.reg.d[idx] ? 0 : 1;
          renderBody();
        });
      });
      bodyEl.querySelector('#m8-step').addEventListener('click', stepClockPulse);
      bodyEl.querySelector('#m8-auto').addEventListener('click', toggleAuto);
    } else {
      const { enable, clk, count, history } = seq.cnt;
      const bin = count.toString(2).padStart(4, '0');
      bodyEl.innerHTML = `
        <div class="lab-panel" style="margin-top:0;">
          <div class="lab-panel-header">
            <h3 class="lab-panel-title">4-Bit Synchronous Binary Counter (0000 &rarr; 1111)</h3>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-accent btn-sm" id="m8-step">Step Clock (${clk ? '1 -> 0' : '0 -> 1 Rising'})</button>
              <button type="button" class="btn-secondary btn-sm" id="m8-auto">${autoClock ? 'Stop Auto Clock' : 'Slow Auto Clock'}</button>
              <button type="button" class="btn-secondary btn-sm" id="m8-cnt-reset">Reset to 0</button>
            </div>
          </div>
          <p>Feeds a 4-bit register's output back through an incrementer (<code>+1</code>). Each rising clock edge advances the count by 1—just like a CPU's <strong>Program Counter (PC)</strong> stepping through memory instructions.</p>
          <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin:14px 0;">
            <button type="button" class="bit-switch ${enable ? 'is-high' : ''}" id="m8-cnt-en"><span class="bit-switch-value">${enable}</span><span class="bit-switch-label">ENABLE</span></button>
            <span class="signal-readout ${clk ? 'is-high' : ''}">CLK=${clk}</span>
            <div style="padding:10px 16px;background:var(--bg-surface);border:1px solid var(--border-hairline);border-radius:8px;">
              <span class="mono" style="font-size:1.35rem;font-weight:700;color:var(--accent-primary);">${bin}</span>
              <span class="mono" style="margin-left:8px;color:var(--text-muted);">(decimal ${count})</span>
            </div>
          </div>
          <div class="mono" style="font-size:0.8125rem;color:var(--text-secondary);">Recent Sequence: ${history.join(' -> ')}</div>
        </div>
      `;
      bodyEl.querySelector('#m8-cnt-en').addEventListener('click', () => { seq.cnt.enable = seq.cnt.enable ? 0 : 1; renderBody(); });
      bodyEl.querySelector('#m8-cnt-reset').addEventListener('click', () => { seq.cnt.count = 0; seq.cnt.history = [0]; renderBody(); });
      bodyEl.querySelector('#m8-step').addEventListener('click', stepClockPulse);
      bodyEl.querySelector('#m8-auto').addEventListener('click', toggleAuto);
    }
  }

  renderBody();

  return () => {
    if (clockTimer) clearInterval(clockTimer);
  };
}

/* =========================================================================
 * MODULE 9: BUILD A SMALL 4-BIT ALU
 * ========================================================================= */
function renderMod9(container, ctx) {
  let a = 6; // 0110
  let b = 3; // 0011
  let op = 'ADD';

  const ops = [
    { id: 'ADD', code: '000', label: 'ADD (A + B)' },
    { id: 'SUB', code: '001', label: 'SUB (A - B)' },
    { id: 'AND', code: '010', label: 'AND (A & B)' },
    { id: 'OR', code: '011', label: 'OR (A | B)' },
    { id: 'XOR', code: '100', label: 'XOR (A ^ B)' },
    { id: 'NOT', code: '101', label: 'NOT (~A)' },
    { id: 'CMP', code: '110', label: 'COMPARE (A vs B)' }
  ];

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">The Arithmetic Logic Unit (ALU)</h2>
      <p>The <strong>ALU</strong> is the mathematical engine of a CPU. It receives two operands (here 4 bits each: <code>A[3..0]</code> and <code>B[3..0]</code>) plus an <strong>Opcode control signal</strong> telling it whether to perform arithmetic or bitwise logic.</p>
      <div class="callout-panel">
        <strong>Carry vs. Signed Overflow in 4-Bit Arithmetic:</strong>
        <ul style="margin:6px 0 0;padding-left:20px;font-size:0.875rem;">
          <li><strong>Carry (C):</strong> Indicates an unsigned overflow beyond 15 (for example, <code>12 + 6 = 18</code> wraps to <code>0010</code> = 2 with <code>Carry = 1</code>). For subtraction <code>A - B</code> (computed as <code>A + ~B + 1</code>), <code>Carry = 1</code> means no borrow occurred (<code>A &ge; B</code> unsigned).</li>
          <li><strong>Signed Overflow (V):</strong> In 4-bit two's complement (range <code>-8</code> to <code>+7</code>), overflow occurs when adding two positives yields a negative (e.g., <code>5 + 4 = 9</code> wraps to <code>1001</code> = <code>-7</code>) or adding two negatives yields a positive.</li>
        </ul>
      </div>
    </div>

    <div class="lesson-section">
      <div class="lab-panel">
        <div class="lab-panel-header">
          <span class="lab-panel-title">Interactive 4-Bit ALU Simulator</span>
          <button type="button" class="btn-secondary btn-sm" id="m9-open-wb">Open 4-Bit ALU in Circuit Lab</button>
        </div>
        <div id="m9-mount"></div>
      </div>
    </div>
  `;

  const mount = container.querySelector('#m9-mount');

  function toSigned4(n) {
    return n >= 8 ? n - 16 : n;
  }

  function render() {
    const aBits = [3, 2, 1, 0].map((i) => (a >> i) & 1);
    const bBits = [3, 2, 1, 0].map((i) => (b >> i) & 1);
    const selectedOp = ops.find((o) => o.id === op);

    let out = 0;
    let carry = 0;
    let overflow = 0;
    let trace = '';
    let cmpText = '';

    if (op === 'ADD') {
      const full = a + b;
      out = full & 0xf;
      carry = full > 15 ? 1 : 0;
      const sa = toSigned4(a);
      const sb = toSigned4(b);
      const so = toSigned4(out);
      overflow = (sa >= 0 && sb >= 0 && so < 0) || (sa < 0 && sb < 0 && so >= 0) ? 1 : 0;
      trace = `Unsigned: ${a} + ${b} = ${full} -> 4-bit ${out.toString(2).padStart(4, '0')} (${out}), Carry=${carry}. Signed: ${sa} + ${sb} = ${sa + sb} (4-bit reads ${so}, V=${overflow}).`;
    } else if (op === 'SUB') {
      const bInv = (~b) & 0xf;
      const full = a + bInv + 1;
      out = full & 0xf;
      carry = full > 15 ? 1 : 0; // Carry=1 means no borrow (A >= B unsigned)
      const sa = toSigned4(a);
      const sb = toSigned4(b);
      const so = toSigned4(out);
      overflow = (sa >= 0 && sb < 0 && so < 0) || (sa < 0 && sb >= 0 && so >= 0) ? 1 : 0;
      trace = `Two's complement subtraction: A (${a.toString(2).padStart(4, '0')}) + ~B (${bInv.toString(2).padStart(4, '0')}) + 1 = ${out.toString(2).padStart(4, '0')} (${out} unsigned / ${so} signed). Carry=${carry} (${carry ? 'no borrow, A >= B' : 'borrow occurred, A < B'}).`;
    } else if (op === 'AND') {
      out = a & b;
      trace = `Bitwise AND: ${a.toString(2).padStart(4, '0')} & ${b.toString(2).padStart(4, '0')} = ${out.toString(2).padStart(4, '0')}.`;
    } else if (op === 'OR') {
      out = a | b;
      trace = `Bitwise OR: ${a.toString(2).padStart(4, '0')} | ${b.toString(2).padStart(4, '0')} = ${out.toString(2).padStart(4, '0')}.`;
    } else if (op === 'XOR') {
      out = a ^ b;
      trace = `Bitwise XOR: ${a.toString(2).padStart(4, '0')} ^ ${b.toString(2).padStart(4, '0')} = ${out.toString(2).padStart(4, '0')}.`;
    } else if (op === 'NOT') {
      out = (~a) & 0xf;
      trace = `Bitwise NOT on A: ~${a.toString(2).padStart(4, '0')} = ${out.toString(2).padStart(4, '0')} (B is ignored).`;
    } else if (op === 'CMP') {
      const diff = (a + ((~b) & 0xf) + 1) & 0xf;
      out = diff;
      carry = a >= b ? 1 : 0;
      cmpText = a === b ? 'A == B (Equal)' : a > b ? 'A > B (Greater)' : 'A < B (Less)';
      trace = `Comparator performs A - B internally and inspects flags: ${cmpText}.`;
    }

    const zeroFlag = out === 0 ? 1 : 0;
    const negFlag = (out >> 3) & 1;

    mount.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-bottom:16px;">
        <div style="padding:14px;background:var(--bg-surface);border:1px solid var(--border-soft);border-radius:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>Operand A</strong>
            <span class="mono" style="font-size:0.875rem;">${a.toString(2).padStart(4, '0')} = ${a} (signed ${toSigned4(a)})</span>
          </div>
          <div class="bit-row">
            ${aBits.map((bit, i) => `<button type="button" class="bit-switch ${bit ? 'is-high' : ''}" style="min-width:52px;min-height:56px;" data-abit="${3 - i}"><span class="bit-switch-value">${bit}</span><span class="bit-switch-label">A${3 - i}</span></button>`).join('')}
          </div>
        </div>

        <div style="padding:14px;background:var(--bg-surface);border:1px solid var(--border-soft);border-radius:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>Operand B</strong>
            <span class="mono" style="font-size:0.875rem;">${b.toString(2).padStart(4, '0')} = ${b} (signed ${toSigned4(b)})</span>
          </div>
          <div class="bit-row">
            ${bBits.map((bit, i) => `<button type="button" class="bit-switch ${bit ? 'is-high' : ''}" style="min-width:52px;min-height:56px;" data-bbit="${3 - i}"><span class="bit-switch-value">${bit}</span><span class="bit-switch-label">B${3 - i}</span></button>`).join('')}
          </div>
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <div style="font-size:0.8125rem;font-weight:600;color:var(--text-muted);margin-bottom:6px;">Select ALU Operation (Control Opcode)</div>
        <div class="segmented-bar">
          ${ops.map((o) => `<button type="button" class="segmented-btn ${o.id === op ? 'is-active' : ''}" data-op="${o.id}">${o.code}: ${o.label}</button>`).join('')}
        </div>
      </div>

      <div style="padding:16px;background:var(--bg-surface);border:1px solid var(--border-hairline);border-radius:8px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;">
          <div>
            <div style="font-size:0.75rem;color:var(--text-muted);">ALU OUTPUT (${escapeHtml(selectedOp.label)})</div>
            <div class="mono" style="font-size:1.75rem;font-weight:700;color:var(--accent-primary);">
              ${op === 'CMP' ? escapeHtml(cmpText) : `${out.toString(2).padStart(4, '0')} (decimal ${out})`}
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <span class="signal-readout ${carry ? 'is-high' : ''}">C (Carry)=${carry}</span>
            <span class="signal-readout ${zeroFlag ? 'is-high' : ''}">Z (Zero)=${zeroFlag}</span>
            <span class="signal-readout ${negFlag ? 'is-high' : ''}">N (Sign/MSB)=${negFlag}</span>
            <span class="signal-readout ${overflow ? 'is-error' : ''}">V (Overflow)=${overflow}</span>
          </div>
        </div>
        <p style="font-size:0.875rem;margin:0;">${escapeHtml(trace)}</p>
      </div>
    `;

    mount.querySelectorAll('[data-abit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bitPos = Number(btn.getAttribute('data-abit'));
        a ^= 1 << bitPos;
        render();
      });
    });
    mount.querySelectorAll('[data-bbit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bitPos = Number(btn.getAttribute('data-bbit'));
        b ^= 1 << bitPos;
        render();
      });
    });
    mount.querySelectorAll('[data-op]').forEach((btn) => {
      btn.addEventListener('click', () => {
        op = btn.getAttribute('data-op');
        render();
      });
    });
  }

  container.querySelector('#m9-open-wb').addEventListener('click', () => ctx.openPreset('preset-4bit-alu'));
  render();
}

/* =========================================================================
 * MODULE 10: FROM GATES TO A COMPUTER
 * ========================================================================= */
function renderMod10(container, ctx) {
  let activeStage = 0;
  let cpuPc = 0;
  let cpuPhase = 'FETCH';
  let cpuAcc = 0;
  let cpuRegB = 3;

  const program = [
    { addr: 0, text: 'LOAD A, #5', op: 'LOAD', val: 5 },
    { addr: 1, text: 'ADD A, #3', op: 'ADD', val: 3 },
    { addr: 2, text: 'ADD A, #2', op: 'ADD', val: 2 },
    { addr: 3, text: 'HALT', op: 'HALT', val: 0 }
  ];

  const stages = [
    {
      name: '1. Transistor Switches',
      buildsOn: 'Semiconductor physics & electrical signals',
      summary: 'Microscopic voltage-controlled switches turn electricity on or off, creating reliable LOW (0) and HIGH (1) digital states.',
      diagram: `<svg viewBox="0 0 380 120" width="100%"><rect x="20" y="20" width="100" height="80" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="1.6"/><text x="70" y="55" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Gate Input</text><text x="70" y="75" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" fill="#0284c7">0 or 1</text><line x1="120" y1="60" x2="170" y2="60" stroke="#0284c7" stroke-width="2.5"/><circle cx="215" cy="60" r="32" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><text x="215" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">MOSFET</text><line x1="247" y1="60" x2="355" y2="60" stroke="#334155" stroke-width="2.5"/></svg>`
    },
    {
      name: '2. Logic Gates',
      buildsOn: 'Wiring 2 to 6 transistors together',
      summary: 'Complementary transistor networks implement NOT, NAND, NOR, AND, OR, and XOR—turning raw electrical switching into Boolean truth.',
      diagram: `<svg viewBox="0 0 380 120" width="100%"><rect x="24" y="24" width="90" height="72" rx="6" fill="#fff" stroke="#334155" stroke-width="1.6"/><text x="69" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="12" font-weight="600">NAND</text><rect x="144" y="24" width="90" height="72" rx="6" fill="#fff" stroke="#334155" stroke-width="1.6"/><text x="189" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="12" font-weight="600">AND/OR</text><rect x="264" y="24" width="90" height="72" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/><text x="309" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="12" font-weight="600">XOR</text></svg>`
    },
    {
      name: '3. Combinational Circuits',
      buildsOn: 'Connecting logic gates without feedback loops',
      summary: 'Gates combine into Decoders, Encoders, and Comparators whose outputs immediately reflect current inputs.',
      diagram: `<svg viewBox="0 0 380 120" width="100%"><rect x="30" y="22" width="130" height="76" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="1.6"/><text x="95" y="56" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">2:4 Decoder</text><text x="95" y="74" text-anchor="middle" font-family="IBM Plex Mono" font-size="10" fill="#475569">Opcode -&gt; Select</text><line x1="160" y1="60" x2="215" y2="60" stroke="#0284c7" stroke-width="2.5"/><rect x="215" y="22" width="135" height="76" rx="6" fill="#fff" stroke="#334155" stroke-width="1.6"/><text x="282" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Comparator</text></svg>`
    },
    {
      name: '4. Adders & Multiplexers',
      buildsOn: 'Combinational blocks structured for arithmetic & routing',
      summary: 'Chained Full Adders perform binary arithmetic while Multiplexers route selected data streams across shared buses.',
      diagram: `<svg viewBox="0 0 380 120" width="100%"><rect x="28" y="22" width="145" height="76" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/><text x="100" y="55" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">4-Bit Ripple Adder</text><text x="100" y="75" text-anchor="middle" font-family="IBM Plex Mono" font-size="10">FA0-&gt;FA1-&gt;FA2-&gt;FA3</text><line x1="173" y1="60" x2="220" y2="60" stroke="#0284c7" stroke-width="2.5"/><rect x="220" y="22" width="130" height="76" rx="6" fill="#fff" stroke="#334155" stroke-width="1.6"/><text x="285" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Mux Bus Selector</text></svg>`
    },
    {
      name: '5. Flip-Flops & Registers',
      buildsOn: 'Adding feedback and a shared clock signal to gates',
      summary: 'D Flip-Flops remember 1 bit across clock edges; grouping them builds Registers, Counters, and fast CPU scratchpads.',
      diagram: `<svg viewBox="0 0 380 120" width="100%"><rect x="30" y="22" width="140" height="76" rx="6" fill="#fff" stroke="#334155" stroke-width="1.6"/><text x="100" y="56" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Program Counter</text><text x="100" y="74" text-anchor="middle" font-family="IBM Plex Mono" font-size="10">CLK-Synced Counter</text><rect x="205" y="22" width="145" height="76" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/><text x="277" y="56" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Register File</text><text x="277" y="74" text-anchor="middle" font-family="IBM Plex Mono" font-size="10">R0, R1, Accumulator</text></svg>`
    },
    {
      name: '6. ALU & Control Logic',
      buildsOn: 'Combining Adders, Muxes, Decoders, and Status Registers',
      summary: 'Control logic decodes each instruction in memory and sets Mux & ALU control wires to compute and store the result.',
      diagram: `<svg viewBox="0 0 380 120" width="100%"><rect x="24" y="22" width="130" height="76" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.6"/><text x="89" y="56" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Control Decoder</text><text x="89" y="74" text-anchor="middle" font-family="IBM Plex Mono" font-size="10">Opcode -&gt; Wires</text><line x1="154" y1="60" x2="210" y2="60" stroke="#d97706" stroke-width="2.5"/><rect x="210" y="22" width="145" height="76" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/><text x="282" y="56" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">4-Bit ALU + Flags</text><text x="282" y="74" text-anchor="middle" font-family="IBM Plex Mono" font-size="10">ADD / SUB / LOGIC</text></svg>`
    },
    {
      name: '7. Simplified CPU (Fetch-Decode-Execute)',
      buildsOn: 'Connecting Memory, Program Counter, Control Unit, Registers & ALU',
      summary: 'On every clock cycle, the CPU fetches an instruction from memory, decodes its opcode, and executes it using the ALU and Registers.',
      diagram: `<svg viewBox="0 0 380 120" width="100%"><rect x="12" y="24" width="76" height="72" rx="6" fill="#f8fafc" stroke="#334155"/><text x="50" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">PC / RAM</text><line x1="88" y1="60" x2="112" y2="60" stroke="#0284c7" stroke-width="2"/><rect x="112" y="24" width="76" height="72" rx="6" fill="#fef3c7" stroke="#d97706"/><text x="150" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Control</text><line x1="188" y1="60" x2="212" y2="60" stroke="#0284c7" stroke-width="2"/><rect x="212" y="24" width="76" height="72" rx="6" fill="#e0f2fe" stroke="#0284c7"/><text x="250" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">ALU</text><line x1="288" y1="60" x2="308" y2="60" stroke="#0284c7" stroke-width="2"/><rect x="308" y="24" width="60" height="72" rx="6" fill="#f8fafc" stroke="#334155"/><text x="338" y="64" text-anchor="middle" font-family="IBM Plex Mono" font-size="11" font-weight="600">Regs</text></svg>`
    }
  ];

  container.innerHTML = `
    <div class="lesson-section prose-block">
      <h2 class="section-title">The Hardware Abstraction Ladder</h2>
      <p>Every modern computer is built in layers of abstraction. Click any stage in the stack below to see how it builds directly upon the previous layer.</p>
      <div class="callout-panel">
        <strong>Scope &amp; Realism Note:</strong> This final model illustrates the foundational Fetch-Decode-Execute loop of a simplified teaching CPU. Real modern processors (x86-64, ARM64) add deep instruction pipelines, multi-level caches, branch predictors, out-of-order execution, virtual memory MMUs, SIMD vector units, and billions of transistors.
      </div>
    </div>

    <div class="lesson-section" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:20px;align-items:start;">
      <div class="arch-ladder" id="m10-ladder"></div>
      <div id="m10-detail"></div>
    </div>
  `;

  const ladderEl = container.querySelector('#m10-ladder');
  const detailEl = container.querySelector('#m10-detail');

  function stepCpu() {
    const instr = program[cpuPc];
    if (cpuPhase === 'FETCH') {
      cpuPhase = 'DECODE';
    } else if (cpuPhase === 'DECODE') {
      cpuPhase = 'EXECUTE';
    } else {
      if (instr.op === 'LOAD') {
        cpuAcc = instr.val;
        cpuPc++;
        cpuPhase = 'FETCH';
      } else if (instr.op === 'ADD') {
        cpuRegB = instr.val;
        cpuAcc = (cpuAcc + instr.val) & 0xf;
        cpuPc++;
        cpuPhase = 'FETCH';
      } else {
        cpuPhase = 'HALTED';
      }
    }
    renderDetail();
  }

  function renderLadder() {
    ladderEl.innerHTML = stages
      .map(
        (s, idx) => `
      <button type="button" class="arch-stage-btn ${idx === activeStage ? 'is-active' : ''}" data-st="${idx}">
        <span style="font-weight:600;font-size:0.9375rem;">${escapeHtml(s.name)}</span>
        <span class="mono" style="font-size:0.75rem;color:var(--text-muted);">Layer ${idx + 1}/7</span>
      </button>
      ${idx < stages.length - 1 ? '<div class="arch-arrow" aria-hidden="true">&darr;</div>' : ''}
    `
      )
      .join('');

    ladderEl.querySelectorAll('[data-st]').forEach((b) => {
      b.addEventListener('click', () => {
        activeStage = Number(b.getAttribute('data-st'));
        renderLadder();
        renderDetail();
      });
    });
  }

  function renderDetail() {
    const s = stages[activeStage];
    const instr = program[cpuPc] || program[program.length - 1];

    detailEl.innerHTML = `
      <div class="lab-panel" style="margin-top:0;">
        <div class="lab-panel-header">
          <div>
            <h3 class="lab-panel-title">${escapeHtml(s.name)}</h3>
            <div style="font-size:0.8125rem;color:var(--text-muted);">Builds on: ${escapeHtml(s.buildsOn)}</div>
          </div>
        </div>
        <div style="background:#fff;border:1px solid var(--border-soft);border-radius:8px;padding:12px;margin-bottom:14px;">
          ${s.diagram}
        </div>
        <p>${escapeHtml(s.summary)}</p>

        ${
          activeStage === 6
            ? `
          <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border-soft);">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
              <strong>Mini-CPU Step Simulator</strong>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn-accent btn-sm" id="m10-cpu-step" ${cpuPhase === 'HALTED' ? 'disabled' : ''}>Step Cycle</button>
                <button type="button" class="btn-secondary btn-sm" id="m10-cpu-reset">Reset CPU</button>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
              <span class="signal-readout is-high">Phase: ${cpuPhase}</span>
              <span class="signal-readout">PC: ${cpuPc}</span>
              <span class="signal-readout ${cpuAcc ? 'is-high' : ''}">Accumulator A: ${cpuAcc} (${cpuAcc.toString(2).padStart(4, '0')})</span>
              <span class="signal-readout">Operand B: ${cpuRegB}</span>
            </div>
            <div class="table-scroll">
              <table class="truth-table">
                <thead><tr><th>Addr</th><th>Instruction</th></tr></thead>
                <tbody>
                  ${program.map((p, i) => `<tr class="${i === cpuPc ? 'is-active-row' : ''}"><td>${p.addr}</td><td>${p.text}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>`
            : `<div style="margin-top:14px;"><button type="button" class="btn-secondary btn-sm" id="m10-next-stage">${activeStage < 6 ? 'Next Layer &rarr;' : ''}</button></div>`
        }
      </div>
    `;

    const nextBtn = detailEl.querySelector('#m10-next-stage');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        activeStage = Math.min(6, activeStage + 1);
        renderLadder();
        renderDetail();
      });
    }

    const stepBtn = detailEl.querySelector('#m10-cpu-step');
    if (stepBtn) {
      stepBtn.addEventListener('click', stepCpu);
    }
    const resetBtn = detailEl.querySelector('#m10-cpu-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        cpuPc = 0;
        cpuPhase = 'FETCH';
        cpuAcc = 0;
        cpuRegB = 3;
        renderDetail();
      });
    }
  }

  renderLadder();
  renderDetail();
}
