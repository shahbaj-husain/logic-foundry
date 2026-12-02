import { createCircuitEditor, escapeHtml } from './components/circuitEditor.js';
import { renderModulePartA } from './components/labsPartA.js';
import { renderModulePartB } from './components/labsPartB.js';
import { CHALLENGES } from './data/challenges.js';
import { CURRICULUM_MODULES } from './data/curriculumModules.js';
import { WORKBENCH_PRESETS } from './data/presets.js';
import {
  deleteSavedCircuit,
  loadActiveWorkspaceCircuit,
  loadProgress,
  loadSavedCircuits,
  markLessonCompleted,
  recordChallengePassed,
  resetAllProgress,
  sanitizeCircuitForSave,
  saveActiveWorkspaceCircuit,
  saveNamedCircuit,
  saveProgress,
  validateCircuitJSON
} from './storage/storage.js';

const mainViewport = document.getElementById('main-viewport');
const modalRoot = document.getElementById('modal-root');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');
const btnOpenStorage = document.getElementById('btn-open-storage');
const brandLink = document.getElementById('brand-link');

let progress = loadProgress();
let currentView = progress.lastView || 'curriculum';
let currentModuleId = progress.lastModuleId || 'mod-0';
let activePresetId = null;
let activeChallengeId = null;
let workspaceCircuit = loadActiveWorkspaceCircuit() || clone(WORKBENCH_PRESETS[0].circuit);

let activeCleanup = null;
let activeEditor = null;

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function setWorkspaceCircuit(c) {
  workspaceCircuit = clone(c);
  saveActiveWorkspaceCircuit(workspaceCircuit);
}

function getWorkspaceCircuit() {
  return clone(workspaceCircuit);
}

function navigateTo(view, opts = {}) {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  activeEditor = null;

  currentView = view;
  if (opts.moduleId) currentModuleId = opts.moduleId;
  activePresetId = opts.presetId || null;
  activeChallengeId = opts.challengeId || null;

  progress.lastView = currentView;
  progress.lastModuleId = currentModuleId;
  saveProgress(progress);

  document.querySelectorAll('.nav-link[data-view]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-view') === currentView);
  });

  renderCurrentView();
}

function openPreset(presetId) {
  navigateTo('workbenches', { presetId });
}

function openChallenge(challengeId) {
  navigateTo('challenges', { challengeId });
}

const appCtx = {
  getWorkspaceCircuit,
  setWorkspaceCircuit,
  navigateTo,
  openPreset,
  openChallenge
};

function renderCurrentView() {
  mainViewport.innerHTML = '';
  if (currentView === 'curriculum') {
    renderCurriculumView();
  } else if (currentView === 'sandbox') {
    renderSandboxView();
  } else if (currentView === 'workbenches') {
    renderWorkbenchesView();
  } else if (currentView === 'challenges') {
    renderChallengesView();
  }
}

/* =========================================================================
 * VIEW 1: CURRICULUM (MODULES 00 - 10)
 * ========================================================================= */
function renderCurriculumView() {
  const mod = CURRICULUM_MODULES.find((m) => m.id === currentModuleId) || CURRICULUM_MODULES[0];
  const modIdx = CURRICULUM_MODULES.findIndex((m) => m.id === mod.id);
  const completedCount = progress.completedLessons.length;
  const pct = Math.round((completedCount / CURRICULUM_MODULES.length) * 100);
  const isDone = progress.completedLessons.includes(mod.id);

  mainViewport.innerHTML = `
    <div class="curriculum-layout">
      <aside class="module-sidebar" aria-label="Course Modules">
        <div class="sidebar-heading">
          <span>Course Progress</span>
          <span class="mono">${completedCount}/${CURRICULUM_MODULES.length} (${pct}%)</span>
        </div>
        <div class="progress-bar-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>
        <ul class="module-nav-list">
          ${CURRICULUM_MODULES.map((m) => {
            const active = m.id === mod.id;
            const done = progress.completedLessons.includes(m.id);
            return `
              <li>
                <button type="button" class="module-nav-btn ${active ? 'is-active' : ''}" data-mod-id="${m.id}">
                  <span class="module-nav-title"><span class="mono" style="color:var(--text-muted);margin-right:4px;">${m.index}.</span> ${escapeHtml(m.title)}</span>
                  ${done ? '<span class="module-status-text">Done</span>' : ''}
                </button>
              </li>
            `;
          }).join('')}
        </ul>
      </aside>

      <article class="lesson-main">
        <header class="lesson-header">
          <div>
            <div class="lesson-kicker">Module ${mod.index} of 10 · Estimated ${mod.duration}</div>
            <h1 class="lesson-title">${escapeHtml(mod.title)}</h1>
            <div class="lesson-meta-row">
              <span>${escapeHtml(mod.summary)}</span>
            </div>
          </div>
          <button type="button" id="btn-complete-mod" class="${isDone ? 'btn-secondary' : 'btn-accent'} btn-sm">
            ${isDone ? 'Completed' : 'Mark Module Complete'}
          </button>
        </header>

        <div id="lesson-body-mount"></div>

        <footer class="lesson-footer-nav">
          <button type="button" class="btn-secondary" id="btn-prev-mod" ${modIdx === 0 ? 'disabled' : ''}>&larr; Previous Module</button>
          <button type="button" class="btn-primary" id="btn-next-mod" ${modIdx === CURRICULUM_MODULES.length - 1 ? 'disabled' : ''}>Next Module &rarr;</button>
        </footer>
      </article>
    </div>
    ${renderSiteFooter()}
  `;

  mainViewport.querySelectorAll('[data-mod-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo('curriculum', { moduleId: btn.getAttribute('data-mod-id') });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  mainViewport.querySelector('#btn-complete-mod').addEventListener('click', () => {
    progress = markLessonCompleted(mod.id);
    renderCurriculumView();
  });

  mainViewport.querySelector('#btn-prev-mod').addEventListener('click', () => {
    if (modIdx > 0) {
      navigateTo('curriculum', { moduleId: CURRICULUM_MODULES[modIdx - 1].id });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  mainViewport.querySelector('#btn-next-mod').addEventListener('click', () => {
    progress = markLessonCompleted(mod.id);
    if (modIdx < CURRICULUM_MODULES.length - 1) {
      navigateTo('curriculum', { moduleId: CURRICULUM_MODULES[modIdx + 1].id });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  const bodyMount = mainViewport.querySelector('#lesson-body-mount');
  const partACleanup = renderModulePartA(mod.id, bodyMount, appCtx);
  const partBCleanup = !partACleanup ? renderModulePartB(mod.id, bodyMount, appCtx) : null;
  activeCleanup = () => {
    if (typeof partACleanup === 'function') partACleanup();
    if (typeof partBCleanup === 'function') partBCleanup();
  };
}

/* =========================================================================
 * VIEW 2: FULL-SCREEN CIRCUIT LAB
 * ========================================================================= */
function renderSandboxView() {
  const editor = createCircuitEditor(mainViewport, {
    initialCircuit: workspaceCircuit,
    onChange: (c) => setWorkspaceCircuit(c)
  });
  activeEditor = editor;
  activeCleanup = () => editor.destroy();
}

/* =========================================================================
 * VIEW 3: GUIDED PROJECT WORKBENCHES
 * ========================================================================= */
function renderWorkbenchesView() {
  if (!activePresetId) {
    mainViewport.innerHTML = `
      <div class="hub-container">
        <div class="hub-header">
          <div>
            <h1 style="font-size:1.75rem;">Guided Project Workbenches</h1>
            <p style="margin-top:6px;">Open any prebuilt digital system directly inside the live circuit editor. Inspect every wire, highlight individual components, toggle inputs, and modify the design freely.</p>
          </div>
        </div>
        <div class="hub-grid">
          ${WORKBENCH_PRESETS.map(
            (p, idx) => `
            <div class="hub-card">
              <div>
                <div class="hub-card-meta">
                  <span>Example ${String(idx + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escapeHtml(p.level)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${p.circuit.nodes.length} parts</span>
                </div>
                <h2 class="hub-card-title">${escapeHtml(p.title)}</h2>
                <p style="font-size:0.875rem;">${escapeHtml(p.summary)}</p>
              </div>
              <div>
                <button type="button" class="btn-primary btn-sm" data-open-preset="${p.id}">Open Workbench</button>
              </div>
            </div>
          `
          ).join('')}
        </div>
      </div>
      ${renderSiteFooter()}
    `;
    mainViewport.querySelectorAll('[data-open-preset]').forEach((b) => {
      b.addEventListener('click', () => openPreset(b.getAttribute('data-open-preset')));
    });
    return;
  }

  const preset = WORKBENCH_PRESETS.find((p) => p.id === activePresetId) || WORKBENCH_PRESETS[0];
  const editor = createCircuitEditor(mainViewport, {
    initialCircuit: clone(preset.circuit),
    onResetOriginal: () => clone(preset.circuit),
    onChange: (c) => setWorkspaceCircuit(c)
  });
  activeEditor = editor;
  activeCleanup = () => editor.destroy();

  const extra = editor.getExtraSlotEl();
  extra.innerHTML = `
    <div class="inspector-section">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <button type="button" class="btn-ghost btn-sm" id="wb-back">&larr; All Workbenches</button>
        <span class="mono" style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(preset.level)}</span>
      </div>
      <h3 class="inspector-title">${escapeHtml(preset.title)}</h3>
      <p style="font-size:0.84rem;margin-bottom:10px;"><strong>Purpose:</strong> ${escapeHtml(preset.purpose)}</p>
      <div style="font-size:0.8125rem;font-weight:600;margin-bottom:6px;">Highlight Components:</div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
        ${preset.annotations
          .map(
            (ann) => `
          <button type="button" class="btn-secondary btn-sm" style="justify-content:flex-start;text-align:left;white-space:normal;min-height:auto;padding:8px 10px;" data-hl-node="${ann.nodeId}">
            <div>
              <div style="font-weight:600;font-size:0.8125rem;">${escapeHtml(ann.title)}</div>
              <div style="font-weight:400;font-size:0.78rem;color:var(--text-secondary);">${escapeHtml(ann.note)}</div>
            </div>
          </button>`
          )
          .join('')}
      </div>
      <div style="font-size:0.8125rem;font-weight:600;margin-bottom:4px;">Wire Connections:</div>
      <ul style="margin:0;padding-left:18px;font-size:0.8rem;color:var(--text-secondary);">
        ${preset.connections.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
      </ul>
    </div>
  `;

  extra.querySelector('#wb-back').addEventListener('click', () => navigateTo('workbenches'));
  extra.querySelectorAll('[data-hl-node]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editor.setHighlightNode(btn.getAttribute('data-hl-node'));
    });
  });
}

/* =========================================================================
 * VIEW 4: LEARN BY BUILDING CHALLENGES
 * ========================================================================= */
function renderChallengesView() {
  if (!activeChallengeId) {
    const passedCount = Object.values(progress.challengeResults).filter((r) => r.passed).length;
    mainViewport.innerHTML = `
      <div class="hub-container">
        <div class="hub-header">
          <div>
            <h1 style="font-size:1.75rem;">Learn By Building Challenges</h1>
            <p style="margin-top:6px;">Solve 10 progressive hardware design challenges by wiring real logic circuits. Automated tests verify every input combination.</p>
          </div>
          <div class="mono" style="font-size:0.9375rem;font-weight:600;">Solved: ${passedCount} / ${CHALLENGES.length}</div>
        </div>
        <div class="hub-grid">
          ${CHALLENGES.map((ch, idx) => {
            const passed = Boolean(progress.challengeResults[ch.id]?.passed);
            return `
              <div class="hub-card">
                <div>
                  <div class="hub-card-meta">
                    <span>Challenge ${String(idx + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(ch.difficulty)}</span>
                    <span aria-hidden="true">·</span>
                    <span style="color:${passed ? 'var(--state-success)' : 'var(--text-muted)'};">${passed ? 'Verified' : 'Unsolved'}</span>
                  </div>
                  <h2 class="hub-card-title">${escapeHtml(ch.title)}</h2>
                  <p style="font-size:0.875rem;">${escapeHtml(ch.goal)}</p>
                </div>
                <div>
                  <button type="button" class="btn-primary btn-sm" data-open-chal="${ch.id}">${passed ? 'Practice Again' : 'Start Challenge'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      ${renderSiteFooter()}
    `;
    mainViewport.querySelectorAll('[data-open-chal]').forEach((b) => {
      b.addEventListener('click', () => openChallenge(b.getAttribute('data-open-chal')));
    });
    return;
  }

  const ch = CHALLENGES.find((c) => c.id === activeChallengeId) || CHALLENGES[0];
  let revealedHints = 0;
  let lastVerifyResult = null;
  let alreadyPassed = Boolean(progress.challengeResults[ch.id]?.passed);

  const editor = createCircuitEditor(mainViewport, {
    initialCircuit: clone(ch.starterCircuit),
    allowedTypes: ch.allowedTypes,
    onResetOriginal: () => clone(ch.starterCircuit)
  });
  activeEditor = editor;
  activeCleanup = () => editor.destroy();

  const extra = editor.getExtraSlotEl();

  function renderChallengeSidebar() {
    const hintsHtml = ch.hints
      .slice(0, revealedHints)
      .map((h, i) => `<div style="padding:8px 10px;background:var(--bg-canvas);border:1px solid var(--border-soft);border-radius:6px;font-size:0.8125rem;margin-bottom:6px;"><strong>Hint ${i + 1}:</strong> ${escapeHtml(h)}</div>`)
      .join('');

    extra.innerHTML = `
      <div class="inspector-section">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <button type="button" class="btn-ghost btn-sm" id="ch-back">&larr; All Challenges</button>
          <span class="mono" style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(ch.difficulty)}</span>
        </div>
        <h3 class="inspector-title">${escapeHtml(ch.title)}</h3>
        <p style="font-size:0.84rem;margin-bottom:10px;">${escapeHtml(ch.goal)}</p>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <button type="button" class="btn-accent btn-sm" id="ch-verify">Verify Circuit</button>
          <button type="button" class="btn-secondary btn-sm" id="ch-hint" ${revealedHints >= ch.hints.length ? 'disabled' : ''}>
            ${revealedHints === 0 ? 'Show Hint (1/3)' : revealedHints < ch.hints.length ? `Next Hint (${revealedHints + 1}/${ch.hints.length})` : 'All Hints Shown'}
          </button>
        </div>

        ${
          lastVerifyResult
            ? `<div style="margin-bottom:10px;"><span class="signal-readout ${lastVerifyResult.passed ? 'is-success' : 'is-error'}" style="white-space:normal;line-height:1.4;padding:8px 10px;">${escapeHtml(lastVerifyResult.feedback)}</span></div>`
            : ''
        }

        ${hintsHtml}

        ${
          (lastVerifyResult?.passed || alreadyPassed)
            ? `<div class="callout-panel" style="margin:10px 0 0;padding:12px;font-size:0.8125rem;">
                <strong>Solution Explanation:</strong> ${escapeHtml(ch.solutionExplanation)}
              </div>`
            : ''
        }
      </div>
    `;

    extra.querySelector('#ch-back').addEventListener('click', () => navigateTo('challenges'));
    extra.querySelector('#ch-hint').addEventListener('click', () => {
      if (revealedHints < ch.hints.length) {
        revealedHints++;
        renderChallengeSidebar();
      }
    });
    extra.querySelector('#ch-verify').addEventListener('click', () => {
      const built = editor.getCircuit();
      lastVerifyResult = ch.verify(built);
      if (lastVerifyResult.passed) {
        progress = recordChallengePassed(ch.id);
        alreadyPassed = true;
      }
      renderChallengeSidebar();
    });
  }

  renderChallengeSidebar();
}

/* =========================================================================
 * MODAL: SAVE, LOAD, JSON EXPORT / IMPORT & PROGRESS RESET
 * ========================================================================= */
function openStorageModal() {
  modalRoot.hidden = false;
  renderStorageModalBody();
}

function closeStorageModal() {
  modalRoot.hidden = true;
}

function renderStorageModalBody(feedback = null) {
  const currentCircuit = activeEditor ? activeEditor.getCircuit() : workspaceCircuit;
  const saved = loadSavedCircuits();
  const exportJson = JSON.stringify(sanitizeCircuitForSave(currentCircuit), null, 2);

  modalTitle.textContent = 'Save, Load, Export & Import Circuits';
  modalBody.innerHTML = `
    ${
      feedback
        ? `<div class="signal-readout ${feedback.ok ? 'is-success' : 'is-error'}" style="white-space:normal;padding:10px 12px;">${escapeHtml(feedback.msg)}</div>`
        : ''
    }

    <div>
      <h3 style="font-size:0.9375rem;margin-bottom:8px;">Save Current Circuit to Browser</h3>
      <div style="display:flex;gap:8px;">
        <input id="st-save-name" type="text" class="text-input" placeholder="Circuit name (e.g., My 2-Bit Adder)" value="${escapeHtml(currentCircuit.name || '')}" />
        <button type="button" id="st-save-btn" class="btn-accent btn-sm">Save</button>
      </div>
    </div>

    <div>
      <h3 style="font-size:0.9375rem;margin-bottom:8px;">Saved Circuits (${saved.length})</h3>
      ${
        saved.length === 0
          ? `<p style="font-size:0.84rem;color:var(--text-muted);">No saved circuits yet. Save your workspace above to reopen it anytime.</p>`
          : `<div style="display:flex;flex-direction:column;gap:8px;max-height:170px;overflow-y:auto;">
              ${saved
                .map(
                  (item) => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border:1px solid var(--border-soft);border-radius:6px;">
                  <div>
                    <div style="font-weight:600;font-size:0.875rem;">${escapeHtml(item.name)}</div>
                    <div class="mono" style="font-size:0.75rem;color:var(--text-muted);">${item.circuit.nodes.length} parts · ${new Date(item.savedAt).toLocaleDateString()}</div>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="btn-secondary btn-sm" data-load-id="${item.id}">Load</button>
                    <button type="button" class="btn-danger btn-sm" data-del-id="${item.id}">Delete</button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>`
      }
    </div>

    <div>
      <h3 style="font-size:0.9375rem;margin-bottom:8px;">Export / Import JSON Configuration</h3>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <button type="button" id="st-download-json" class="btn-secondary btn-sm">Download .json File</button>
        <label class="btn-secondary btn-sm" style="cursor:pointer;">
          Upload .json File
          <input type="file" id="st-upload-file" accept=".json,application/json" hidden />
        </label>
      </div>
      <textarea id="st-json-box" class="textarea-input" aria-label="Circuit JSON Configuration">${escapeHtml(exportJson)}</textarea>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px;">
        <button type="button" id="st-import-text" class="btn-primary btn-sm">Import JSON into Workspace</button>
        <button type="button" id="st-reset-all" class="btn-danger btn-sm">Reset Workspace &amp; Progress</button>
      </div>
    </div>
  `;

  modalBody.querySelector('#st-save-btn').addEventListener('click', () => {
    const name = modalBody.querySelector('#st-save-name').value;
    try {
      saveNamedCircuit(name, currentCircuit);
      renderStorageModalBody({ ok: true, msg: `Saved "${name.trim()}" to localStorage.` });
    } catch (err) {
      renderStorageModalBody({ ok: false, msg: err.message });
    }
  });

  modalBody.querySelectorAll('[data-load-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-load-id');
      const found = saved.find((s) => s.id === id);
      if (found) {
        const res = validateCircuitJSON(found.circuit);
        if (res.valid) {
          setWorkspaceCircuit(res.circuit);
          closeStorageModal();
          if (activeEditor && currentView === 'sandbox') {
            activeEditor.loadCircuit(res.circuit);
          } else {
            navigateTo('sandbox');
          }
        } else {
          renderStorageModalBody({ ok: false, msg: res.error });
        }
      }
    });
  });

  modalBody.querySelectorAll('[data-del-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteSavedCircuit(btn.getAttribute('data-del-id'));
      renderStorageModalBody({ ok: true, msg: 'Saved circuit deleted.' });
    });
  });

  modalBody.querySelector('#st-download-json').addEventListener('click', () => {
    const blob = new Blob([exportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(currentCircuit.name || 'logic-foundry-circuit').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  modalBody.querySelector('#st-upload-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      modalBody.querySelector('#st-json-box').value = String(reader.result || '');
      importJsonFromBox();
    };
    reader.readAsText(file);
  });

  function importJsonFromBox() {
    const rawText = modalBody.querySelector('#st-json-box').value;
    try {
      const parsed = JSON.parse(rawText);
      const check = validateCircuitJSON(parsed);
      if (!check.valid) {
        renderStorageModalBody({ ok: false, msg: `Validation Failed: ${check.error}` });
        return;
      }
      setWorkspaceCircuit(check.circuit);
      closeStorageModal();
      if (activeEditor && currentView === 'sandbox') {
        activeEditor.loadCircuit(check.circuit);
      } else {
        navigateTo('sandbox');
      }
    } catch {
      renderStorageModalBody({ ok: false, msg: 'Invalid JSON syntax. Please check commas, brackets, and quotes.' });
    }
  }

  modalBody.querySelector('#st-import-text').addEventListener('click', importJsonFromBox);

  modalBody.querySelector('#st-reset-all').addEventListener('click', () => {
    progress = resetAllProgress();
    setWorkspaceCircuit(clone(WORKBENCH_PRESETS[0].circuit));
    closeStorageModal();
    navigateTo('curriculum', { moduleId: 'mod-0' });
  });
}

/* =========================================================================
 * GLOBAL NAVIGATION WIRING
 * ========================================================================= */
document.querySelectorAll('.nav-link[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    navigateTo(btn.getAttribute('data-view'));
  });
});

brandLink.addEventListener('click', (e) => {
  e.preventDefault();
  navigateTo('curriculum', { moduleId: 'mod-0' });
});

btnOpenStorage.addEventListener('click', openStorageModal);
modalClose.addEventListener('click', closeStorageModal);
modalRoot.addEventListener('click', (e) => {
  if (e.target === modalRoot) closeStorageModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalRoot.hidden) {
    closeStorageModal();
  }
});

function renderSiteFooter() {
  return `
    <footer class="site-footer">
      <span>Logic Foundry &mdash; Interactive Digital Logic &amp; Circuit Laboratory</span>
      <span>100% client-side &middot; Progress saved locally in your browser</span>
    </footer>
  `;
}

// Boot application
navigateTo(currentView, { moduleId: currentModuleId });
