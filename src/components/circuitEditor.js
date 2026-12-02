import { WORKBENCH_PRESETS } from '../data/presets.js';
import {
  COMPONENT_DEFS,
  createNode,
  evaluateCircuit,
  generateTruthTable,
  getPinPosition,
  validateWireConnection
} from '../engine/logicEngine.js';
import { renderGateGlyphMarkup } from './svgSymbols.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Mounts an interactive drag-and-drop SVG circuit editor into `container`.
 * Supports mouse & touch dragging, wire routing, live evaluation, truth table generation,
 * error/cycle detection, workbench annotations, and challenge verification hooks.
 */
export function createCircuitEditor(container, options = {}) {
  const state = {
    circuit: cloneCircuit(options.initialCircuit || { name: 'Workspace Circuit', nodes: [], wires: [] }),
    selectedNodeId: null,
    selectedWireId: null,
    highlightedNodeId: null,
    pendingWireFrom: null, // { nodeId, pinId, x, y }
    pointerPos: { x: 0, y: 0 },
    draggingNode: null, // { nodeId, offsetX, offsetY, moved }
    draggingNewType: null,
    errorBanner: '',
    autoClockId: null,
    autoClockRunning: false,
    evalResult: null,
    allowedTypes: options.allowedTypes || null,
    zoom: 1
  };

  let onChange = options.onChange || (() => {});
  const showQuickLoad = !options.allowedTypes && !options.onResetOriginal && options.showQuickLoad !== false;

  // Build structural DOM
  container.innerHTML = `
    <div class="circuit-lab-shell">
      <div class="circuit-toolbar">
        <div class="circuit-toolbar-group">
          <strong class="mono" style="font-size:0.875rem;" data-el="circuit-title"></strong>
          ${
            showQuickLoad
              ? `<select class="select-input" style="width:auto;min-height:34px;padding:4px 10px;font-size:0.8125rem;" data-action="quick-load" aria-label="Load example circuit">
                  <option value="">Load Example...</option>
                  ${WORKBENCH_PRESETS.map((p) => `<option value="${p.id}">${escapeHtml(p.title)}</option>`).join('')}
                </select>`
              : ''
          }
          <button type="button" class="btn-secondary btn-sm" data-action="step-clock" hidden>Step Clock</button>
          <button type="button" class="btn-secondary btn-sm" data-action="toggle-autoclock" hidden>Auto Clock: Off</button>
        </div>
        <div class="circuit-toolbar-group">
          <div class="segmented-bar" style="padding:2px;" aria-label="Canvas Zoom">
            <button type="button" class="segmented-btn" style="min-height:30px;padding:3px 9px;" data-action="zoom-out" title="Zoom Out">-</button>
            <button type="button" class="segmented-btn" style="min-height:30px;padding:3px 9px;" data-action="zoom-reset" data-el="zoom-label" title="Reset Zoom">100%</button>
            <button type="button" class="segmented-btn" style="min-height:30px;padding:3px 9px;" data-action="zoom-in" title="Zoom In">+</button>
          </div>
          <button type="button" class="btn-secondary btn-sm" data-action="delete-selected" disabled>Delete Selected</button>
          ${options.onResetOriginal ? `<button type="button" class="btn-secondary btn-sm" data-action="reset-original">Reset Example</button>` : ''}
          <button type="button" class="btn-danger btn-sm" data-action="clear-canvas">Clear Canvas</button>
        </div>
      </div>

      <div class="circuit-body">
        <aside class="toolbox-panel" aria-label="Component Toolbox">
          <div>
            <div class="toolbox-section-title">Inputs &amp; Outputs</div>
            <div class="toolbox-grid" data-toolbox="io"></div>
          </div>
          <div>
            <div class="toolbox-section-title">Basic Logic Gates</div>
            <div class="toolbox-grid" data-toolbox="basic"></div>
          </div>
          <div>
            <div class="toolbox-section-title">Sequential &amp; Composite</div>
            <div class="toolbox-grid" data-toolbox="advanced"></div>
          </div>
          <div style="font-size:0.8125rem;color:var(--text-muted);line-height:1.45;">
            Drag a component onto the grid or click it to add. Connect an output pin (right) to an input pin (left).
          </div>
        </aside>

        <div class="canvas-stage-wrap" data-el="stage-wrap">
          <div class="canvas-status-banner is-error" data-el="banner" hidden></div>
          <svg class="circuit-svg" viewBox="0 0 1040 620" data-el="svg" aria-label="Interactive Circuit Workspace">
            <g data-layer="wires"></g>
            <g data-layer="preview"></g>
            <g data-layer="nodes"></g>
          </svg>
          <div class="canvas-hint-bar">
            <span data-el="hint-text">Tip: Click an Input Switch on the canvas to toggle between 0 (LOW) and 1 (HIGH). Click any wire or component to inspect or delete.</span>
            <span class="mono" data-el="counts"></span>
          </div>
        </div>

        <aside class="inspector-panel" aria-label="Circuit Inspector and Truth Table">
          <div data-el="extra-top-slot"></div>
          <div class="inspector-section" data-el="inspector-selection"></div>
          <div class="inspector-section" data-el="inspector-truthtable"></div>
        </aside>
      </div>
    </div>
  `;

  const elTitle = container.querySelector('[data-el="circuit-title"]');
  const elStageWrap = container.querySelector('[data-el="stage-wrap"]');
  const elSvg = container.querySelector('[data-el="svg"]');
  const layerWires = container.querySelector('[data-layer="wires"]');
  const layerPreview = container.querySelector('[data-layer="preview"]');
  const layerNodes = container.querySelector('[data-layer="nodes"]');
  const elBanner = container.querySelector('[data-el="banner"]');
  const elHintText = container.querySelector('[data-el="hint-text"]');
  const elCounts = container.querySelector('[data-el="counts"]');
  const elSelection = container.querySelector('[data-el="inspector-selection"]');
  const elTruthTable = container.querySelector('[data-el="inspector-truthtable"]');
  const elExtraSlot = container.querySelector('[data-el="extra-top-slot"]');
  const btnDelete = container.querySelector('[data-action="delete-selected"]');
  const btnStepClock = container.querySelector('[data-action="step-clock"]');
  const btnAutoClock = container.querySelector('[data-action="toggle-autoclock"]');
  const btnClear = container.querySelector('[data-action="clear-canvas"]');
  const btnResetOriginal = container.querySelector('[data-action="reset-original"]');
  const quickLoadSel = container.querySelector('[data-action="quick-load"]');
  const btnZoomOut = container.querySelector('[data-action="zoom-out"]');
  const btnZoomReset = container.querySelector('[data-action="zoom-reset"]');
  const btnZoomIn = container.querySelector('[data-action="zoom-in"]');

  function applyZoom() {
    const w = Math.round(1040 / state.zoom);
    const h = Math.round(620 / state.zoom);
    elSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    btnZoomReset.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  btnZoomOut.addEventListener('click', () => {
    state.zoom = Math.max(0.75, Math.round((state.zoom - 0.15) * 100) / 100);
    applyZoom();
  });
  btnZoomReset.addEventListener('click', () => {
    state.zoom = 1;
    applyZoom();
  });
  btnZoomIn.addEventListener('click', () => {
    state.zoom = Math.min(1.45, Math.round((state.zoom + 0.15) * 100) / 100);
    applyZoom();
  });

  if (quickLoadSel) {
    quickLoadSel.addEventListener('change', () => {
      const pid = quickLoadSel.value;
      if (!pid) return;
      const found = WORKBENCH_PRESETS.find((p) => p.id === pid);
      if (found) {
        loadCircuit(found.circuit);
      }
      quickLoadSel.value = '';
    });
  }

  // Populate toolbox
  const ioTray = container.querySelector('[data-toolbox="io"]');
  const basicTray = container.querySelector('[data-toolbox="basic"]');
  const advTray = container.querySelector('[data-toolbox="advanced"]');

  Object.values(COMPONENT_DEFS).forEach((def) => {
    const allowed = !state.allowedTypes || state.allowedTypes.includes(def.type);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tool-item ${allowed ? '' : 'is-disabled'}`;
    btn.title = allowed ? def.description : `${def.name} is restricted in this challenge`;
    btn.innerHTML = `
      ${renderGateGlyphMarkup(def.type, 50, 30, false)}
      <span class="tool-item-label">${def.shortLabel}</span>
    `;
    if (allowed) {
      setupToolboxDragAndClick(btn, def.type);
    }
    if (def.category === 'io') ioTray.appendChild(btn);
    else if (def.category === 'basic') basicTray.appendChild(btn);
    else advTray.appendChild(btn);
  });

  function setupToolboxDragAndClick(btn, type) {
    let dragGhost = null;
    let startX = 0;
    let startY = 0;
    let hasMoved = false;

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      startX = e.clientX;
      startY = e.clientY;
      hasMoved = false;
      state.draggingNewType = type;
      btn.setPointerCapture(e.pointerId);

      const onMove = (me) => {
        const dist = Math.hypot(me.clientX - startX, me.clientY - startY);
        if (dist > 8 && !dragGhost) {
          hasMoved = true;
          dragGhost = document.createElement('div');
          dragGhost.textContent = COMPONENT_DEFS[type].shortLabel;
          dragGhost.style.cssText =
            'position:fixed;z-index:999;pointer-events:none;padding:6px 12px;border:1.5px solid #0284c7;background:#e0f2fe;color:#0f172a;border-radius:6px;font-family:IBM Plex Mono,monospace;font-size:12px;font-weight:600;transform:translate(-50%,-50%);';
          document.body.appendChild(dragGhost);
        }
        if (dragGhost) {
          dragGhost.style.left = `${me.clientX}px`;
          dragGhost.style.top = `${me.clientY}px`;
        }
      };

      const onUp = (ue) => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerup', onUp);
        btn.removeEventListener('pointercancel', onUp);
        if (dragGhost) {
          dragGhost.remove();
          dragGhost = null;
        }
        state.draggingNewType = null;

        if (hasMoved) {
          const rect = elSvg.getBoundingClientRect();
          if (
            ue.clientX >= rect.left &&
            ue.clientX <= rect.right &&
            ue.clientY >= rect.top &&
            ue.clientY <= rect.bottom
          ) {
            const pt = clientToSvg(ue.clientX, ue.clientY);
            const def = COMPONENT_DEFS[type];
            addComponent(type, pt.x - def.width / 2, pt.y - def.height / 2);
          }
        } else {
          // Click-to-place at staggered open coordinate
          const count = state.circuit.nodes.length;
          const col = count % 4;
          const row = Math.floor(count / 4) % 4;
          addComponent(type, 160 + col * 192, 96 + row * 112);
        }
      };

      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('pointerup', onUp);
      btn.addEventListener('pointercancel', onUp);
    });
  }

  function clientToSvg(clientX, clientY) {
    const rect = elSvg.getBoundingClientRect();
    const vb = elSvg.viewBox.baseVal;
    const x = ((clientX - rect.left) / rect.width) * vb.width;
    const y = ((clientY - rect.top) / rect.height) * vb.height;
    return {
      x: Math.max(16, Math.min(vb.width - 130, x)),
      y: Math.max(16, Math.min(vb.height - 90, y))
    };
  }

  function addComponent(type, x, y) {
    const existingCount = state.circuit.nodes.filter((n) => n.type === type).length;
    const label =
      type === 'INPUT'
        ? String.fromCharCode(65 + (existingCount % 26))
        : type === 'OUTPUT'
          ? `OUT${existingCount + 1}`
          : COMPONENT_DEFS[type].shortLabel;
    const node = createNode(type, x, y, { label });
    state.circuit.nodes.push(node);
    state.selectedNodeId = node.id;
    state.selectedWireId = null;
    state.errorBanner = '';
    recalculateAndRender();
  }

  function deleteSelection() {
    if (state.selectedNodeId) {
      const id = state.selectedNodeId;
      state.circuit.nodes = state.circuit.nodes.filter((n) => n.id !== id);
      state.circuit.wires = state.circuit.wires.filter((w) => w.fromNodeId !== id && w.toNodeId !== id);
      state.selectedNodeId = null;
      state.errorBanner = '';
      recalculateAndRender();
    } else if (state.selectedWireId) {
      const wid = state.selectedWireId;
      state.circuit.wires = state.circuit.wires.filter((w) => w.id !== wid);
      state.selectedWireId = null;
      state.errorBanner = '';
      recalculateAndRender();
    }
  }

  function stepAllClocks() {
    const clocks = state.circuit.nodes.filter((n) => n.type === 'CLOCK');
    if (clocks.length === 0) return;
    clocks.forEach((clk) => {
      clk.state = clk.state ? 0 : 1;
    });
    recalculateAndRender();
  }

  function toggleAutoClock() {
    if (state.autoClockRunning) {
      stopAutoClock();
    } else {
      state.autoClockRunning = true;
      btnAutoClock.textContent = 'Auto Clock: On (1 Hz)';
      state.autoClockId = setInterval(() => {
        stepAllClocks();
      }, 1000);
    }
  }

  function stopAutoClock() {
    state.autoClockRunning = false;
    if (state.autoClockId) {
      clearInterval(state.autoClockId);
      state.autoClockId = null;
    }
    btnAutoClock.textContent = 'Auto Clock: Off';
  }

  btnDelete.addEventListener('click', deleteSelection);
  btnStepClock.addEventListener('click', stepAllClocks);
  btnAutoClock.addEventListener('click', toggleAutoClock);

  btnClear.addEventListener('click', () => {
    stopAutoClock();
    state.circuit.nodes = [];
    state.circuit.wires = [];
    state.selectedNodeId = null;
    state.selectedWireId = null;
    state.pendingWireFrom = null;
    state.errorBanner = '';
    recalculateAndRender();
  });

  if (btnResetOriginal && options.onResetOriginal) {
    btnResetOriginal.addEventListener('click', () => {
      stopAutoClock();
      const restored = options.onResetOriginal();
      loadCircuit(restored);
    });
  }

  // Keyboard delete shortcut when editor focused
  elSvg.setAttribute('tabindex', '0');
  elSvg.addEventListener('keydown', (e) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      deleteSelection();
    } else if (e.key === 'Escape') {
      state.pendingWireFrom = null;
      renderPreviewWire();
    }
  });

  // Pointer handling on SVG canvas
  elSvg.addEventListener('pointermove', (e) => {
    const pt = clientToSvg(e.clientX, e.clientY);
    state.pointerPos = pt;

    if (state.draggingNode) {
      const node = state.circuit.nodes.find((n) => n.id === state.draggingNode.nodeId);
      if (node) {
        const nx = Math.max(16, Math.min(920, Math.round((pt.x - state.draggingNode.offsetX) / 16) * 16));
        const ny = Math.max(16, Math.min(540, Math.round((pt.y - state.draggingNode.offsetY) / 16) * 16));
        if (nx !== node.x || ny !== node.y) {
          state.draggingNode.moved = true;
          node.x = nx;
          node.y = ny;
          renderCanvasOnly();
        }
      }
    } else if (state.pendingWireFrom) {
      renderPreviewWire();
    }
  });

  elSvg.addEventListener('pointerup', (e) => {
    if (state.draggingNode) {
      const wasMoved = state.draggingNode.moved;
      const node = state.circuit.nodes.find((n) => n.id === state.draggingNode.nodeId);
      state.draggingNode = null;

      if (!wasMoved && node && (node.type === 'INPUT' || node.type === 'CLOCK')) {
        node.state = node.state ? 0 : 1;
        recalculateAndRender();
      } else if (wasMoved) {
        onChange(cloneCircuit(state.circuit));
      }
    }

    if (state.pendingWireFrom) {
      const target = e.target;
      const pinEl = target && target.closest ? target.closest('[data-pin-kind]') : null;
      if (pinEl) {
        const toNodeId = pinEl.getAttribute('data-node-id');
        const toPinId = pinEl.getAttribute('data-pin-id');
        const kind = pinEl.getAttribute('data-pin-kind');
        if (
          kind === 'input' &&
          !(toNodeId === state.pendingWireFrom.nodeId && toPinId === state.pendingWireFrom.pinId)
        ) {
          attemptConnect(
            state.pendingWireFrom.nodeId,
            state.pendingWireFrom.pinId,
            toNodeId,
            toPinId
          );
          state.pendingWireFrom = null;
          renderPreviewWire();
          return;
        }
      }
      // If user clicked output pin without dragging, keep pendingWireFrom active for click-to-connect!
      const dist = Math.hypot(
        state.pointerPos.x - state.pendingWireFrom.x,
        state.pointerPos.y - state.pendingWireFrom.y
      );
      if (dist > 14) {
        state.pendingWireFrom = null;
        renderPreviewWire();
      }
    }
  });

  elSvg.addEventListener('pointerdown', (e) => {
    if (e.target === elSvg) {
      state.selectedNodeId = null;
      state.selectedWireId = null;
      state.pendingWireFrom = null;
      renderCanvasOnly();
      renderInspectorSelection();
    }
  });

  function attemptConnect(fromNodeId, fromPinId, toNodeId, toPinId) {
    const check = validateWireConnection(state.circuit, fromNodeId, fromPinId, toNodeId, toPinId);
    if (!check.valid) {
      state.errorBanner = check.message;
      renderBanner();
      return;
    }
    state.errorBanner = '';
    state.circuit.wires.push({
      id: `w_${Math.random().toString(36).slice(2, 9)}`,
      fromNodeId,
      fromPinId,
      toNodeId,
      toPinId
    });
    recalculateAndRender();
  }

  function recalculateAndRender() {
    state.evalResult = evaluateCircuit(state.circuit, { persistMemory: true });
    elTitle.textContent = state.circuit.name || 'Circuit Workspace';

    const hasClock = state.circuit.nodes.some((n) => n.type === 'CLOCK');
    btnStepClock.hidden = !hasClock;
    btnAutoClock.hidden = !hasClock;
    if (!hasClock && state.autoClockRunning) stopAutoClock();

    renderBanner();
    renderCanvasOnly();
    renderInspectorSelection();
    renderTruthTablePanel();

    btnDelete.disabled = !state.selectedNodeId && !state.selectedWireId;
    elCounts.textContent = `${state.circuit.nodes.length} components · ${state.circuit.wires.length} wires`;

    onChange(cloneCircuit(state.circuit));
  }

  function renderBanner() {
    const evalErrors = state.evalResult?.errors || [];
    const evalWarnings = state.evalResult?.warnings || [];

    if (state.errorBanner) {
      elBanner.hidden = false;
      elBanner.className = 'canvas-status-banner is-error';
      elBanner.innerHTML = `<span><strong>Connection Blocked:</strong> ${escapeHtml(state.errorBanner)}</span>
        <button type="button" class="btn-ghost btn-sm" data-action="dismiss-banner">Dismiss</button>`;
      elBanner.querySelector('[data-action="dismiss-banner"]').onclick = () => {
        state.errorBanner = '';
        renderBanner();
      };
    } else if (evalErrors.length > 0) {
      elBanner.hidden = false;
      elBanner.className = 'canvas-status-banner is-error';
      elBanner.innerHTML = `<span><strong>Simulation Error:</strong> ${escapeHtml(evalErrors[0])}</span>`;
    } else if (evalWarnings.length > 0) {
      elBanner.hidden = false;
      elBanner.className = 'canvas-status-banner is-warning';
      elBanner.innerHTML = `<span><strong>Logic Warning:</strong> ${escapeHtml(evalWarnings[0])}</span>`;
    } else {
      elBanner.hidden = true;
    }
  }

  function renderPreviewWire() {
    layerPreview.innerHTML = '';
    if (!state.pendingWireFrom) {
      elHintText.textContent = 'Tip: Click an Input Switch on the canvas to toggle between 0 (LOW) and 1 (HIGH). Click any wire or component to inspect or delete.';
      return;
    }
    const fromNode = state.circuit.nodes.find((n) => n.id === state.pendingWireFrom.nodeId);
    elHintText.textContent = `Wiring from ${fromNode?.label || 'Output'} — click any left-side Input Pin to connect, or press Esc to cancel.`;
    const p1 = state.pendingWireFrom;
    const p2 = state.pointerPos;
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', bezierPath(p1.x, p1.y, p2.x, p2.y));
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', '#d97706');
    path.setAttribute('stroke-width', '2.5');
    path.setAttribute('stroke-dasharray', '5 4');
    layerPreview.appendChild(path);
  }

  function renderCanvasOnly() {
    const evalRes = state.evalResult;
    layerWires.innerHTML = '';
    layerNodes.innerHTML = '';

    // 1. Render Wires
    for (const wire of state.circuit.wires) {
      const fromNode = state.circuit.nodes.find((n) => n.id === wire.fromNodeId);
      const toNode = state.circuit.nodes.find((n) => n.id === wire.toNodeId);
      if (!fromNode || !toNode) continue;
      const p1 = getPinPosition(fromNode, 'output', wire.fromPinId);
      const p2 = getPinPosition(toNode, 'input', wire.toPinId);
      const val = evalRes?.wireStates.get(wire.id) ?? 0;
      const isErr = evalRes?.cycleWires.has(wire.id);
      const isSel = state.selectedWireId === wire.id;

      const d = bezierPath(p1.x, p1.y, p2.x, p2.y);

      const g = document.createElementNS(SVG_NS, 'g');
      const pathVis = document.createElementNS(SVG_NS, 'path');
      pathVis.setAttribute('d', d);
      pathVis.setAttribute(
        'class',
        `svg-wire ${isErr ? 'is-error' : val ? 'is-high' : 'is-low'} ${isSel ? 'is-selected' : ''}`
      );
      g.appendChild(pathVis);

      if (val === 1 && !isErr) {
        const pulse = document.createElementNS(SVG_NS, 'path');
        pulse.setAttribute('d', d);
        pulse.setAttribute('class', 'svg-wire-pulse');
        g.appendChild(pulse);
      }

      const pathHit = document.createElementNS(SVG_NS, 'path');
      pathHit.setAttribute('d', d);
      pathHit.setAttribute('class', 'svg-wire-hit');
      pathHit.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        state.selectedWireId = wire.id;
        state.selectedNodeId = null;
        btnDelete.disabled = false;
        renderCanvasOnly();
        renderInspectorSelection();
      });
      g.appendChild(pathHit);

      layerWires.appendChild(g);
    }

    // 2. Render Nodes
    for (const node of state.circuit.nodes) {
      const def = COMPONENT_DEFS[node.type];
      const isSel = state.selectedNodeId === node.id;
      const isHighLight = state.highlightedNodeId === node.id;
      const isErr = evalRes?.cycleNodes.has(node.id);
      const outs = evalRes?.nodeOutputs.get(node.id) || {};
      const ins = evalRes?.inputPinValues.get(node.id) || {};

      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute(
        'class',
        `svg-node ${isSel ? 'is-selected' : ''} ${isHighLight ? 'is-highlighted' : ''} ${isErr ? 'is-error' : ''}`
      );
      g.setAttribute('transform', `translate(${node.x}, ${node.y})`);

      const tooltip = document.createElementNS(SVG_NS, 'title');
      tooltip.textContent = `${def.name} (${node.label}) — ${def.description}`;
      g.appendChild(tooltip);

      const primaryOutVal = outs.out ?? outs.sum ?? outs.q ?? 0;
      const inLampVal = ins.in ?? 0;
      const isActiveFill =
        node.type === 'INPUT' || node.type === 'CLOCK'
          ? Boolean(node.state)
          : node.type === 'OUTPUT'
            ? Boolean(inLampVal)
            : Boolean(primaryOutVal);

      // Render authentic ANSI gate schematic shapes for basic gates, or clean IC/IO bodies
      appendCanvasNodeShape(g, node, def, isActiveFill, ins, outs);

      // Input pins (left)
      def.inputs.forEach((pin, idx) => {
        const py = ((idx + 1) / (def.inputs.length + 1)) * def.height;
        const val = ins[pin.id] ?? 0;

        if (def.inputs.length > 1 && !['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'].includes(node.type)) {
          const plabel = document.createElementNS(SVG_NS, 'text');
          plabel.setAttribute('x', '10');
          plabel.setAttribute('y', String(py + 3));
          plabel.setAttribute('font-family', 'IBM Plex Mono, monospace');
          plabel.setAttribute('font-size', '9.5');
          plabel.setAttribute('fill', '#64748b');
          plabel.setAttribute('pointer-events', 'none');
          plabel.textContent = pin.label;
          g.appendChild(plabel);
        }

        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('cx', '0');
        dot.setAttribute('cy', String(py));
        dot.setAttribute('r', '5.5');
        dot.setAttribute('class', `svg-pin-dot ${val ? 'is-high' : 'is-low'}`);
        g.appendChild(dot);

        const hit = document.createElementNS(SVG_NS, 'circle');
        hit.setAttribute('cx', '0');
        hit.setAttribute('cy', String(py));
        hit.setAttribute('r', '13');
        hit.setAttribute('class', 'svg-pin-hit');
        hit.setAttribute('data-pin-kind', 'input');
        hit.setAttribute('data-node-id', node.id);
        hit.setAttribute('data-pin-id', pin.id);
        const pTitle = document.createElementNS(SVG_NS, 'title');
        pTitle.textContent = `Input Pin ${pin.label}: ${val ? '1 (HIGH)' : '0 (LOW)'}`;
        hit.appendChild(pTitle);
        hit.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          if (state.pendingWireFrom) {
            attemptConnect(state.pendingWireFrom.nodeId, state.pendingWireFrom.pinId, node.id, pin.id);
            state.pendingWireFrom = null;
            renderPreviewWire();
          } else {
            state.errorBanner = 'Start wiring from an Output Pin (right side of a component), then connect to an Input Pin (left side).';
            renderBanner();
          }
        });
        g.appendChild(hit);
      });

      // Output pins (right)
      def.outputs.forEach((pin, idx) => {
        const py = ((idx + 1) / (def.outputs.length + 1)) * def.height;
        const val = outs[pin.id] ?? 0;
        const isPending = state.pendingWireFrom?.nodeId === node.id && state.pendingWireFrom?.pinId === pin.id;

        if (def.outputs.length > 1) {
          const plabel = document.createElementNS(SVG_NS, 'text');
          plabel.setAttribute('x', String(def.width - 10));
          plabel.setAttribute('y', String(py + 3));
          plabel.setAttribute('text-anchor', 'end');
          plabel.setAttribute('font-family', 'IBM Plex Mono, monospace');
          plabel.setAttribute('font-size', '9.5');
          plabel.setAttribute('fill', '#64748b');
          plabel.setAttribute('pointer-events', 'none');
          plabel.textContent = pin.label;
          g.appendChild(plabel);
        }

        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('cx', String(def.width));
        dot.setAttribute('cy', String(py));
        dot.setAttribute('r', '5.5');
        dot.setAttribute('class', `svg-pin-dot ${isPending ? 'is-pending' : val ? 'is-high' : 'is-low'}`);
        g.appendChild(dot);

        const hit = document.createElementNS(SVG_NS, 'circle');
        hit.setAttribute('cx', String(def.width));
        hit.setAttribute('cy', String(py));
        hit.setAttribute('r', '13');
        hit.setAttribute('class', 'svg-pin-hit');
        hit.setAttribute('data-pin-kind', 'output');
        hit.setAttribute('data-node-id', node.id);
        hit.setAttribute('data-pin-id', pin.id);
        const pTitle = document.createElementNS(SVG_NS, 'title');
        pTitle.textContent = `Output Pin ${pin.label}: ${val ? '1 (HIGH)' : '0 (LOW)'} — Click or drag to wire`;
        hit.appendChild(pTitle);
        hit.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          const abs = getPinPosition(node, 'output', pin.id);
          state.pendingWireFrom = { nodeId: node.id, pinId: pin.id, x: abs.x, y: abs.y };
          state.pointerPos = { x: abs.x, y: abs.y };
          state.errorBanner = '';
          renderBanner();
          renderCanvasOnly();
          renderPreviewWire();
        });
        g.appendChild(hit);
      });

      // Drag node
      g.addEventListener('pointerdown', (e) => {
        if (e.target.closest && e.target.closest('[data-pin-kind]')) return;
        e.stopPropagation();
        state.selectedNodeId = node.id;
        state.selectedWireId = null;
        btnDelete.disabled = false;
        const pt = clientToSvg(e.clientX, e.clientY);
        state.draggingNode = {
          nodeId: node.id,
          offsetX: pt.x - node.x,
          offsetY: pt.y - node.y,
          moved: false
        };
        renderCanvasOnly();
        renderInspectorSelection();
      });

      layerNodes.appendChild(g);
    }
  }

  function renderInspectorSelection() {
    if (state.selectedNodeId) {
      const node = state.circuit.nodes.find((n) => n.id === state.selectedNodeId);
      if (!node) {
        elSelection.innerHTML = '';
        return;
      }
      const def = COMPONENT_DEFS[node.type];
      const ins = state.evalResult?.inputPinValues.get(node.id) || {};
      const outs = state.evalResult?.nodeOutputs.get(node.id) || {};

      const inDesc = def.inputs.map((p) => `${p.label}=${ins[p.id] ?? 0}`).join(', ');
      const outDesc = def.outputs.map((p) => `${p.label}=${outs[p.id] ?? 0}`).join(', ');

      elSelection.innerHTML = `
        <h3 class="inspector-title">Selected: ${escapeHtml(def.name)}</h3>
        <p style="font-size:0.84rem;margin-bottom:10px;">${escapeHtml(def.description)}</p>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">
          <label style="font-size:0.8125rem;color:var(--text-muted);" for="node-label-input">Label</label>
          <input id="node-label-input" class="text-input" style="min-height:34px;padding:4px 8px;font-family:var(--font-mono);font-size:0.8125rem;" value="${escapeHtml(node.label)}" maxlength="18" />
        </div>
        ${inDesc ? `<div class="mono" style="font-size:0.8125rem;margin-bottom:4px;">Inputs: ${escapeHtml(inDesc)}</div>` : ''}
        ${outDesc ? `<div class="mono" style="font-size:0.8125rem;margin-bottom:10px;color:var(--signal-high);">Outputs: ${escapeHtml(outDesc)}</div>` : ''}
        ${node.type === 'INPUT' ? `<button type="button" class="btn-secondary btn-sm" data-action="toggle-selected-input">Toggle State (${node.state ? '1 HIGH' : '0 LOW'})</button>` : ''}
      `;

      const labelInput = elSelection.querySelector('#node-label-input');
      labelInput.addEventListener('change', () => {
        node.label = labelInput.value.trim() || def.shortLabel;
        recalculateAndRender();
      });

      const toggleBtn = elSelection.querySelector('[data-action="toggle-selected-input"]');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          node.state = node.state ? 0 : 1;
          recalculateAndRender();
        });
      }
    } else if (state.selectedWireId) {
      const wire = state.circuit.wires.find((w) => w.id === state.selectedWireId);
      const val = state.evalResult?.wireStates.get(state.selectedWireId) ?? 0;
      const fromNode = state.circuit.nodes.find((n) => n.id === wire?.fromNodeId);
      const toNode = state.circuit.nodes.find((n) => n.id === wire?.toNodeId);
      elSelection.innerHTML = `
        <h3 class="inspector-title">Selected Wire</h3>
        <p style="font-size:0.84rem;margin-bottom:8px;">Connects <strong>${escapeHtml(fromNode?.label || '')}</strong> to <strong>${escapeHtml(toNode?.label || '')}</strong>.</p>
        <div class="signal-readout ${val ? 'is-high' : ''}">Signal: ${val ? '1 HIGH' : '0 LOW'}</div>
      `;
    } else {
      elSelection.innerHTML = `
        <h3 class="inspector-title">Circuit Inspector</h3>
        <p style="font-size:0.84rem;">Select any component or wire on the canvas to inspect its live signal state, rename labels, or remove connections.</p>
      `;
    }
  }

  function renderTruthTablePanel() {
    const tt = generateTruthTable(state.circuit);
    if (!tt.ready) {
      elTruthTable.innerHTML = `
        <h3 class="inspector-title">Automatic Truth Table</h3>
        <p style="font-size:0.84rem;color:var(--text-muted);">${escapeHtml(tt.reason)}</p>
        ${tt.tooManyInputs ? `<p style="font-size:0.8125rem;margin-top:8px;">Because every added input doubles the number of combinations (2<sup>n</sup>), large circuits are tested with targeted input vectors rather than exhaustive tables.</p>` : ''}
      `;
      return;
    }

    const activeRowMask = tt.inputNodes.reduce((acc, node, idx) => {
      return acc | ((node.state ? 1 : 0) << (tt.inputNodes.length - 1 - idx));
    }, 0);

    const exprHtml = tt.expressions
      .map(
        (ex) => `
      <div style="margin-bottom:8px;padding:8px 10px;background:var(--bg-canvas);border:1px solid var(--border-soft);border-radius:6px;">
        <div class="mono" style="font-size:0.8125rem;font-weight:600;">${escapeHtml(ex.label)} = ${escapeHtml(ex.simplified)}</div>
      </div>`
      )
      .join('');

    const headers = [
      ...tt.varNames.map((v) => `<th>${escapeHtml(v)}</th>`),
      ...tt.outputNodes.map((o) => `<th class="col-output">${escapeHtml(o.label)}</th>`)
    ].join('');

    const bodyRows = tt.rows
      .map((row, idx) => {
        const isActive = idx === activeRowMask;
        const cells = [
          ...row.inputs.map((b) => `<td class="val-${b}">${b}</td>`),
          ...row.outputs.map((b) => `<td class="val-${b}">${b}</td>`)
        ].join('');
        return `<tr class="${isActive ? 'is-active-row' : ''}">${cells}</tr>`;
      })
      .join('');

    elTruthTable.innerHTML = `
      <h3 class="inspector-title">Automatic Truth Table</h3>
      ${exprHtml}
      <div class="table-scroll" style="max-height:260px;">
        <table class="truth-table">
          <thead><tr>${headers}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `;
  }

  function loadCircuit(newCircuit) {
    stopAutoClock();
    state.circuit = cloneCircuit(newCircuit);
    state.selectedNodeId = null;
    state.selectedWireId = null;
    state.highlightedNodeId = null;
    state.pendingWireFrom = null;
    state.errorBanner = '';
    recalculateAndRender();
  }

  function setHighlightNode(nodeId) {
    state.highlightedNodeId = nodeId;
    renderCanvasOnly();
  }

  function setExtraSlotHtml(html) {
    elExtraSlot.innerHTML = html;
  }

  function getExtraSlotEl() {
    return elExtraSlot;
  }

  function getCircuit() {
    return cloneCircuit(state.circuit);
  }

  function destroy() {
    stopAutoClock();
  }

  recalculateAndRender();

  return {
    loadCircuit,
    getCircuit,
    setHighlightNode,
    setExtraSlotHtml,
    getExtraSlotEl,
    recalculateAndRender,
    destroy,
    stageWrap: elStageWrap
  };
}

function appendCanvasNodeShape(g, node, def, isActiveFill, ins, outs) {
  const w = def.width;
  const h = def.height;
  const fillColor = isActiveFill ? '#e0f2fe' : '#ffffff';

  const makeEl = (tag, attrs) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  };

  if (['NOT', 'AND', 'NAND', 'OR', 'NOR', 'XOR', 'XNOR'].includes(node.type)) {
    // Draw clean pin stems from x=0 and x=w to gate body
    def.inputs.forEach((pin, idx) => {
      const py = ((idx + 1) / (def.inputs.length + 1)) * h;
      const v = ins[pin.id] ?? 0;
      g.appendChild(
        makeEl('line', {
          x1: 0,
          y1: py,
          x2: 20,
          y2: py,
          stroke: v ? '#0284c7' : '#64748b',
          'stroke-width': 2
        })
      );
    });
    const outVal = outs.out ?? 0;
    const isInverted = ['NOT', 'NAND', 'NOR', 'XNOR'].includes(node.type);
    g.appendChild(
      makeEl('line', {
        x1: isInverted ? w - 12 : w - 18,
        y1: h / 2,
        x2: w,
        y2: h / 2,
        stroke: outVal ? '#0284c7' : '#64748b',
        'stroke-width': 2
      })
    );

    if (node.type === 'NOT') {
      g.appendChild(
        makeEl('polygon', {
          points: `14,6 ${w - 20},${h / 2} 14,${h - 6}`,
          fill: fillColor,
          class: 'svg-node-box',
          'stroke-linejoin': 'round'
        })
      );
      g.appendChild(
        makeEl('circle', {
          cx: w - 15,
          cy: h / 2,
          r: 4.5,
          fill: fillColor,
          class: 'svg-node-box'
        })
      );
    } else if (node.type === 'AND' || node.type === 'NAND') {
      const rightEdge = isInverted ? w - 22 : w - 16;
      const bodyEnd = rightEdge - 22;
      g.appendChild(
        makeEl('path', {
          d: `M14,6 L${bodyEnd},6 A24,24 0 0,1 ${bodyEnd},${h - 6} L14,${h - 6} Z`,
          fill: fillColor,
          class: 'svg-node-box',
          'stroke-linejoin': 'round'
        })
      );
      if (isInverted) {
        g.appendChild(
          makeEl('circle', {
            cx: rightEdge + 5,
            cy: h / 2,
            r: 4.5,
            fill: fillColor,
            class: 'svg-node-box'
          })
        );
      }
    } else if (node.type === 'OR' || node.type === 'NOR') {
      const tipX = isInverted ? w - 22 : w - 14;
      g.appendChild(
        makeEl('path', {
          d: `M12,6 C20,18 20,${h - 18} 12,${h - 6} L${tipX - 28},${h - 6} C${tipX - 10},${h - 6} ${tipX - 4},${h / 2 + 8} ${tipX},${h / 2} C${tipX - 4},${h / 2 - 8} ${tipX - 10},6 ${tipX - 28},6 Z`,
          fill: fillColor,
          class: 'svg-node-box',
          'stroke-linejoin': 'round'
        })
      );
      if (isInverted) {
        g.appendChild(
          makeEl('circle', {
            cx: tipX + 5,
            cy: h / 2,
            r: 4.5,
            fill: fillColor,
            class: 'svg-node-box'
          })
        );
      }
    } else if (node.type === 'XOR' || node.type === 'XNOR') {
      const tipX = isInverted ? w - 21 : w - 14;
      g.appendChild(
        makeEl('path', {
          d: `M11,6 C19,18 19,${h - 18} 11,${h - 6}`,
          fill: 'none',
          class: 'svg-node-box'
        })
      );
      g.appendChild(
        makeEl('path', {
          d: `M18,6 C26,18 26,${h - 18} 18,${h - 6} L${tipX - 28},${h - 6} C${tipX - 10},${h - 6} ${tipX - 4},${h / 2 + 8} ${tipX},${h / 2} C${tipX - 4},${h / 2 - 8} ${tipX - 10},6 ${tipX - 28},6 Z`,
          fill: fillColor,
          class: 'svg-node-box',
          'stroke-linejoin': 'round'
        })
      );
      if (isInverted) {
        g.appendChild(
          makeEl('circle', {
            cx: tipX + 5,
            cy: h / 2,
            r: 4.5,
            fill: fillColor,
            class: 'svg-node-box'
          })
        );
      }
    }

    const labelEl = makeEl('text', {
      x: node.type === 'NOT' ? 36 : w / 2 - (isInverted ? 3 : 0),
      y: h / 2 + 1,
      'text-anchor': 'middle',
      'dominant-baseline': 'middle',
      'font-family': 'IBM Plex Mono, monospace',
      'font-size': '10.5',
      'font-weight': '600',
      fill: '#0f172a',
      'pointer-events': 'none'
    });
    labelEl.textContent = node.label;
    g.appendChild(labelEl);
    return;
  }

  // Standard rectangular body for I/O and Composite/Sequential ICs
  const rect = makeEl('rect', {
    width: w,
    height: h,
    rx: 6,
    class: 'svg-node-box',
    fill: node.type === 'OUTPUT' ? (isActiveFill ? '#e0f2fe' : '#f1f5f9') : fillColor
  });
  g.appendChild(rect);

  if (node.type === 'OUTPUT') {
    const inVal = ins.in ?? 0;
    g.appendChild(
      makeEl('circle', {
        cx: 18,
        cy: h / 2,
        r: 7,
        fill: inVal ? '#0284c7' : '#cbd5e1',
        stroke: inVal ? '#0369a1' : '#94a3b8',
        'stroke-width': 1.5,
        'pointer-events': 'none'
      })
    );
  }

  const titleX = node.type === 'OUTPUT' ? w / 2 + 7 : w / 2;
  const titleY = h / 2 - (node.type === 'INPUT' || node.type === 'OUTPUT' || node.type === 'CLOCK' ? 5 : 0);
  const title = makeEl('text', {
    x: titleX,
    y: titleY,
    'text-anchor': 'middle',
    'dominant-baseline': 'middle',
    'font-family': 'IBM Plex Mono, monospace',
    'font-size': '12',
    'font-weight': '600',
    fill: '#0f172a',
    'pointer-events': 'none'
  });
  title.textContent = node.label;
  g.appendChild(title);

  if (node.type === 'INPUT' || node.type === 'CLOCK') {
    const sub = makeEl('text', {
      x: w / 2,
      y: h / 2 + 12,
      'text-anchor': 'middle',
      'font-family': 'IBM Plex Mono, monospace',
      'font-size': '10.5',
      'font-weight': '600',
      fill: node.state ? '#0284c7' : '#64748b',
      'pointer-events': 'none'
    });
    sub.textContent = node.state ? '1 HIGH' : '0 LOW';
    g.appendChild(sub);
  } else if (node.type === 'OUTPUT') {
    const inVal = ins.in ?? 0;
    const sub = makeEl('text', {
      x: titleX,
      y: h / 2 + 12,
      'text-anchor': 'middle',
      'font-family': 'IBM Plex Mono, monospace',
      'font-size': '10.5',
      'font-weight': '600',
      fill: inVal ? '#0284c7' : '#64748b',
      'pointer-events': 'none'
    });
    sub.textContent = inVal ? '1 LIT' : '0 OFF';
    g.appendChild(sub);
  } else if (node.label !== def.shortLabel) {
    const sub = makeEl('text', {
      x: w / 2,
      y: h - 9,
      'text-anchor': 'middle',
      'font-family': 'IBM Plex Mono, monospace',
      'font-size': '9.5',
      fill: '#64748b',
      'pointer-events': 'none'
    });
    sub.textContent = def.shortLabel;
    g.appendChild(sub);
  }
}

function bezierPath(x1, y1, x2, y2) {
  const dx = Math.max(40, Math.abs(x2 - x1) * 0.55);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

function cloneCircuit(c) {
  return JSON.parse(JSON.stringify(c));
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
