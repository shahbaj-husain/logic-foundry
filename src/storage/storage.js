import { COMPONENT_DEFS } from '../engine/logicEngine.js';

const STORAGE_KEYS = {
  PROGRESS: 'logic_foundry_progress_v1',
  CIRCUITS: 'logic_foundry_circuits_v1',
  ACTIVE_CIRCUIT: 'logic_foundry_active_circuit_v1'
};

const DEFAULT_PROGRESS = {
  completedLessons: [],
  challengeResults: {},
  lastView: 'curriculum',
  lastModuleId: 'mod-0'
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      challengeResults: parsed.challengeResults && typeof parsed.challengeResults === 'object' ? parsed.challengeResults : {},
      lastView: typeof parsed.lastView === 'string' ? parsed.lastView : 'curriculum',
      lastModuleId: typeof parsed.lastModuleId === 'string' ? parsed.lastModuleId : 'mod-0'
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function markLessonCompleted(moduleId) {
  const progress = loadProgress();
  if (!progress.completedLessons.includes(moduleId)) {
    progress.completedLessons.push(moduleId);
    saveProgress(progress);
  }
  return progress;
}

export function recordChallengePassed(challengeId) {
  const progress = loadProgress();
  progress.challengeResults[challengeId] = {
    passed: true,
    completedAt: new Date().toISOString()
  };
  saveProgress(progress);
  return progress;
}

export function loadSavedCircuits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CIRCUITS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNamedCircuit(name, circuit) {
  const trimmed = String(name || '').trim();
  if (!trimmed) {
    throw new Error('Please enter a circuit name before saving.');
  }
  const circuits = loadSavedCircuits();
  const cleanCircuit = sanitizeCircuitForSave(circuit);
  const existingIdx = circuits.findIndex((c) => c.name.toLowerCase() === trimmed.toLowerCase());
  const record = {
    id: existingIdx >= 0 ? circuits[existingIdx].id : `circ_${Date.now()}`,
    name: trimmed,
    savedAt: new Date().toISOString(),
    circuit: cleanCircuit
  };
  if (existingIdx >= 0) {
    circuits[existingIdx] = record;
  } else {
    circuits.unshift(record);
  }
  localStorage.setItem(STORAGE_KEYS.CIRCUITS, JSON.stringify(circuits));
  return circuits;
}

export function deleteSavedCircuit(id) {
  const circuits = loadSavedCircuits().filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CIRCUITS, JSON.stringify(circuits));
  return circuits;
}

export function saveActiveWorkspaceCircuit(circuit) {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CIRCUIT, JSON.stringify(sanitizeCircuitForSave(circuit)));
  } catch {
    // Ignore storage limits
  }
}

export function loadActiveWorkspaceCircuit() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_CIRCUIT);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const res = validateCircuitJSON(parsed);
    return res.valid ? res.circuit : null;
  } catch {
    return null;
  }
}

export function sanitizeCircuitForSave(circuit) {
  return {
    version: 1,
    name: circuit.name || 'Untitled Circuit',
    nodes: (circuit.nodes || []).map((n) => ({
      id: String(n.id),
      type: n.type,
      x: Number(n.x) || 0,
      y: Number(n.y) || 0,
      label: String(n.label || COMPONENT_DEFS[n.type]?.shortLabel || n.type),
      state: n.state ? 1 : 0,
      internal: {
        q: n.internal?.q ? 1 : 0,
        prevClk: n.internal?.prevClk ? 1 : 0,
        out: n.internal?.out ? 1 : 0
      }
    })),
    wires: (circuit.wires || []).map((w) => ({
      id: String(w.id),
      fromNodeId: String(w.fromNodeId),
      fromPinId: String(w.fromPinId),
      toNodeId: String(w.toNodeId),
      toPinId: String(w.toPinId)
    }))
  };
}

/**
 * Validates imported JSON configuration strictly before loading into workspace.
 */
export function validateCircuitJSON(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, error: 'Invalid JSON root: expected a circuit configuration object.' };
  }
  const source = data.circuit && typeof data.circuit === 'object' ? data.circuit : data;

  if (!Array.isArray(source.nodes) || !Array.isArray(source.wires)) {
    return { valid: false, error: 'Missing required "nodes" or "wires" arrays in circuit JSON.' };
  }

  const nodeIds = new Set();
  const cleanNodes = [];

  for (let i = 0; i < source.nodes.length; i++) {
    const n = source.nodes[i];
    if (!n || typeof n !== 'object') {
      return { valid: false, error: `Node at index ${i} is not a valid object.` };
    }
    if (typeof n.id !== 'string' || !n.id.trim()) {
      return { valid: false, error: `Node at index ${i} is missing a valid string "id".` };
    }
    if (nodeIds.has(n.id)) {
      return { valid: false, error: `Duplicate node ID "${n.id}" found in circuit JSON.` };
    }
    if (!COMPONENT_DEFS[n.type]) {
      return { valid: false, error: `Unsupported component type "${n.type}" on node "${n.id}".` };
    }
    if (!Number.isFinite(Number(n.x)) || !Number.isFinite(Number(n.y))) {
      return { valid: false, error: `Node "${n.id}" has invalid coordinates (x, y).` };
    }
    nodeIds.add(n.id);
    cleanNodes.push({
      id: n.id,
      type: n.type,
      x: Math.max(16, Math.min(2000, Math.round(Number(n.x) / 16) * 16)),
      y: Math.max(16, Math.min(2000, Math.round(Number(n.y) / 16) * 16)),
      label: typeof n.label === 'string' && n.label.trim() ? n.label.trim().slice(0, 20) : COMPONENT_DEFS[n.type].shortLabel,
      state: n.state ? 1 : 0,
      internal: {
        q: n.internal?.q ? 1 : 0,
        prevClk: n.internal?.prevClk ? 1 : 0,
        out: n.internal?.out ? 1 : 0
      }
    });
  }

  const nodeMap = new Map(cleanNodes.map((n) => [n.id, n]));
  const drivenInputs = new Set();
  const cleanWires = [];

  for (let i = 0; i < source.wires.length; i++) {
    const w = source.wires[i];
    if (!w || typeof w !== 'object') {
      return { valid: false, error: `Wire at index ${i} is not a valid object.` };
    }
    const fromNode = nodeMap.get(w.fromNodeId);
    const toNode = nodeMap.get(w.toNodeId);
    if (!fromNode || !toNode) {
      return { valid: false, error: `Wire "${w.id || i}" references a missing component ID.` };
    }
    const fromDef = COMPONENT_DEFS[fromNode.type];
    const toDef = COMPONENT_DEFS[toNode.type];
    if (!fromDef.outputs.some((p) => p.id === w.fromPinId)) {
      return { valid: false, error: `Wire "${w.id || i}" references unknown output pin "${w.fromPinId}" on ${fromNode.type}.` };
    }
    if (!toDef.inputs.some((p) => p.id === w.toPinId)) {
      return { valid: false, error: `Wire "${w.id || i}" references unknown input pin "${w.toPinId}" on ${toNode.type}.` };
    }
    const inputKey = `${w.toNodeId}:${w.toPinId}`;
    if (drivenInputs.has(inputKey)) {
      return { valid: false, error: `Multiple wires drive the same input pin (${inputKey}).` };
    }
    drivenInputs.add(inputKey);
    cleanWires.push({
      id: typeof w.id === 'string' && w.id ? w.id : `w_${i}_${Date.now()}`,
      fromNodeId: w.fromNodeId,
      fromPinId: w.fromPinId,
      toNodeId: w.toNodeId,
      toPinId: w.toPinId
    });
  }

  return {
    valid: true,
    circuit: {
      version: 1,
      name: typeof source.name === 'string' ? source.name : 'Imported Circuit',
      nodes: cleanNodes,
      wires: cleanWires
    }
  };
}

export function resetAllProgress() {
  localStorage.removeItem(STORAGE_KEYS.PROGRESS);
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_CIRCUIT);
  return { ...DEFAULT_PROGRESS };
}
